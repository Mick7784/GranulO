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
    print("Créez le compte administrateur de GranulO.")
    while True:
        login = input("Identifiant web : ").strip()
        if re.fullmatch(r"[a-zA-Z0-9._-]{1,48}", login):
            break
        print("1 à 48 caractères parmi lettres sans accent, chiffres, points, tirets et _.")
    print("Choisissez 12 à 128 caractères sans accent, différents de la clé Wi-Fi. La saisie reste invisible.")
    while True:
        password = getpass("Mot de passe web : ")
        if len(password.strip()) < 12 or len(password) > 128 or not password.isascii() or not password.isprintable():
            print("Utilisez 12 à 128 caractères imprimables sans accent.")
        elif password != getpass("Confirmez le mot de passe web : "):
            print("Les mots de passe diffèrent. Recommencez.")
        else:
            return {"pellet_web_username": login, "pellet_web_password": password}


def viewer(login):
    return {
        "pellet_view_username": "lecture" if login.lower() != "lecture" else "visiteur",
        "pellet_view_password": secrets.token_hex(12),
    }


def write_entries(file, values):
    for key, value in values.items():
        file.write(f"{key}: {json.dumps(value, ensure_ascii=False)}\n")


def complete_access(path):
    # Seul le format simple créé par notre assistant est complété automatiquement.
    if path.is_symlink() or not path.is_file():
        raise SystemExit("Vérifiez votre fichier secrets.yaml avant de continuer.")
    text = path.read_text(encoding="utf-8-sig")
    keys = ("pellet_view_username", "pellet_view_password")
    if all(re.search(rf"^{key}:", text, re.M) for key in keys):
        print("Fichier secrets.yaml existant conservé.")
        return
    try:
        old = {}
        for line in text.splitlines():
            if not line.strip() or line.lstrip().startswith("#"):
                continue
            key, value = line.split(": ", 1)
            if not re.fullmatch(r"[a-z_]+", key) or key in old or key in keys:
                raise ValueError()
            old[key] = json.loads(value)
            if not isinstance(old[key], str):
                raise ValueError()
        if not {"pellet_web_username", "pellet_web_password", "fallback_ap_password"} <= old.keys():
            raise ValueError()
    except ValueError:
        raise SystemExit("Ajoutez les deux clés pellet_view_username et pellet_view_password "
                         "dans secrets.yaml en suivant secrets.exemple.txt. Fichier inchangé.") from None
    with path.open("a", encoding="utf-8") as file:
        if not text.endswith("\n"):
            file.write("\n")
        write_entries(file, viewer(old["pellet_web_username"]))
    print("Compte de consultation ajouté à secrets.yaml. Accès existants conservés.")


def credentials(ha):
    path = ROOT / "secrets.yaml"
    if path.exists() or path.is_symlink():
        complete_access(path)
        return
    values = {"fallback_ap_password": secrets.token_hex(8), **web_account()}
    values.update(viewer(values["pellet_web_username"]))
    if ha:
        values["wifi_ssid"] = input("Nom exact du Wi-Fi 2,4 GHz : ")
        values["wifi_password"] = getpass("Clé Wi-Fi (saisie invisible) : ")
        if values["wifi_password"] == values["pellet_web_password"]:
            raise SystemExit("Choisissez un mot de passe web différent de la clé Wi-Fi. Relancez l’assistant.")
        values["api_encryption_key"] = base64.b64encode(secrets.token_bytes(32)).decode()
    with open(path, "x", encoding="utf-8",
              opener=lambda name, flags: os.open(name, flags, 0o600)) as file:
        write_entries(file, values)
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
    security = parser.add_mutually_exclusive_group()
    security.add_argument("--https", action="store_true", help="HTTPS avec granulo.pem et granulo-key.pem")
    security.add_argument("--pwa", action="store_true", help="préparer HTTPS et le certificat public du téléphone")
    parser.add_argument("--pwa-ip", help="adresse IPv4 privée réservée à cette carte (avec --pwa)")
    parser.add_argument("--compiler", action="store_true", help="compiler sans brancher de carte")
    args = parser.parse_args()
    if args.pwa_ip and not args.pwa:
        parser.error("--pwa-ip nécessite --pwa")
    if not (3, 12) <= sys.version_info[:2] < (3, 16):
        raise SystemExit("Installez Python 3.12 à 3.15 puis relancez cet assistant.")
    os.chdir(ROOT)
    profile = "pellet-level.yaml" if args.ha else "autonome.yaml"
    print(f"DomotiK Studio | GranulO | {profile}")
    print("1/3  Installation locale d’ESPHome. Gardez Internet connecté.")
    env = prepare()
    if args.pwa:
        subprocess.run([PYTHON, str(ROOT / "pwa.py"), *([args.pwa_ip] if args.pwa_ip else [])],
                       check=True, env=env)
        args.https = True
    credentials(args.ha)
    print("2/3  Compilation. Le premier téléchargement peut prendre plusieurs minutes.")
    command = [PYTHON, "-m", "esphome"]
    scheme = "https" if args.https else "http"
    if args.https:
        command.extend(["-s", "granulo_https", "true"])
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
        print(f"Ouvrez {scheme}://192.168.4.1/wifi sous 5 minutes avec le compte administrateur.")
        print("Si nécessaire, carte déconnectée du Wi-Fi, maintenez BOOT 3 s après démarrage.")
    print(f"Sur le réseau de la maison, ouvrez {scheme}://granulo.local/")
    if args.pwa:
        print("Dans Chrome, utilisez le compte de consultation et touchez Installer GranulO dès que proposé.")
    print("Réglages avec le compte administrateur. Consultation seule avec les deux")
    print("valeurs pellet_view_username et pellet_view_password de secrets.yaml.")


if __name__ == "__main__":
    try:
        main()
    except (KeyboardInterrupt, EOFError):
        sys.exit("Assistant interrompu.")
    except (OSError, subprocess.CalledProcessError) as error:
        sys.exit(f"Échec : {error}\nConsultez la section Dépannage de docs/wifi.md.")
