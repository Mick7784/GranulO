"""Assemble the two ESP32-C3 builds without compiling or opening local private files."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
LABELS = {"autonome": "Autonome", "home-assistant": "Home Assistant"}
NUMBER = r"(?:0|[1-9][0-9]*)"
TAG = re.compile(rf"v{NUMBER}\.{NUMBER}\.{NUMBER}(?:-(?:alpha|beta|rc)\.{NUMBER})?")
PRIVATE = re.compile(
    rb"-----BEGIN [A-Z ]*(?:PRIVATE KEY|CERTIFICATE)-----|REMPLACER-par-|test-granulo|wifi-test|"
    rb"(?:[a-z]:[\\/]users[\\/]|/home/|/Users/)[^/\\\x00]+[\\/]|github_pat_|gh[pousr]_[A-Za-z0-9]{30,}",
    re.IGNORECASE,
)


def version_for(ref, sha):
    if ref.startswith("refs/tags/"):
        tag = ref.removeprefix("refs/tags/")
        if not TAG.fullmatch(tag):
            raise ValueError("Tag attendu : vX.Y.Z ou vX.Y.Z-{alpha,beta,rc}.N")
        return tag[1:]
    if not re.fullmatch("[0-9a-f]{40}", sha):
        raise ValueError("Commit invalide")
    return "0.0.0-dev." + sha[:12]


def check_images(profile, factory, ota):
    # ESP-IDF 5.5.6, C3 (chip id 5), flash 4 MiB, app0 at 0x10000.
    if not 0x10000 < len(ota) <= 0x1C0000 or factory[0x10000:] != ota:
        raise ValueError("Taille ou correspondance Factory/OTA invalide")
    if any(img[0] != 0xE9 or img[12:14] != b"\x05\x00" for img in (factory, ota)):
        raise ValueError("Image ESP32-C3 attendue")
    if factory[0x8000:0x8002] != b"\xaa\x50" or hashlib.sha256(ota[:-32]).digest() != ota[-32:]:
        raise ValueError("Table de partitions ou empreinte ESP-IDF invalide")
    if b"GranulO - PRIVE" not in ota or (b"api_encryption_key" in ota) != (profile == "home-assistant"):
        raise ValueError("Profil public incorrect")
    if PRIVATE.search(factory):
        raise ValueError("Trace privée détectée dans le firmware")


def check_sources(paths):
    for path in paths:
        name = path.name.lower()
        if ((name.startswith(("secrets", ".env")) and path.as_posix() != "secrets.exemple.txt")
                or path.suffix.lower() in {".pem", ".key", ".p12", ".pfx", ".bin", ".elf", ".log", ".der", ".zip", ".crt"}
                or {".esphome", ".venv", ".idf", "__pycache__"}.intersection(path.parts)):
            raise ValueError(f"Fichier interdit dans l'archive : {path}")


def sources(output):
    # Archive from the exact commit, never from the working directory.
    files = subprocess.check_output(["git", "ls-tree", "-rz", "HEAD"], cwd=ROOT)
    paths = []
    for entry in files.rstrip(b"\0").split(b"\0"):
        info, path = entry.split(b"\t", 1)
        if not info.startswith(b"100"):
            raise ValueError("Lien ou sous-module interdit dans l'archive")
        paths.append(Path(path.decode()))
    check_sources(paths)
    subprocess.run(["git", "archive", "--format=zip", "--prefix=GranulO/",
                    "-o", str(output.resolve()), "HEAD"], cwd=ROOT, check=True)
    with ZipFile(output) as archive:
        if archive.testzip() or "GranulO/Installer.cmd" not in archive.namelist():
            raise ValueError("Archive source invalide")


def device_builder(version):
    import textwrap
    sha = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    common = (ROOT / "commun.yaml").read_text(encoding="utf-8")
    profile = (ROOT / "pellet-level.yaml").read_text(encoding="utf-8")
    local = "      type: local\n      path: components"
    include = "packages:\n  base: !include commun.yaml\n"
    if common.count(local) != 1 or not profile.startswith(include):
        raise ValueError("Structure YAML modifiée")
    common = common.replace(local, "      type: git\n      url: https://github.com/Mick7784/GranulO.git\n      ref: " + sha)
    return (f"# GranulO {version} · Home Assistant · conserver secrets.yaml\n"
            "packages:\n  base:\n" + textwrap.indent(common, "    ") + "\n" + profile.removeprefix(include))


def package(images, dest, version):
    dest.mkdir(parents=True, exist_ok=False)
    for profile, label in LABELS.items():
        folder = images / f"images-{profile}"
        if {f.name for f in folder.iterdir()} != {"firmware.factory.bin", "firmware.ota.bin"}:
            raise ValueError(f"Contenu inattendu pour {profile}")
        factory = (folder / "firmware.factory.bin").read_bytes()
        ota = (folder / "firmware.ota.bin").read_bytes()
        check_images(profile, factory, ota)
        prefix = f"GranulO-{profile}"
        (dest / f"{prefix}.factory.bin").write_bytes(factory)
        (dest / f"{prefix}.ota.bin").write_bytes(ota)
        manifest = {
            "name": f"GranulO · {label}",
            "version": version,
            "new_install_prompt_erase": True,
            "builds": [{"chipFamily": "ESP32-C3", "parts": [{"path": f"{prefix}.factory.bin", "offset": 0}]}],
        }
        (dest / f"{prefix}.manifest.json").write_text(
            json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    sources(dest / "GranulO.zip")
    (dest / "granulo-ha.yaml").write_text(device_builder(version), encoding="utf-8", newline="\n")
    sums = "".join(f"{hashlib.sha256(f.read_bytes()).hexdigest()}  {f.name}\n" for f in sorted(dest.iterdir()))
    (dest / "SHA256SUMS").write_text(sums, encoding="ascii", newline="\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("images", type=Path)
    parser.add_argument("dest", type=Path)
    parser.add_argument("--ref", default="")
    args = parser.parse_args()
    sha = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    package(args.images, args.dest, version_for(args.ref, sha))
