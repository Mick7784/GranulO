# Modifier et vérifier GranulO

| Fichier | Modification |
|---|---|
| [commun.yaml](../commun.yaml) | Les trois broches et le nom de la carte sont en tête. Les champs `initial_value` servent au premier démarrage. Les réglages déjà mémorisés restent prioritaires. |
| [autonome.yaml](../autonome.yaml) | Profil Wi-Fi autonome, sans dépendance à l’API Home Assistant. |
| [pellet-level.yaml](../pellet-level.yaml) | API et mise à jour ESPHome chiffrées, diagnostics, boutons et changement de réseau. |
| [pellet.js](../pellet.js) | Interface servie par la carte. Si vous renommez une entité utilisée dans la page, actualisez la table `names`. Si vous changez le nom réseau, adaptez aussi l’aide Wi-Fi affichée dans la page. |
| [apercu.html](../apercu.html) | Lance la même interface avec un curseur. Les valeurs sont simulées et restent dans l’onglet. |
| [installer.py](../installer.py) | Crée un environnement Python local, installe la version définie par `VERSION` et vous demande les accès web si `secrets.yaml` est absent. Le mot de passe du réseau de secours et la clé API du profil Home Assistant sont générés automatiquement. |

## Principe de mesure

Le VL53L1X renvoie une distance en mètres toutes les deux secondes. On écarte les lectures invalides et on convertit le résultat en centimètres. La première valeur filtrée arrive après trois lectures valides. Ensuite la médiane des 15 dernières valeurs valides est publiée toutes les 15 lectures valides, soit environ 30 secondes si tout va bien.

Le niveau vaut `100 × (zéro − distance) / (zéro − plein)`, limité entre 0 et 100 %. Le poids utile est proportionnel au niveau. L’autonomie correspond au poids divisé par la consommation de référence. Elle ne tient pas compte des arrêts. Le mode courte distance et la zone de mesure 8 × 8 sont configurés dans [le bloc VL53L1X](../commun.yaml). Voir la [documentation du composant](https://esphome.io/components/sensor/vl53l1x/).

Le signal XSHUT est piloté en drain ouvert. Il est tiré à l’état bas pour réinitialiser le capteur et relâché en fonctionnement normal. Utilisez un module muni de sa propre résistance de rappel. La page masque les estimations si la liaison est perdue ou si la dernière mesure filtrée a plus de deux minutes. Toutes les minutes, la carte vérifie si plus de cinq minutes se sont écoulées sans mesure. Si oui, elle réinitialise le capteur puis redémarre.

## Historique local

Le module garde en mémoire vive 96 niveaux espacés de 15 minutes et 84 niveaux espacés de 2 heures. Chaque série contient le temps écoulé en minutes depuis le dernier relevé puis les mesures en hexadécimal. `FF` marque une mesure absente. La page laisse une coupure à cet endroit. Les séries se vident au redémarrage ou après modification des distances de calibration. Le graphique ne déduit ni la marche du poêle ni les remplissages.

La page utilise une version vectorielle légère du [logo GranulO](identite/README.md) et les polices disponibles sur l’appareil. Elle ne télécharge ni images ni polices externes.

## Vérifier sans écrire sur une carte

Dans deux extractions séparées pour garder les fichiers de secrets indépendants, lancez l’une des commandes suivantes. Le premier lancement demande Internet. Sur Mac et Linux, remplacez `py -3` par `python3`.

```sh
py -3 installer.py --compiler
py -3 installer.py --ha --compiler
```

Pour une simple validation après installation sous Windows, utilisez `.venv\Scripts\python.exe -m esphome config autonome.yaml`. Sur Mac et Linux, utilisez `.venv/bin/python -m esphome config autonome.yaml`. Adaptez le nom du profil si nécessaire. Le fichier `commun.yaml` est inclus dans chacun des deux profils.

1. Ouvrez `apercu.html` et vérifiez le point de départ à 64 %, 9,6 kg et 15 h 29.
2. Passez sous le seuil de 20 % puis à 0 %. Attendez respectivement **Niveau bas** et **Réserve atteinte**.
3. Rechargez la page, réglez la consommation sur 0,80 kg/h et vérifiez l’autonomie de 12 h.
4. Sur une carte de test, vérifiez la mesure au carton, les réglages après redémarrage, la reconnexion au Wi-Fi et le passage au réseau de secours. Avec le profil Home Assistant, comparez les mesures des deux interfaces.

## Confidentialité

GranulO fonctionne sur un réseau local de confiance. Voici les différences entre les accès.

- **Compte web** — Le [serveur web ESPHome](https://esphome.io/components/web_server/) utilise l’authentification Digest. Les échanges HTTP restent lisibles sur le trajet. Le compte donne accès aux mesures et aux commandes exposées par [l’API web](https://esphome.io/web-api/index.html), y compris celles qui n’ont pas de bouton dans la page. Les réglages de calibration sont modifiables. Avec le profil Home Assistant, des commandes de redémarrage et de changement de réseau sont aussi présentes. Le compte web ne donne pas automatiquement le mot de passe de la box.
- **Réseau de secours** — Conservez un mot de passe distinct et privé pour `granulo fallback`. Quand il est actif, le portail permet de configurer le Wi-Fi et de charger un programme. La [mise à jour par navigateur](https://esphome.io/components/web_server/) est désactivée sur la page habituelle de GranulO, mais reste disponible sur le portail de secours.
- **Home Assistant** — L’API native et les mises à jour réseau ESPHome sont chiffrées avec une clé distincte du compte web. Gardez cette clé privée.

Si quelqu’un prend le contrôle du programme de la carte, il peut communiquer avec les appareils que le réseau laisse joindre depuis l’ESP. Pour limiter ce risque, n’exposez jamais la carte à Internet. Si votre routeur le permet, isolez les objets connectés sur un réseau filtré. Autorisez les communications nécessaires depuis votre téléphone et, le cas échéant, Home Assistant. Selon les réglages, `granulo.local` peut ne plus fonctionner entre les réseaux. Utilisez alors l’adresse IP réservée à la carte. [Recommandations de sécurité ESPHome](https://esphome.io/guides/security_best_practices/).

Pour partager le projet, envoyez le lien GitHub. Les dossiers de compilation et les fichiers binaires contiennent des données personnelles. Le fichier `.gitignore` empêche leur ajout accidentel avec Git, mais ne les enlève pas d’une archive créée à la main.

[Retour au guide](../README.md)
