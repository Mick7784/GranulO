"""Assistant USB pour GranulO. Aucun accès à la carte avant confirmation."""

import argparse
import base64
from getpass import getpass
import json
import os
from pathlib import Path
import re
import secrets
import subprocess
import sys
import venv

ROOT = Path(__file__).resolve().parent
ENV = ROOT / ".venv"
PYTHON = ENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
VERSION = "2026.11.3"


def prepare():
    if not PYTHON.exists():
        venv.create(ENV, with_pip=True)
    env = os.environ.copy()
    env["PATH"] = str(PYTHON.parent) + os.pathsep + env["PATH"]
    env["PYTHONUTF8"] = "1"
    if os.name == "nt":
        env.setdefault("ESPHOME_ESP_IDF_PREFIX", str(ROOT / ".idf"))
    subprocess.run([PYTHON, "-m", "pip", "install", "--quiet", f"esphome=={VERSION}"],
                   check=True, env=env)
    return env


def web_account():
    print("Créez le compte de la page GranulO (http://granulo.local/).")
    while True:
        login = input("Identifiant web : ").strip()
        if re.fullmatch(r"[a-zA-Z0-9._-]+", login):
            break
        print("Utilisez des lettres sans accent, chiffres, points, tirets ou _ sans espace.")
    print("Choisissez au moins 12 caractères, sans accent. La saisie reste invisible.")
    while True:
        password = getpass("Mot de passe web : ")
        if len(password.strip()) < 12 or not password.isascii() or not password.isprintable():
            print("Utilisez au moins 12 caractères imprimables sans accent.")
        elif password != getpass("Confirmez le mot de passe web : "):
            print("Les mots de passe diffèrent. Recommencez.")
        else:
            return {"pellet_web_username": login, "pellet_web_password": password}


def credentials(ha):
    path = ROOT / "secrets.yaml"
    if path.exists():
        print("Fichier secrets.yaml existant conservé.")
        return
    values = {"fallback_ap_password": secrets.token_hex(8), **web_account()}
    if ha:
        values["wifi_ssid"] = input("Nom exact du Wi-Fi 2,4 GHz : ")
        values["wifi_password"] = getpass("Clé Wi-Fi (saisie invisible) : ")
        values["api_encryption_key"] = base64.b64encode(secrets.token_bytes(32)).decode()
    with open(path, "x", encoding="utf-8",
              opener=lambda name, flags: os.open(name, flags, 0o600)) as file:
        for key, value in values.items():
            file.write(f"{key}: {json.dumps(value, ensure_ascii=False)}\n")
    print("Accès personnels créés dans secrets.yaml. Gardez ce fichier privé.")


def choose_port(env):
    command = [PYTHON, "-c", (
        "import json, serial.tools.list_ports as ports; "
        "print(json.dumps({p.device:p.description for p in ports.comports()}))"
    )]
    def scan():
        return json.loads(subprocess.check_output(command, env=env))

    while True:
        input("Débranchez la carte, puis appuyez sur Entrée. ")
        before = scan()
        input("Branchez la carte, attendez 5 secondes, puis appuyez sur Entrée. ")
        after = scan()
        added = sorted(after.keys() - before.keys())
        if len(added) == 1:
            port = added[0]
            print(f"Carte détectée sur {port} ({after[port]}).")
            return port
        print("Aucun port unique détecté. Vérifiez le câble USB et les autres appareils.")
        if input("Réessayer ? [o/N] ").strip().lower() != "o":
            raise SystemExit("Annulé. Aucune écriture sur la carte.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ha", action="store_true", help="profil Home Assistant")
    parser.add_argument("--compiler", action="store_true", help="compiler sans brancher de carte")
    args = parser.parse_args()
    if not (3, 12) <= sys.version_info[:2] < (3, 16):
        raise SystemExit("Installez Python 3.12 à 3.15 puis relancez cet assistant.")
    os.chdir(ROOT)
    profile = "pellet-level.yaml" if args.ha else "autonome.yaml"
    print(f"DomotiK Studio | GranulO | {profile}")
    print("1/3  Installation locale d’ESPHome. Gardez Internet connecté.")
    env = prepare()
    credentials(args.ha)
    print("2/3  Compilation. Le premier téléchargement peut prendre plusieurs minutes.")
    command = [PYTHON, "-m", "esphome"]
    subprocess.run([*command, "compile", profile], check=True, env=env)
    if args.compiler:
        print("Compilation terminée. Aucune carte programmée.")
        return
    print("3/3  Identification de la carte USB.")
    port = choose_port(env)
    if input(f"Remplacer le programme sur {port} ? Tapez OUI puis Entrée : ").strip() != "OUI":
        raise SystemExit("Annulé. Aucune écriture sur la carte.")
    subprocess.run([*command, "upload", profile, "--device", port], check=True, env=env)
    print("Installation terminée. Si nécessaire, appuyez une fois sur RESET.")
    if not args.ha:
        print("Sur le téléphone, rejoignez granulo fallback avec fallback_ap_password.")
        print("Configurez le Wi-Fi sur http://192.168.4.1/wifi")
    print("Sur le réseau de la maison, ouvrez http://granulo.local/")
    print("Utilisez l’identifiant et le mot de passe web choisis lors de l’installation.")


if __name__ == "__main__":
    try:
        main()
    except (KeyboardInterrupt, EOFError):
        sys.exit("Assistant interrompu.")
    except (OSError, subprocess.CalledProcessError) as error:
        sys.exit(f"Échec : {error}\nConsultez la section Dépannage du README.")
