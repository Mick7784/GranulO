"""Check the capabilities compiled into the ESPHome build, without reading secrets."""

from pathlib import Path
import sys

profile, path, *options = sys.argv[1:]
assert profile in ("autonome.yaml", "pellet-level.yaml")
flags = {line.split()[1] for line in Path(path).read_text(encoding="utf-8").splitlines()
         if line.startswith("#define ")}
assert {"USE_WIFI_AP", "USE_WEBSERVER_AUTH_DIGEST"} <= flags
if options:
    assert options in (["http"], ["https"])
    assert ("GRANULO_HTTPS" in flags) == (options == ["https"])
assert not flags.intersection({"USE_WEBSERVER", "USE_CAPTIVE_PORTAL", "USE_WEBSERVER_OTA"})
if profile == "autonome.yaml":
    assert not flags.intersection({"USE_API", "USE_API_NOISE", "USE_OTA"})
else:
    assert {"USE_OTA", "USE_OTA_ENCRYPTION_REQUIRED", "USE_API_NOISE", "USE_API_NOISE_PSK_FROM_YAML"} <= flags
    assert "USE_API_PLAINTEXT" not in flags
print("Profil vérifié", profile)
