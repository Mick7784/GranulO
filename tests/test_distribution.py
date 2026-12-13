"""Distribution tests with synthetic images. No board, secrets or ESPHome needed."""
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from ci import build, distribution as dist


def images(profile):
    boot = bytearray(0x10000)
    boot[0], boot[12], boot[0x8000:0x8002] = 0xE9, 5, b"\xaa\x50"
    app = boot + b"GranulO - PRIVE"
    if profile == "home-assistant":
        app += b"api_encryption_key"
    app += hashlib.sha256(app).digest()
    return boot + app, app


class Distribution(unittest.TestCase):
    def setUp(self):
        self.root = Path(self.enterContext(TemporaryDirectory()))

    def test_isolation(self):
        self.assertEqual(set(build.PROFILES), set(dist.LABELS))
        for profile in build.PROFILES:
            work = self.root / profile
            build.prepare(profile, work)
            files = [p for p in work.rglob("*") if p.is_file()]
            self.assertEqual(len(files), len(build.INPUTS) + 2)
            dist.check_sources(files)
            self.assertIn("distribution: true", (work / "commun.yaml").read_text(encoding="utf-8"))
            for path in work.glob("*.yaml"):
                self.assertNotIn(b"!secret", path.read_bytes())
            with self.assertRaises(FileExistsError):
                build.prepare(profile, work)

    def test_unexpected_secret(self):
        source = (build.ROOT / "commun.yaml").read_text(encoding="utf-8")
        with patch.object(Path, "read_text", return_value=source + "\nextra: !secret late"):
            with self.assertRaises(ValueError):
                build.public_config("commun.yaml")
        dist.check_sources([Path("secrets.exemple.txt")])
        for path in ["secrets.yaml", "docs/Secrets.YML", "foo/.env", "ca.pem", ".esphome/cache", "image.bin"]:
            with self.subTest(path=path), self.assertRaises(ValueError):
                dist.check_sources([Path(path)])

    def test_versions(self):
        sha = "a" * 40
        self.assertEqual(dist.version_for("refs/heads/v1.2.3", sha), "0.0.0-dev.aaaaaaaaaaaa")
        for version in ["1.0.0", "2.1.0-rc.2", "2.1.0-beta.1", "2.1.0-alpha.0"]:
            self.assertEqual(dist.version_for("refs/tags/v" + version, sha), version)
        for tag in ["v2", "v2.00.1", "v1.2.3/4", "v1.2.3-rc", "v1.2.3;exit", "1.2.3"]:
            with self.subTest(tag=tag), self.assertRaises(ValueError):
                dist.version_for("refs/tags/" + tag, sha)

    def test_reject_corruption_and_private_data(self):
        factory, ota = images("autonome")
        for marker in (b"-----BEGIN EC PRIVATE KEY-----", b"wifi-test", b"C:\\Users\\someone\\"):
            bad = factory.copy()
            bad[50:50 + len(marker)] = marker
            with self.assertRaises(ValueError):
                dist.check_images("autonome", bad, ota)
        with self.assertRaises(ValueError):
            dist.check_images("home-assistant", factory, ota)
        with self.assertRaises(ValueError):
            dist.check_images("autonome", factory, ota[:-1])
        factory[-1] ^= 1
        ota[-1] ^= 1
        with self.assertRaises(ValueError):
            dist.check_images("autonome", factory, ota)

    def test_package(self):
        for profile in dist.LABELS:
            incoming = self.root / f"images-{profile}"
            incoming.mkdir()
            for kind, data in zip(("factory", "ota"), images(profile)):
                (incoming / f"firmware.{kind}.bin").write_bytes(data)
        dest = self.root / "dist"
        with patch.object(dist, "sources", lambda path: path.write_bytes(b"test zip")):
            dist.package(self.root, dest, "2.1.0")
        for profile in dist.LABELS:
            manifest = json.loads((dest / f"GranulO-{profile}.manifest.json").read_bytes())
            self.assertEqual(manifest["version"], "2.1.0")
            self.assertEqual(manifest["builds"], [{"chipFamily": "ESP32-C3", "parts": [
                {"path": f"GranulO-{profile}.factory.bin", "offset": 0}]}])
        sums = (dest / "SHA256SUMS").read_text(encoding="ascii").splitlines()
        self.assertEqual(len(sums), 8)
        yaml = (dest / "granulo-ha.yaml").read_text(encoding="utf-8")
        self.assertNotIn("!include", yaml)
        self.assertIn("type: git", yaml)
        self.assertIn("!secret api_encryption_key", yaml)
        self.assertEqual(set(sums), {f"{hashlib.sha256(f.read_bytes()).hexdigest()}  {f.name}"
                                     for f in dest.iterdir() if f.name != "SHA256SUMS"})
