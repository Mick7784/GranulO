# Modifier et vérifier GranulO

| Fichier | Modification |
|---|---|
| [commun.yaml](../commun.yaml) | Les trois broches et le nom de la carte sont en tête. Les champs `initial_value` servent au premier démarrage. Les réglages déjà mémorisés restent prioritaires. |
| [autonome.yaml](../autonome.yaml) | Profil Wi-Fi autonome, sans dépendance à l’API Home Assistant. |
| [pellet-level.yaml](../pellet-level.yaml) | API et mise à jour ESPHome chiffrées, diagnostics, boutons et changement de réseau. |
| [granulo-c6-zigbee.yaml](../granulo-c6-zigbee.yaml) | Version Zigbee pour XIAO ESP32C6, indépendante de `commun.yaml` et de la page web. Une correction de la mesure est à reporter dans les deux fichiers. [Référence Zigbee](zigbee.md). |
| [pellet.js](../pellet.js) | Interface servie par la carte. Le navigateur actualise les mesures toutes les cinq secondes au premier plan. Si vous changez le nom réseau, adaptez aussi les liens de la page et du portail. |
| [components/granulo_web](../components/granulo_web/granulo_web.cpp) | Serveur ESP-IDF, règles d’accès et portail autonome. La déclaration `granulo_web` dans `commun.yaml` relie les entités aux valeurs JSON dans un ordre défini. |
| [Fichiers mobiles](../components/granulo_web/mobile) | Manifeste, icônes PNG issues du symbole officiel et page de reconnexion. [Procédure HTTPS](mobile.md). |
| [apercu.html](../apercu.html) | Lance la même interface avec un curseur. Les valeurs sont simulées et restent dans l’onglet. |
| [installer.py](../installer.py) | Crée un environnement Python local, installe la version définie par `VERSION` et vous demande les accès web si `secrets.yaml` est absent. Le compte de consultation, le mot de passe du réseau de secours et la clé API du profil Home Assistant sont générés automatiquement. |

## Principe de mesure

Le VL53L1X renvoie une distance en mètres toutes les deux secondes. On écarte les lectures invalides, on ramène à 0 une valeur légèrement négative près du capteur et on convertit le résultat en centimètres. La première valeur filtrée arrive après trois lectures valides. Ensuite la médiane des 15 dernières valeurs valides est publiée toutes les 15 lectures valides, soit environ 30 secondes si tout va bien.

Le niveau vaut `100 × (zéro − distance) / (zéro − plein)`, limité entre 0 et 100 %. Le poids utile est proportionnel au niveau. L’autonomie correspond au poids divisé par la consommation de référence. Elle ne tient pas compte des arrêts. Le mode courte distance et la zone de mesure 8 × 8 sont configurés dans [le bloc VL53L1X](../commun.yaml). Voir la [documentation du composant](https://esphome.io/components/sensor/vl53l1x/).

Le signal XSHUT est piloté en drain ouvert. Il est tiré à l’état bas pour réinitialiser le capteur et relâché en fonctionnement normal. Utilisez un module muni de sa propre résistance de rappel. La page masque les estimations si la liaison est perdue ou si la dernière mesure filtrée a plus de deux minutes. Le pilote ESPHome ne configure le capteur qu’au démarrage. Après 30 secondes sans réponse, la carte coupe donc le capteur par XSHUT et relance cette configuration, sans redémarrer. Ensuite, toutes les minutes, elle vérifie si plus de cinq minutes se sont écoulées sans mesure. Si un réseau est enregistré et que le secours est fermé, elle réinitialise alors le capteur puis redémarre. Le nombre de blocages et la dernière cause sont conservés en mémoire flash et visibles dans Home Assistant.

## Historique local

Le module garde en mémoire vive 96 niveaux espacés de 15 minutes et 84 niveaux espacés de 2 heures. Chaque série contient le temps écoulé en minutes depuis le dernier relevé puis les mesures en hexadécimal. `FF` marque une mesure absente. La page laisse une coupure à cet endroit. Les séries se vident au redémarrage ou après modification des distances de calibration. Le graphique ne déduit ni la marche du poêle ni les remplissages.

La jauge, la démonstration et les écrans de secours et de reconnexion reprennent le [symbole officiel GranulO](identite/README.md). La carte intègre directement le PNG de 192 pixels dans les deux écrans qui doivent fonctionner sans accès aux ressources de la jauge. Les polices sont celles de l’appareil.

## Vérifier sans écrire sur une carte

Dans deux extractions séparées pour garder les fichiers de secrets indépendants, lancez l’une des commandes suivantes. Le premier lancement demande Internet. Sur Mac et Linux, remplacez `py -3` par `python3`.

```sh
py -3 installer.py --compiler
py -3 installer.py --ha --compiler
```

Pour une simple validation après installation sous Windows, utilisez `.venv\Scripts\python.exe -m esphome config autonome.yaml`. Sur Mac et Linux, utilisez `.venv/bin/python -m esphome config autonome.yaml`. Adaptez le nom du profil si nécessaire. Le fichier `commun.yaml` est inclus dans chacun des deux profils Wi-Fi. Pour la version Zigbee, préparez les trois secrets indiqués dans [son guide](../README.md#3-installer-le-programme) puis lancez `.venv\Scripts\python.exe -m esphome compile granulo-c6-zigbee.yaml`.

1. Ouvrez `apercu.html` et vérifiez le point de départ à 64 %, 9,6 kg et 15 h 29.
2. Passez sous le seuil de 20 % puis à 0 %. Attendez respectivement **Niveau bas** et **Réserve atteinte**.
3. Rechargez la page, réglez la consommation sur 0,80 kg/h et vérifiez l’autonomie de 12 h.
4. Sur une carte de test, vérifiez la mesure au carton, les réglages après redémarrage, la reconnexion au Wi-Fi et le passage au réseau de secours. Avec le profil Home Assistant, comparez les mesures des deux interfaces.

## Confidentialité

Consultez [l’audit et la matrice des droits](securite.md) pour les différences entre les deux profils, les limites de HTTP et les essais sur carte. Ne publiez ni fichier de secrets, ni programme personnalisé. Le [pipeline de distribution](publication.md) construit ses propres images sans accès prédéfinis.

L’avertissement ESPHome signalant un point d’accès sans `captive_portal` ni `web_server` est attendu. GranulO utilise son propre formulaire. Conservez le dossier `components/granulo_web`. N’ajoutez pas les composants génériques pour supprimer cet avertissement.

Les pages sont compressées à la compilation. Le navigateur vérifie l’empreinte du script dans la politique de sécurité de contenu fournie par le serveur. Cette règle limite les scripts autorisés par la page, sans garantir l’intégrité du transport HTTP. La boucle ESPHome valide les changements avant leur application et la page relit les valeurs pour confirmer les réglages.

Le test `python tests/mobile.py` utilise Playwright et Chrome avec un profil temporaire. Il sert les fichiers du firmware sur l’adresse locale de développement et vérifie l’installation proposée par le navigateur, les guides et la reconnexion. Le test `python tests/check_tls.py` utilise la bibliothèque cryptography fournie avec ESPHome pour vérifier les erreurs de certificat. Les fichiers générés par `tests/tls_fixture.py` sont réservés aux compilations de test.
