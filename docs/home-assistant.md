# Ajouter GranulO en Wi-Fi à Home Assistant

Ce guide utilise la connexion Wi-Fi de l’ESP32-C3 et l’intégration ESPHome. Si vous avez déjà un réseau Zigbee avec Zigbee2MQTT, préférez la [version Zigbee](../README.md).

Cette variante garde la même jauge accessible dans le navigateur. Elle ajoute la connexion chiffrée à Home Assistant, des diagnostics et les mises à jour réseau ESPHome. La carte continue de mesurer si Home Assistant est arrêté.

## Première installation

1. Suivez les étapes 1 à 3 du [guide Wi-Fi](wifi.md). Utilisez un dossier extrait neuf. Si vous avez déjà installé la version autonome, lisez d’abord la section suivante.
2. Sous Windows, ouvrez le dossier contenant `Installer.cmd`. Dans la barre d’adresse de l’Explorateur, tapez `cmd` puis appuyez sur Entrée. Dans la fenêtre qui s’ouvre, tapez `Installer.cmd --ha`. Sur Mac ou Linux, lancez `python3 installer.py --ha` dans le dossier.
3. Vérifiez que le nom **pellet-level.yaml** apparaît. Créez votre compte administrateur comme à l’étape 4 du guide Wi-Fi. Saisissez ensuite le nom exact du Wi-Fi 2,4 GHz de la maison, puis sa clé. Aucun caractère ne s’affiche pendant la saisie du mot de passe. Validez avec Entrée. Le fichier privé `secrets.yaml` contient les deux comptes web, vos accès Wi-Fi, le mot de passe du réseau de secours et la clé de l’API, qui permet à Home Assistant de communiquer avec la carte.
4. Suivez les instructions USB de l’étape 4. La carte tente de rejoindre directement votre box. Ouvrez [la jauge](http://granulo.local/) avec votre identifiant et votre mot de passe web. Si le réseau est inaccessible, attendez que la carte ait démarré puis maintenez BOOT pendant 3 secondes. Reprenez l’étape 5 avec le compte administrateur.
5. Ouvrez Home Assistant puis **Paramètres → Appareils et services**. Si **GranulO** apparaît dans les appareils découverts, choisissez **Configurer**. Sinon, cliquez sur **Ajouter une intégration**, recherchez **ESPHome**, saisissez `granulo.local` ou l’adresse IP de la carte, et laissez le port `6053`.
6. Si Home Assistant réclame une clé de chiffrement, copiez la valeur de `api_encryption_key` sans guillemets. Validez et affectez une pièce. [Aide officielle de l’intégration ESPHome](https://www.home-assistant.io/integrations/esphome/).
7. Effectuez le test au carton et la calibration des étapes 6 et 7. Comparez le niveau et le poids dans la jauge et dans Home Assistant. Le capteur **Pellets niveau bas** change d’état après 60 secondes de stabilité. Une notification sur téléphone demande une automatisation séparée. **Blocages capteur** compte les arrêts du VL53L1X et **Cause dernier blocage** aide à trouver l’origine. [Signification des codes](zigbee.md#codes).
8. Pour afficher la trémie sur votre tableau de bord, [ajoutez la carte GranulO](carte-home-assistant.md).

## Changer de profil ou mettre à jour

- **Autonome vers Home Assistant** — Notez le zéro, le plein, la capacité, la consommation et le seuil. Gardez une copie privée de l’ancien dossier. Recommencez ci-dessus dans une nouvelle extraction. Choisissez vos accès web. Le mot de passe du réseau de secours sera renouvelé. Le nom de la carte reste le même.
- **Home Assistant déjà en place** — Conservez la clé API et vos autres secrets. Placez une copie privée du fichier `secrets.yaml` dans le nouveau dossier avant d’exécuter l’assistant avec `--ha`. L’assistant conserve les accès et sait ajouter le compte de consultation à un ancien fichier simple créé par GranulO. Si des clés manquent, ajoutez uniquement celles qui manquent à l’aide de [la liste des noms attendus](../secrets.exemple.txt). Créez des mots de passe personnels différents. Ne recopiez pas les valeurs d’exemple.
- **Avec ESPHome Device Builder** — Conservez le profil `pellet-level.yaml`, `commun.yaml`, `pellet.js` et le dossier complet `components/granulo_web` côte à côte dans le dossier de configuration. Reportez les [huit clés](../secrets.exemple.txt) dans le fichier de secrets de votre installation. Validez uniquement `pellet-level.yaml`. Pour éviter d’écraser une configuration existante, sauvegardez-la avant toute modification.
- **Nouvelle box** — Depuis un compte Home Assistant autorisé, saisissez le nom du nouveau réseau puis sa clé. Appuyez sur **WiFi : se connecter** dans les deux minutes. Le champ de la clé reste vide après l’envoi. La carte ne republie pas la nouvelle clé comme état de l’entité. Cette précaution ne protège pas les traces éventuelles côté Home Assistant. Après une connexion réussie, si aucun client API n’est connecté au bout de trois minutes, la carte tente de rejoindre le réseau initial. Pour une modification durable du réseau de référence, mettez aussi à jour votre fichier de secrets avant la prochaine compilation.

Les deux profils utilisent le même nom réseau. Installez un seul profil par carte. Pour deux cartes simultanées, attribuez-leur des noms différents dans `commun.yaml` et utilisez les adresses correspondantes.

[Retour au guide Wi-Fi](wifi.md)

## Mises à jour et droits

L’assistant USB est la méthode recommandée. Si vous gérez déjà votre carte via ESPHome, les mises à jour réseau du profil Home Assistant exigent le [chiffrement ESPHome](https://esphome.io/components/ota/esphome/). Gardez `api_encryption_key` privée et unique par carte. Elle permet aussi de mettre le programme à jour. Si le transfert chiffré est impossible, revenez à l’USB.

Les comptes du navigateur concernent uniquement la page GranulO. Home Assistant conserve ses propres autorisations. Réservez les commandes de maintenance et de connexion Wi-Fi aux personnes de confiance. [Consulter les droits et la liste des vérifications](securite.md).
