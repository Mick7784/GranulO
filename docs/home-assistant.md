# Ajouter GranulO en Wi-Fi à Home Assistant

Ce guide utilise la connexion Wi-Fi de l’ESP32-C3 et l’intégration ESPHome. Une version Zigbee est prévue pour les installations Home Assistant déjà équipées d’un réseau Zigbee. Son guide d’appairage sera publié séparément.

Cette variante garde la même jauge accessible dans le navigateur. Elle ajoute la connexion chiffrée à Home Assistant, des diagnostics et les mises à jour réseau ESPHome. La carte continue de mesurer si Home Assistant est arrêté.

## Première installation

1. Suivez les étapes 1 à 3 du [guide principal](../README.md). Utilisez un dossier extrait neuf. Si vous avez déjà installé la version autonome, lisez d’abord la section suivante.
2. Sous Windows, ouvrez le dossier contenant `Installer.cmd`. Dans la barre d’adresse de l’Explorateur, tapez `cmd` puis appuyez sur Entrée. Dans la fenêtre qui s’ouvre, tapez `Installer.cmd --ha`. Sur Mac ou Linux, lancez `python3 installer.py --ha` dans le dossier.
3. Vérifiez que le nom **pellet-level.yaml** apparaît. Saisissez le nom exact du Wi-Fi 2,4 GHz de la maison, puis sa clé. Aucun caractère ne s’affiche pendant la saisie du mot de passe. Validez avec Entrée. Le fichier privé `secrets.yaml` contient ces informations, les deux mots de passe et la clé de l’API, qui permet à Home Assistant de communiquer avec la carte.
4. Suivez les instructions USB de l’étape 4. La carte tente de rejoindre directement votre box. Ouvrez [la jauge](http://granulo.local/) avec le compte `domotik` et la valeur de `pellet_web_password`. Si le réseau est inaccessible, reprenez l’étape 5 après apparition du point d’accès de secours.
5. Ouvrez Home Assistant puis **Paramètres → Appareils et services**. Si **GranulO** apparaît dans les appareils découverts, choisissez **Configurer**. Sinon, cliquez sur **Ajouter une intégration**, recherchez **ESPHome**, saisissez `granulo.local` ou l’adresse IP de la carte, et laissez le port `6053`.
6. Si Home Assistant réclame une clé de chiffrement, copiez la valeur de `api_encryption_key` sans guillemets. Validez et affectez une pièce. [Aide officielle de l’intégration ESPHome](https://www.home-assistant.io/integrations/esphome/).
7. Effectuez le test au carton et la calibration des étapes 6 et 7. Comparez le niveau et le poids dans la jauge et dans Home Assistant. Le capteur **Pellets niveau bas** change d’état après 60 secondes de stabilité. Une notification sur téléphone demande une automatisation séparée.

## Changer de profil ou mettre à jour

- **Autonome vers Home Assistant** — Notez le zéro, le plein, la capacité, la consommation et le seuil. Gardez une copie privée de l’ancien dossier. Recommencez ci-dessus dans une nouvelle extraction. Les mots de passe temporaires et web seront renouvelés. Le nom de la carte reste le même.
- **Migration depuis Pellet Level** — Installez cette version par USB avec `--ha`. La carte passe de `pellet-level.local` à `granulo.local`. Si Home Assistant ne la retrouve pas, ouvrez **Paramètres → Appareils et services → ESPHome** et reconfigurez l’entrée existante avec `granulo.local` ou son adresse IP. Vérifiez vos automatisations et vos tableaux de bord. Le fichier du profil garde le nom `pellet-level.yaml`.
- **Home Assistant déjà en place** — Conservez la clé API et vos autres secrets. Placez une copie privée du fichier `secrets.yaml` dans le nouveau dossier avant d’exécuter l’assistant avec `--ha`. Il laisse un fichier existant intact. Si des clés manquent, ajoutez uniquement celles qui manquent à l’aide de [la liste des noms attendus](../secrets.exemple.txt). Créez des mots de passe personnels différents. Ne recopiez pas les valeurs d’exemple.
- **Avec ESPHome Device Builder** — Conservez le profil `pellet-level.yaml`, `commun.yaml` et `pellet.js` côte à côte dans le dossier de configuration. Reportez les cinq clés dans le fichier de secrets de votre installation. Validez uniquement `pellet-level.yaml`. Pour éviter d’écraser une configuration existante, sauvegardez-la avant toute modification.
- **Nouvelle box** — Les entités du module permettent de saisir le nouveau réseau et sa clé, puis de demander la connexion. Après une connexion réussie, si aucun client API n’est connecté au bout de trois minutes, la carte tente de rejoindre le réseau initial. Pour une modification durable du réseau de référence, mettez aussi à jour votre fichier de secrets avant la prochaine compilation.

Les deux profils utilisent le même nom réseau. Installez un seul profil par carte. Pour deux cartes simultanées, attribuez-leur des noms différents dans `commun.yaml` et utilisez les adresses correspondantes.

[Retour au guide](../README.md)
