"""Vérifie l'assistant sans brancher de carte et sans lire les accès locaux."""

import base64
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import installer


class Installation(unittest.TestCase):
    def setUp(self):
        dossier = self.enterContext(TemporaryDirectory())
        self.enterContext(patch.object(installer, "ROOT", Path(dossier)))
        self.addCleanup(os.chdir, Path.cwd())
        self.fichier = Path(dossier) / "secrets.yaml"

    def test_creation_et_conservation(self):
        mot = 'essai "granulo" #12'
        with patch("builtins.input", side_effect=["", "nom:refuse", "alice.1", "Maison"]), \
             patch.object(installer, "getpass", side_effect=["court", mot, "erreur", mot, mot, "cle-test"]):
            installer.credentials(True)
        contenu = self.fichier.read_text(encoding="utf-8")
        valeurs = {}
        for ligne in contenu.splitlines():
            cle, valeur = ligne.split(": ", 1)
            valeurs[cle] = json.loads(valeur)
        self.assertEqual(valeurs["pellet_web_username"], "alice.1")
        self.assertEqual(valeurs["pellet_web_password"], mot)
        self.assertEqual(valeurs["wifi_ssid"], "Maison")
        self.assertEqual(len(base64.b64decode(valeurs["api_encryption_key"])), 32)
        installer.credentials(False)
        self.assertEqual(self.fichier.read_text(encoding="utf-8"), contenu)

    def test_annulation_du_compte(self):
        with patch("builtins.input", return_value="alice"), \
             patch.object(installer, "getpass", side_effect=KeyboardInterrupt):
            with self.assertRaises(KeyboardInterrupt):
                installer.credentials(False)
        self.assertFalse(self.fichier.exists())

    def test_confirmation_avant_ecriture(self):
        for reponse in ["non", "OUI"]:
            with self.subTest(reponse=reponse), patch("sys.argv", ["installer.py"]), \
                 patch.object(installer, "prepare", return_value={}), \
                 patch.object(installer, "credentials"), \
                 patch("builtins.input", side_effect=["", "", reponse]), \
                 patch("subprocess.check_output", side_effect=[b"{}", b'{"COM5":"Test"}']), \
                 patch("subprocess.run") as commande:
                if reponse == "non":
                    with self.assertRaises(SystemExit):
                        installer.main()
                    self.assertEqual(commande.call_count, 1)
                else:
                    installer.main()
                    self.assertEqual(commande.call_count, 2)
                    self.assertEqual(commande.call_args.args[0][-4:],
                                     ["upload", "autonome.yaml", "--device", "COM5"])
                self.assertEqual(commande.call_args_list[0].args[0][-2:], ["compile", "autonome.yaml"])
