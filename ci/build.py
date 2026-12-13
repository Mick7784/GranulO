"""Build only public firmware in a fresh directory, without loading secrets.yaml."""
import argparse
from datetime import datetime, timezone
import os
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
PROFILES = {"autonome": "autonome.yaml", "home-assistant": "pellet-level.yaml"}
COMPONENT = "components/granulo_web"
INPUTS = [
    "pellet.js",
    *(f"{COMPONENT}/{name}" for name in (
        "__init__.py", "granulo_web.cpp", "granulo_web.h", "pages.py", "policy.h",
        "wifi.html", "mobile/icon-192.png", "mobile/icon-512.png",
        "mobile/manifest.webmanifest", "mobile/sw.js",
    )),
]


def replace_once(source, old, new=""):
    if source.count(old) != 1:
        raise ValueError(f"Configuration inattendue, revoir la distribution de {old.splitlines()[0]}")
    return source.replace(old, new)


def public_config(name):
    source = (ROOT / name).read_text(encoding="utf-8")
    if name == "commun.yaml":
        source = replace_once(source, """  admin_user: !secret pellet_web_username
  admin_password: !secret pellet_web_password
  viewer_user: !secret pellet_view_username
  viewer_password: !secret pellet_view_password
  ap_password: !secret fallback_ap_password""", "  distribution: true")
        source = replace_once(source, "    password: !secret fallback_ap_password\n")
    elif name == "pellet-level.yaml":
        source = replace_once(source, "    key: !secret api_encryption_key\n")
        # granulo_web binds both Noise consumers at boot, including safe mode.
        source = replace_once(source, """    encryption:
      allow_plaintext_upload: false

wifi:
  ssid: !secret wifi_ssid
  password: !secret wifi_password
""")
        # Roll back to the network in use before wifi.configure, never a compiled SSID.
        source = replace_once(source, "globals:\n", """globals:
  - id: previous_wifi
    type: wifi::WiFiAP
    restore_value: false
""")
        source = replace_once(source, "            - wifi.configure:\n                ssid: !lambda",
                              """            - lambda: 'id(previous_wifi) = wifi::global_wifi_component->get_sta();'
            - wifi.configure:
                ssid: !lambda""")
        source = replace_once(source, "ssid: !secret wifi_ssid",
                              "ssid: !lambda 'return id(previous_wifi).get_ssid().str();'")
        source = replace_once(source, "password: !secret wifi_password",
                              "password: !lambda 'return id(previous_wifi).get_password().str();'")
    if "!secret" in source or "!env_var" in source:
        raise ValueError(f"Entrée privée interdite dans {name}")
    return source


def prepare(profile, work):
    work.mkdir(parents=True, exist_ok=False)
    for name in (*INPUTS, "commun.yaml", PROFILES[profile]):
        if (ROOT / name).resolve() != ROOT / name:
            raise ValueError(f"Lien interdit dans les sources : {name}")
    for name in INPUTS:
        path = work / name
        path.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / name, path)
    for name in ("commun.yaml", PROFILES[profile]):
        (work / name).write_text(public_config(name), encoding="utf-8", newline="\n")


def compile_public(profile, work, epoch, generate_only):
    from esphome import writer
    from esphome.__main__ import run_esphome
    from esphome.const import __version__
    from esphome.core import CORE

    sys.path.insert(0, str(ROOT))
    from installer import VERSION
    if __version__ != VERSION:
        raise ValueError(f"ESPHome {VERSION} requis")
    prepare(profile, work)
    os.chdir(work)
    os.environ["ESPHOME_BUILD_PATH"] = str(work / "build")
    os.environ["SOURCE_DATE_EPOCH"] = str(epoch)
    # ESPHome 2026.11.3 uses the wall clock even with SOURCE_DATE_EPOCH set.
    timestamp = datetime.fromtimestamp(epoch, timezone.utc).strftime("%Y-%m-%d %H:%M:%S %z")
    writer.get_build_info = lambda: (CORE.config_hash, epoch, timestamp, CORE.comment or "")
    args = ["esphome", "compile", PROFILES[profile]]
    if generate_only:
        args.append("--only-generate")
    if run_esphome(args):
        raise SystemExit("Échec de compilation")
    src = work / "build/granulo/src"
    subprocess.run([sys.executable, str(ROOT / "tests/firmware.py"), PROFILES[profile],
                    str(src / "esphome/core/defines.h"), "public"], check=True)
    if not generate_only:
        from ci.distribution import check_images
        out = src.parent / "build"
        check_images(profile, (out / "firmware.factory.bin").read_bytes(),
                     (out / "firmware.ota.bin").read_bytes())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("profile", choices=PROFILES)
    parser.add_argument("work", type=Path, help="Nouveau dossier de travail")
    parser.add_argument("--only-generate", action="store_true")
    args = parser.parse_args()
    epoch = int(os.getenv("SOURCE_DATE_EPOCH") or
                subprocess.check_output(["git", "show", "-s", "--format=%ct", "HEAD"], cwd=ROOT))
    compile_public(args.profile, args.work.resolve(), epoch, args.only_generate)
