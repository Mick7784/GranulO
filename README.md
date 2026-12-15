<p align="center">
  <img src="docs/identite/GranulO-logo.png" width="840" alt="GranulO by DomotiK Studio">
</p>

# GranulO by DomotiK Studio

**Le capteur Wi-Fi ou Zigbee qui mesure le niveau de granulés dans votre poêle.**

**Combien de granulés reste-t-il dans le poêle ?** Un petit capteur mesure la distance jusqu’aux granulés. Sur votre téléphone, une page affiche le niveau, le poids utilisable avant la réserve et une estimation des heures de chauffe restantes.

En Wi-Fi, la carte ESP32-C3 héberge elle-même la page. Après l’installation, vous pouvez éteindre l’ordinateur. Un téléphone et le Wi-Fi de la maison suffisent. **Home Assistant est facultatif.** La version Zigbee envoie ses mesures à Home Assistant, sans page web.

**Pour tous les poêles à granulés** dont la trémie permet de placer le capteur au-dessus des granulés. Vous réglez vous-même la réserve, le plein et le poids utile.

> [!IMPORTANT]
> **Passage de la v1 à la v2** — Sauvegardez vos fichiers privés et notez votre calibration. Extrayez tout le nouveau dossier, copiez-y votre `secrets.yaml` et relancez l’assistant avec le même profil. Il complète les anciens fichiers simples avec un compte de consultation. Pour un YAML manuel, ajoutez les deux clés `pellet_view_username` et `pellet_view_password` du [modèle](secrets.exemple.txt). Les anciennes routes web génériques ont disparu. [Bilan logiciel et essais matériels restant à réaliser](docs/securite.md).

[**Télécharger GranulO · ZIP stable**](https://github.com/Mick7784/GranulO/releases/latest/download/GranulO.zip) · [Historique des versions](CHANGELOG.md) · [Participer](#participer) · [Dépannage](#depannage) · [Avec Home Assistant](docs/home-assistant.md) · [Boîtiers à imprimer](#boitiers) · [Passage du câble](#passage-cable) · [☕ Paye-moi un café](https://links.domotik-studio.fr/AQpitI8QI)

**Firmwares précompilés** · Pour les versions qui en proposent, consultez le [guide des images Factory et OTA, des accès individuels et des empreintes SHA-256](docs/publication.md). Si vous utilisez déjà l’assistant USB, conservez vos fichiers privés et la procédure habituelle.

<p>
  <img src="docs/images/suivi.png" width="290" alt="Suivi à 64 %, soit 9,6 kg et 15 h 29 de chauffe estimées">
  <img src="docs/images/reglages.png" width="265" alt="Réglages de consommation, de capacité et de seuil, puis boutons pour le zéro et le plein">
</p>

*Captures de l’interface avec des mesures simulées. Les noms de réseau et adresses utilisés dans ce guide sont fictifs.*

**Envie d’essayer avant d’acheter le matériel ?** Extrayez le ZIP complet puis ouvrez `apercu.html` dans un navigateur. Faites glisser le curseur jusqu’à 15 %. La jauge passe à l’orange et indique **Niveau bas**. Les boutons **24 h** et **7 j** affichent des exemples simulés. Gardez `pellet.js` et le dossier `components` à côté de la page pour profiter de la démonstration hors ligne. Rechargez la page pour repartir de zéro.

## Wi-Fi ou Zigbee ?

| Version | Pour qui ? | Disponibilité |
|---|---|---|
| **Wi-Fi autonome** | Vous voulez consulter le niveau sur votre téléphone, sans serveur domotique. | Disponible. Suivez les étapes ci-dessous. |
| **Wi-Fi avec Home Assistant** | Vous utilisez déjà Home Assistant et souhaitez aussi garder la page web locale. | Disponible avec le [profil ESPHome](docs/home-assistant.md). |
| **Zigbee** | Vous avez un réseau Zigbee dans Home Assistant et préférez y intégrer directement le capteur. | Disponible avec une carte XIAO ESP32C6 et Zigbee2MQTT. Suivez le [guide Zigbee](docs/zigbee.md). |

**Les étapes 2 à 6 concernent les deux profils Wi-Fi.** Le matériel, les boîtiers, la pose et le nettoyage sont communs. L’[ESP32-C3](https://www.espressif.com/en/products/socs/esp32-c3) ne possède pas de radio Zigbee : les deux versions n’utilisent pas la même carte.

<a id="materiel"></a>

## 1. Réunir le matériel

**Les liens Amazon du projet sont affiliés.** En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.

| Quantité utile | Matériel Wi-Fi | Référence Amazon |
|---|---|---|
| 1 carte | **ESP32-C3 Super Mini** avec prise USB-C. Pour le boîtier Compact, prenez une carte sans barrettes de broches soudées. | [ESP32-C3 Super Mini, lot de 3](https://link.amazon/B00S9gG8F) |
| 1 capteur | **TOF400C avec VL53L1X**. Vérifiez les repères VIN, GND, SDA, SCL, INT et SHUT. Le VL53L0X est un autre capteur. | [dixfedy TOF400C](https://link.amazon/B0inUT6E6) |
| 5 brins | **Fil souple**. Prévoyez un brin de chaque couleur. [Mesurez le trajet sur votre poêle](#longueur-fils) avant de couper les fils et la gaine. | [BOJACK 26 AWG, 5 couleurs](https://link.amazon/B098T1kk7) |
| 1 bobine | **Étain à souder** pour électronique. Prévoyez aussi un fer à souder et une pince à dénuder. | [Owootecc sans plomb, 0,6 mm, 50 g](https://link.amazon/B0dS29bK9) |
| 1 câble | **Câble USB de données** pour la programmation. Le modèle proposé a une fiche USB-C à chaque extrémité. Si le PC a seulement des prises USB-A, choisissez un câble de données USB-A vers USB-C. | [UGREEN USB-C vers USB-C, 3 m](https://link.amazon/B0bXxPAh4) |
| 1 alimentation | **Alimentation USB 5 V** pour la carte après programmation. Un chargeur compatible que vous possédez déjà peut suffire. Le module n’a pas besoin de 45 W. | [UGREEN Zapix USB-C, 45 W](https://link.amazon/B0aMF96YV) |
| 1 longueur | **Gaine tressée** pour les cinq fils. Avec les boîtiers imprimés, vérifiez le diamètre extérieur du faisceau une fois gainé, environ 4 mm côté capteur et 5 mm côté carte. | [ETOPARS en PET, 4 mm × 10 m](https://link.amazon/B01i5FYby) |
| 2 courts manchons | **Gaine thermorétractable** pour [maintenir les deux extrémités de la tresse](#finition-tresse), un manchon côté ESP32-C3 et l’autre côté TOF400C. Choisissez un diamètre qui passe sur la tresse et se resserre sur les fils isolés. | [Gaine thermorétractable](https://link.amazon/B01CFkJVV) |

**Pour reprendre une soudure, en option.** Le [kit BEEYUIHF de flux et de tresse à dessouder](https://link.amazon/B07pkUK6W) aide à retirer un excès d’étain entre deux pastilles. Le flux ne remplace pas le fil de soudure.

Prévoyez aussi un ordinateur connecté à Internet avec plusieurs Go libres, un téléphone et une box Wi-Fi acceptant le **2,4 GHz**. La carte et le téléphone doivent pouvoir communiquer sur le même réseau.

**Pour la version Zigbee**, remplacez seulement la carte. Le capteur, les fils, la gaine et l’alimentation restent les mêmes.

| Quantité utile | Matériel Zigbee | Référence Amazon |
|---|---|---|
| 1 carte | **Seeed Studio XIAO ESP32C6**, sans barrettes de broches soudées pour le boîtier. Prévoyez aussi un coordinateur Zigbee et Zigbee2MQTT 2.8.0 ou plus récent. | [XIAO ESP32C6](https://link.amazon/B01LJxbey) |

Le brochage, le sens de soudure, le programme et le couvercle sont différents de la version Wi-Fi. Suivez le [guide Zigbee](docs/zigbee.md).

<a id="boitiers"></a>
### Les deux boîtiers à imprimer

La *trémie* est le réservoir de granulés. La carte reste à l’extérieur du poêle et le capteur vise les granulés. Commencez par un essai sur table avec un carton. Vous pouvez faire cet essai sans imprimer les boîtiers.

| Carte ESP32-C3 · Compact | Capteur TOF400C |
|:---:|:---:|
| <img src="boitier/compact.png" width="370" alt="Couvercle bicolore DK et socle du Compact"> | <img src="boitier-capteur/capteur.png" width="370" alt="Capot à fenêtre ovale et socle du TOF400C"> |
| [**Plateau complet 3MF**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier/Plateau-DK.3mf) | [**Socle STL**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier-capteur/socle.stl) et [**Capot STL**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier-capteur/capot.stl) |
| [Impression et montage du Compact](boitier/README.md) | [Impression et montage du capteur](boitier-capteur/README.md) |

**Version Zigbee** — Gardez le même socle et le même boîtier de capteur. Imprimez le [couvercle XIAO en 3MF](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier/xiao-c6/Couvercle-XIAO-C6.3mf) à la place du couvercle ESP32-C3. [Impression et montage du couvercle XIAO](boitier/xiao-c6/README.md).

Si un lien ouvre du texte dans votre navigateur, utilisez le [ZIP du projet](https://github.com/Mick7784/GranulO/releases/latest/download/GranulO.zip). Le plateau est dans le dossier `boitier` et les deux pièces du capteur dans `boitier-capteur`.

**Fixation magnétique.** J’ai utilisé six [aimants de 6 mm de diamètre](https://link.amazon/B0iTjkedX), quatre pour le boîtier de la carte et deux pour celui du capteur. La fiche annonce 3 mm d’épaisseur, mais j’ai mesuré **2,6 mm** sur les aimants du projet. Les logements sont prévus pour cette épaisseur. Faites un essai sans colle avant de les fixer.

> [!CAUTION]
> GranulO est un indicateur. Il ne commande pas le poêle et ne remplace aucune sécurité. Avant toute pose sur l’appareil, consultez sa notice et vérifiez que le fabricant autorise le montage. Travaillez à froid, poêle arrêté selon sa procédure puis débranché. Ne percez rien, ne modifiez aucun circuit et ne gênez ni le couvercle, ni sa fermeture, ni l’arrivée des granulés. En cas de doute, limitez-vous à l’essai sur table et demandez conseil à l’installateur.

## 2. Relier les cinq fils

<a id="longueur-fils"></a>

### Quelle longueur de fil prévoir ?

**La longueur dépend du poêle et de l’emplacement des deux boîtiers.** Avant de couper, repérez [où placer le capteur](#position-capteur) et vérifiez [par où le câble peut sortir](#passage-cable).

1. Poêle arrêté, froid et débranché, utilisez une ficelle pour suivre le trajet réel entre les deux cartes, en passant par les sorties des boîtiers. Mesurez aussi la partie du trajet à l’extérieur du poêle.
2. Ouvrez et refermez doucement le couvercle. Retenez la longueur nécessaire dans la position où la ficelle est la plus tendue. Ajoutez juste assez de jeu pour les soudures et pour décrocher le capteur lors du nettoyage, sans laisser de boucle pendre dans les granulés.
3. Retirez la ficelle et servez-vous-en comme gabarit pour couper les cinq fils. Coupez la gaine plus courte pour pouvoir répartir les fils vers les pastilles de chaque carte.

Par exemple, si le trajet fait 40 cm et que vous prévoyez 5 cm de marge au total, coupez **cinq brins de 45 cm**, soit 2,25 m de fil en tout. Adaptez ces valeurs à votre montage et faites le [test sur table](#test-sur-table) avec la longueur définitive.

<a id="finition-tresse"></a>

### Maintenir la tresse aux deux extrémités

Préparez le câble **sur la table, avant de souder les cartes**. La gaine thermorétractable empêche la tresse de s’effilocher et de glisser.

1. Glissez les cinq fils encore isolés dans la gaine tressée. Coupez deux petits morceaux de gaine thermorétractable et enfilez un morceau à chaque extrémité du câble.
2. Côté **ESP32-C3**, placez le premier manchon à cheval sur le bord de la tresse et sur les cinq fils isolés réunis. Faites de même côté **TOF400C**. Laissez assez de fil libre pour rejoindre chaque pastille.
3. Présentez le câble dans les deux boîtiers. Vérifiez que l’épaisseur ajoutée ne gêne pas la fermeture. Gardez les manchons à distance du joint et de la charnière du poêle.
4. Retirez le câble des boîtiers. Rétractez les deux manchons à l’air chaud en suivant les consignes du fabricant, sans flamme et sans faire fondre la tresse. Laissez refroidir, puis vérifiez que les extrémités tiennent et que les fils restent intacts.

### Souder les fils

**Débranchez l’USB.** Posez les deux cartes **côté marquages vers vous**, comme sur le schéma. Sur l’ESP32-C3, placez le connecteur USB-C en haut. Sur le TOF400C, le laser est au dos et la broche VIN en haut à gauche.

![Câblage vu côté marquages. Sur les deux cartes, les soudures sont du côté visible.](docs/images/cablage.svg)

| Fil | ESP32-C3 Super Mini | TOF400C | Rôle |
|---|---|---|---|
| Rouge | **3.3** ou **3V3** | **VIN** | Alimentation 3,3 V |
| Noir | **G** ou **GND** | **GND** | Masse commune |
| Jaune | **6** (GPIO6) | **SDA** | Données |
| Vert | **7** (GPIO7) | **SCL** | Horloge |
| Bleu | **5** (GPIO5) | **SHUT** ou **XSHUT** | Réinitialisation du capteur |

**Sur les deux cartes, les soudures se font côté marquages.**

1. **ESP32-C3** — Insérez les fils par la face qui porte les composants et soudez-les sur la face où les numéros sont imprimés. Laissez **5V** libre. La broche **5** du fil bleu se trouve de l’autre côté du connecteur USB-C.
2. **TOF400C** — Insérez les fils **côté laser**, puis retournez le module pour les souder **côté marquages**. Laissez **INT** libre entre SCL et SHUT. Faites passer les fils le long du bord pour dégager l’optique.
3. Vérifiez les repères aux deux extrémités, fil par fil. Les couleurs servent de guide. Si votre carte diffère du dessin, fiez-vous aux inscriptions et vérifiez sa fiche technique avant de la brancher.

<details>
<summary>À quoi ressemble le capteur ?</summary>

![Rendu 3D d’un TOF400C, face optique et dos avec les six inscriptions](docs/images/capteur.jpg)

Exemple de module TOF400C-VL53L1X en 3D. Sur ce modèle, SHUT est juste après INT. Laissez la face optique dégagée et retirez le capuchon de transport s’il y en a un. Ne démontez pas l’optique.
</details>

Vérifiez qu’aucune soudure ne relie deux pastilles voisines, surtout près de **3.3** et **G**. Laissez l’USB débranché jusqu’à la demande de l’assistant.

## 3. Préparer l’ordinateur

1. [Téléchargez la version stable](https://github.com/Mick7784/GranulO/releases/latest/download/GranulO.zip) puis ouvrez son `README.md`. Suivez le guide de la version téléchargée.

2. Extrayez **tout** le ZIP. Sous Windows, faites un clic droit sur le ZIP puis **Extraire tout**. Placez le dossier qui contient `Installer.cmd` dans un chemin court et sans espace, par exemple `C:\PL`. Ouvrez-le et vérifiez que `installer.py`, `autonome.yaml`, `commun.yaml`, `pellet.js` et le dossier `components` sont côte à côte. Conservez tout le sous-dossier `components/granulo_web`.
3. Installez Python en suivant les indications ci-dessous. L’assistant installera [ESPHome 2026.11.3](https://pypi.org/project/esphome/2026.11.3/) dans un dossier réservé au projet. Aucune ligne de code à modifier.

### Windows

Sur [python.org pour Windows](https://www.python.org/downloads/windows/), repérez la dernière version **3.14** et cliquez sur **Windows installer (64-bit)** pour un PC Windows x64. Ouvrez le fichier téléchargé, cochez **Add python.exe to PATH** si l’option apparaît, puis choisissez **Install Now**. Une installation existante de Python 3.12 à 3.15 convient aussi.

### macOS ou Linux

<details>
<summary>Afficher les étapes sur Mac et Linux</summary>

- Sur Mac, installez Python 3.14 depuis [python.org pour macOS](https://www.python.org/downloads/macos/) avec le paquet **macOS 64-bit universal2 installer**. Si un fichier **Install Certificates.command** figure dans le dossier Python d’Applications, ouvrez-le.
- Sur Ubuntu 24.04, ouvrez le Terminal et lancez `sudo apt update` puis `sudo apt install python3 python3-venv git libusb-1.0-0`. Sur les autres distributions, utilisez les paquets équivalents.
- Ouvrez le Terminal dans le dossier extrait. Sur Mac, tapez `cd ` avec une espace, glissez le dossier depuis le Finder dans le Terminal puis validez. Tapez `python3 --version`. La version doit être comprise entre 3.12 et 3.15.
</details>

## 4. Installer le programme sur la carte

> [!IMPORTANT]
> L’écriture remplace le programme de la carte choisie. Utilisez une carte dédiée. Si elle sert déjà à un autre projet, sauvegardez d’abord sa configuration et ses accès. Pour conserver Home Assistant, suivez [le guide dédié](docs/home-assistant.md) dès maintenant.

1. Sous **Windows**, double-cliquez sur **`Installer.cmd`**. Sur **Mac ou Linux**, lancez `python3 installer.py` dans le Terminal du dossier.
2. Pendant la phase **1/3**, l’assistant installe ESPHome puis vous demande de **créer votre compte administrateur GranulO**. Choisissez un identifiant sans espace, par exemple `camille`. Les lettres sans accent, les chiffres, le point, le tiret et le tiret bas `_` sont acceptés.
3. Choisissez un mot de passe unique de **12 à 128 caractères sans accent**, différent de la clé Wi-Fi. Tapez-le, appuyez sur **Entrée**, puis saisissez-le une seconde fois. Rien ne s’affiche pendant la saisie, même pas des étoiles. C’est normal. Conservez ces deux informations pour ouvrir la page du capteur.
4. À **2/3**, l’assistant prépare le programme de la carte. Cette étape, appelée *compilation*, peut prendre plusieurs minutes.
5. À **3/3**, carte toujours débranchée, appuyez sur **Entrée**. Branchez ensuite la carte en USB, attendez cinq secondes et appuyez à nouveau sur **Entrée**. L’assistant repère le nouveau port. Gardez les autres appareils USB en place.
6. Si l’unique carte que vous venez de brancher est bien l’ESP32-C3, tapez **OUI** en majuscules et validez. Toute autre réponse annule l’écriture. Ne débranchez plus rien pendant le transfert.
7. Attendez **Installation terminée**. Laissez la carte alimentée. Au besoin, appuyez une fois sur **RESET** ou **RST**.

Exemple de la dernière étape sous Windows. Le numéro du port sera peut-être différent.

```text
3/3  Identification de la carte USB.
Débranchez la carte, puis appuyez sur Entrée.
Branchez la carte, attendez 5 secondes, puis appuyez sur Entrée.
Carte détectée sur COM5 (USB Serial Device).
Remplacer le programme sur COM5 ? Tapez OUI puis Entrée : OUI
```

### Quel compte utiliser ?

Ouvrez **`secrets.yaml`** dans le dossier extrait avec le Bloc-notes. L’assistant a créé un compte de consultation et un mot de passe de secours en plus de votre compte administrateur. Copiez les valeurs sans les guillemets. Gardez ce fichier privé.

| Pour… | Utilisez… |
|---|---|
| Consulter le niveau au quotidien | `pellet_view_username` et `pellet_view_password`. Ce compte peut seulement lire les mesures et les réglages. |
| Connecter la carte, régler la jauge ou calibrer | Votre compte administrateur créé à l’étape 4, `pellet_web_username` et `pellet_web_password` |
| Rejoindre **granulo fallback** depuis le téléphone | `fallback_ap_password`, le mot de passe du réseau temporaire |
| Relier la carte à votre box | Le nom et la clé du Wi-Fi 2,4 GHz de la maison |

Pour personnaliser les accès, modifiez les valeurs dans `secrets.yaml`, gardez les guillemets et relancez l’installation USB avec le même profil. Les identifiants doivent être distincts. Utilisez un mot de passe différent pour chaque usage.

## 5. Connecter la carte au Wi-Fi

Sans réseau enregistré, la carte autonome ouvre **granulo fallback** pendant **cinq minutes** au démarrage. Si votre carte a déjà rejoint la box, passez à l’étape 6.

1. Dans les réglages Wi-Fi du téléphone, rejoignez **granulo fallback** avec `fallback_ap_password`. Si le téléphone indique « Pas d’Internet », choisissez **Rester connecté**.
2. Ouvrez le navigateur. Tapez **`http://192.168.4.1/wifi`** dans la barre d’adresse. À la demande du navigateur, utilisez le **compte administrateur**.
3. Saisissez le nom exact du Wi-Fi 2,4 GHz de votre box, avec les espaces et les majuscules. Dans l’exemple, il s’appelle **Maison**. Entrez sa clé Wi-Fi (8 à 63 octets), puis touchez **Enregistrer et redémarrer**. La page utilise HTTP. Faites cette opération en privé, sur le réseau temporaire de votre propre carte.
4. Reconnectez le téléphone au Wi-Fi de la maison. Attendez une minute, puis passez à l’étape 6.

<img src="docs/images/wifi.png" alt="Portail GranulO avec le réseau Maison, le champ Clé Wi-Fi et le bouton Enregistrer et redémarrer" width="290">

**Délai dépassé, erreur de saisie ou nouvelle box ?** Quand la carte est déconnectée de la box, laissez-la démarrer, maintenez **BOOT** pendant **3 secondes**, puis relâchez. Reprenez l’étape 5. Le réseau de secours se ferme au retour du Wi-Fi ou à la fin des cinq minutes. Une panne de la box seule ne le rouvre pas si un réseau est déjà enregistré.

N’appuyez pas sur **RESET** pendant que vous tenez **BOOT**. Si vous avez démarré la carte en maintenant BOOT par erreur, relâchez-le puis appuyez une fois sur RESET.

<a id="test-sur-table"></a>

## 6. Vérifier la première mesure sur table

1. Ouvrez **[http://granulo.local/](http://granulo.local/)**. Si nécessaire, utilisez l’adresse indiquée dans la liste des appareils connectés à votre box, par exemple `http://192.168.1.42/`. Pour le réglage initial, ouvrez cette adresse dans une **fenêtre de navigation privée** et utilisez le compte administrateur choisi à l’étape 4.
2. Dirigez la face optique du capteur vers une grande feuille de carton à environ 30 cm. Dans **Configuration**, attendez **Opérationnel** et une distance proche de 30 cm.
3. Éloignez le carton de 20 cm. Attendez une minute. La distance doit augmenter et la jauge de **Suivi** doit baisser. Si elle reste figée, consultez le [dépannage](#depannage) avant la pose.
4. Ajoutez la page aux favoris ou [créez une icône sur votre téléphone](#mobile).

<img src="docs/images/configuration.png" alt="Configuration affichant 28 cm, 100 % de mesures valides, le réseau et les réglages" width="300">

<a id="mobile"></a>

### Ajouter GranulO à votre téléphone

Fermez les fenêtres privées après les réglages. Sur le Wi-Fi de la maison, ouvrez [granulo.local](http://granulo.local/) avec le **compte de consultation**. Sous la jauge, **Admin** ouvre les réglages dans un nouvel onglet et demande le compte administrateur si le navigateur ne l’a pas déjà mémorisé. Sur un téléphone partagé, ouvrez plutôt `/admin/` dans une fenêtre privée, puis fermez toutes les fenêtres privées.

<img src="docs/images/mobile.png" width="270" alt="Jauge en lecture seule avec le cadenas Admin et le bouton Créer un raccourci en HTTP">

**Sur Android, HTTP permet seulement de créer un raccourci.** Pour installer l’application web, suivez le [guide PWA avec l’assistant USB](docs/mobile.md#pwa). L’option `--pwa` prépare un HTTPS individuel. Ouvrez ensuite `https://granulo.local/` sans alerte de certificat. Le bouton devient **Installer GranulO** dès que Chrome propose l’installation. Le bouton d’installation est absent en administration, dans la démonstration et dans l’application déjà ouverte en mode autonome.

- **[Android avec Chrome](https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid&hl=fr)** — Ouvrez le menu **⋮**, choisissez **Installer et créer un raccourci → Créer un raccourci**. Selon la version de Chrome, le menu peut s’appeler **Ajouter à l’écran d’accueil**. Nommez-le **GranulO** et confirmez.
- **[iPhone avec Safari](https://support.apple.com/fr-fr/guide/iphone/iph42ab2f3a7/ios)** — Touchez **Partager** puis **Sur l’écran d’accueil**. Activez **Ouvrir comme app web** si l’option est disponible, puis touchez **Ajouter**.

L’icône ouvre la jauge. Si le téléphone vous redemande vos identifiants, utilisez le compte de consultation. La carte doit rester alimentée et accessible sur votre Wi-Fi. Une adresse IP peut changer. En HTTPS, utilisez uniquement une adresse couverte par le certificat.

> [!IMPORTANT]
> **Gardez GranulO sur votre réseau privé.** N’ouvrez aucun port de la box vers la carte. Utilisez des mots de passe distincts pour le Web, le secours et le Wi-Fi. HTTP ne chiffre pas les échanges. Réservez le compte administrateur aux réglages. [Comprendre les droits et protéger le réseau](docs/securite.md).

### Lire la page Suivi

Le schéma représente la trémie. La zone grise correspond à la réserve que vous définirez à l’étape 7. Le trait orange indique votre seuil bas. **À ajouter** estime le poids à verser pour refaire le plein. **Capteur** indique la distance mesurée entre le capteur et les granulés.

Les boutons **24 h** et **7 j** affichent uniquement les niveaux relevés par la carte. Le premier tracé apparaît après deux relevés valides, soit environ 16 minutes après le démarrage pour la vue 24 h et un peu plus de 2 heures pour la vue 7 j. Vous pouvez fermer la page. L’historique repart de zéro quand la carte redémarre ou que vous modifiez les distances de calibration.

## 7. Positionner le capteur et régler la jauge

<a id="position-capteur"></a>

### Où placer le capteur dans la trémie ?

**Centrez la fenêtre du capteur au-dessus de l’endroit où la vis sans fin prélève les granulés.** Cette zone peut être décalée par rapport au centre du réservoir. C’est souvent là que le niveau se creuse en premier, alors qu’il reste des granulés le long des parois.

![Vue en coupe d’une trémie dont la prise de granulés est décalée. Le capteur vise verticalement la surface au-dessus de cette prise.](docs/images/position-capteur.svg)

1. **Repérez la prise de granulés.** Quand le niveau est bas, observez où se forme le creux. Aidez-vous de la notice du poêle si la prise est masquée. Laissez la grille de protection en place.
2. **Ajustez la position.** Si le fabricant autorise le montage, les deux aimants du boîtier permettent de le déplacer facilement sous le couvercle en acier. Une fois le couvercle fermé, la fenêtre doit viser les granulés à la verticale, sans paroi, renfort ou barreau dans le champ de mesure.
3. **Vérifiez la tenue et la mesure.** À froid, vérifiez que le boîtier ne glisse pas quand vous manœuvrez le couvercle. Aucun élément ne doit pouvoir tomber dans la trémie. Refermez, attendez une minute et contrôlez la distance dans **Configuration**. Ajustez si nécessaire avant de mémoriser le zéro et le plein.

<a id="passage-cable"></a>

### Où faire passer le câble du capteur ?

Seul le faisceau des cinq fils du TOF400C relie la trémie à l’ESP32-C3. La carte, le câble USB et l’alimentation restent à l’extérieur, dans une zone froide, sèche et protégée. Utilisez une alimentation USB indépendante du poêle.

**Mon retour d’expérience.** Sur mon [Piazzetta P220 M étanche](https://www.piazzetta.com/sites/default/files/2025-11/P220%20M%20%28SCARICO%20POSTERIORE%29-fr.pdf), le câble sort par l’angle arrière gauche de la trémie, près de la charnière. La gaine tressée passe entre le joint et le couvercle. Je n’ai constaté aucune perturbation du fonctionnement de mon poêle. Cette observation ne permet toutefois pas de confirmer que le joint reste étanche.

![Vue de dessus de mon montage. Le câble croise le joint près de la charnière gauche.](docs/images/passage-cable.svg)

**Avant de choisir le trajet sur votre poêle**, consultez sa notice. Si vous ignorez si le modèle est étanche, demandez à votre installateur de le vérifier.

| Votre poêle | Passage à privilégier |
|---|---|
| **Étanche** | Utilisez uniquement un passage autorisé par le fabricant qui préserve l’étanchéité. Gardez toute la surface d’appui du joint libre. Si le câble doit traverser cette zone comme sur mon montage, faites vérifier la solution et l’étanchéité par l’installateur avant utilisation. |
| **Non étanche** | Le couvercle peut aussi comporter un joint ou un contacteur de fermeture. Choisissez un passage autorisé à l’écart de ces éléments, des charnières mobiles, des arêtes vives et des surfaces chaudes. |

**Contrôle à froid, poêle arrêté et débranché.** Ouvrez et refermez doucement le couvercle sur toute sa course. Le câble doit garder assez de jeu pour ne pas tirer sur le capteur, sans former de boucle dans les granulés. Le couvercle doit fermer complètement, sans forcer ni pincer la gaine. Ce contrôle mécanique ne mesure pas l’étanchéité.

Si aucun passage adapté n’est prévu, restez sur le test sur table et consultez l’installateur. Ne percez pas la trémie, n’entaillez pas le joint et ne neutralisez jamais le contacteur.

### Régler la jauge

Ouvrez la jauge dans une fenêtre privée avec le **compte administrateur**. Sélectionnez **Configuration → Réglages et calibration**.

1. **Capacité utile** — Indiquez la quantité que vous ajoutez habituellement entre la réserve et le plein. Si vous ajoutez un sac de 15 kg, saisissez `15`. Ce n’est pas la capacité totale annoncée par le fabricant, car il reste des granulés au fond à la réserve. Touchez **Valider**, puis confirmez.
2. **Zéro** — À votre niveau habituel de réserve, fermez le couvercle et attendez une minute. Vérifiez que la distance est stable. Touchez **Mémoriser le zéro** puis confirmez. Inutile de vider complètement la trémie.
3. **Plein** — Remplissez normalement selon la notice du poêle. Refermez, patientez une minute et touchez **Mémoriser le plein**. Confirmez. La distance du plein doit être plus courte que celle du zéro d’au moins 1 cm. Elle peut valoir 0 cm si les granulés montent jusqu’au capteur, mais la mesure est moins précise sous 4 cm environ.
4. **Consommation** — Divisez la masse consommée par les heures de chauffe. Un sac de 15 kg utilisé en 20 heures donne **0,75 kg/h**. Remplacez la valeur d’exemple de 0,62 puis validez.
5. **Seuil bas** — Choisissez par exemple **20 %** puis validez. Le message apparaît dans la page ouverte. Le téléphone ne reçoit pas de notification automatique.
6. Attendez **au moins une minute** avant de couper l’alimentation. Revenez dans **Suivi** et vérifiez que la jauge indique environ 100 % après le plein. Après un redémarrage, contrôlez que vos deux distances sont toujours mémorisées.

**Exemple pour vérifier le calcul.** Avec le zéro à 60 cm, le plein à 10 cm et une mesure à 35 cm, le niveau est à mi-chemin. Il reste environ 7,5 kg sur 15 kg, soit 10 heures de chauffe à 0,75 kg/h. Les pentes des granulés, la forme de la trémie et la puissance du poêle font varier l’estimation.

### Retirer le capteur pour le nettoyage

Les aimants permettent de décrocher le boîtier sans outil et sans ouvrir le capot. Avant le premier nettoyage, prenez une photo de sa position par rapport au bord du couvercle pour retrouver la même visée.

1. Arrêtez le poêle selon sa notice. Attendez son refroidissement complet, puis débranchez le poêle et l’alimentation USB du module.
2. Saisissez le boîtier et décollez-le doucement de la tôle, sans tirer sur le câble. Posez-le à l’écart de la trémie pendant le nettoyage. Dépoussiérez délicatement la fenêtre du capteur.
3. Replacez le boîtier au même endroit et dans le même sens. Vérifiez la fixation, le passage du câble et la fermeture du couvercle. Après remise sous tension du module, contrôlez la distance. Si vous avez changé de position ou d’angle, refaites la calibration.

<a id="depannage"></a>
## Dépannage

| Ce que vous observez | Ce que vous pouvez faire |
|---|---|
| La fenêtre se ferme ou Python est introuvable | Vérifiez l’extraction du ZIP. Sous Windows, ouvrez le dossier, tapez `cmd` dans la barre d’adresse puis Entrée. Lancez `py -3 --version` puis `py -3 installer.py`. Si `py` manque, essayez `python` à la place. |
| Erreur pendant la compilation | Vérifiez Internet et l’espace disque. En cas de chemin trop long, extrayez une copie neuve dans `C:\PL`, recopiez seulement votre `secrets.yaml` et relancez. Si Git manque, installez [Git pour Windows](https://git-scm.com/downloads/win). |
| Aucun port détecté | Essayez un autre câble de données puis un port USB direct. Fermez les logiciels qui utilisent la carte. Voir le [guide USB d’Espressif](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/get-started/establish-serial-connection.html). |
| Blocage sur `Connecting…` pendant le transfert | Relancez l’assistant. À la demande de branchement, maintenez **BOOT**, branchez, puis relâchez **BOOT**. Si nécessaire, maintenez **BOOT** en appuyant brièvement sur **RESET**, puis relâchez **BOOT** avant la détection. Après transfert, appuyez sur **RESET**. [Mode de programmation du C3](https://docs.espressif.com/projects/esptool/en/latest/esp32c3/advanced-topics/boot-mode-selection.html). |
| Le réseau temporaire est absent | Vérifiez si la carte a rejoint la box. Si elle est déconnectée, maintenez **BOOT** 3 secondes sur la carte déjà démarrée. |
| Je ne vois pas **Configuration** | Touchez **Admin** près de **Lecture seule** et utilisez vos accès administrateur. Sur un appareil partagé, ouvrez plutôt `/admin/` en navigation privée. |
| Trop de tentatives de connexion | Attendez au moins 30 secondes et vérifiez le compte dans `secrets.yaml` avant de réessayer. |
| La page Wi-Fi ne s’ouvre pas | Vérifiez que le téléphone est resté sur **granulo fallback**, coupez provisoirement les données mobiles et le VPN, puis tapez `http://192.168.4.1/wifi`. |
| `granulo.local` ne répond pas | Reconnectez le téléphone au Wi-Fi de la maison, hors réseau invité isolé. Essayez l’adresse IP donnée par la box avec `http://`. |
| Mesures absentes ou redémarrages | Débranchez l’USB, vérifiez SDA, SCL, SHUT, la masse et la référence **VL53L1X**. Recommencez le test au carton. Si le capteur ne répond plus, la carte le relance seul au bout de 30 s. L’interface masque les estimations après 2 min sans mesure et la carte redémarre après 5 min. |
| Un repère est refusé | Les valeurs initiales sont 60 et 10 cm. Si le zéro est inférieur à 11 cm, réglez le plein en premier. Si le plein dépasse 59 cm, commencez par le zéro. Plages de saisie de 5 à 130 cm pour le zéro et de 0 à 120 cm pour le plein. |
| Mot de passe perdu ou nouvelle box | Retrouvez les accès dans `secrets.yaml`. Pour une nouvelle box, reprenez l’étape 5 avec le bouton BOOT. Si les accès sont perdus, recommencez l’installation USB dans un nouveau dossier. |

## Mettre à jour GranulO

Notez vos réglages puis extrayez le [dernier ZIP](https://github.com/Mick7784/GranulO/releases/latest/download/GranulO.zip) dans un nouveau dossier. Copiez votre fichier privé `secrets.yaml` à côté de `installer.py`. Suivez le guide du nouveau dossier avec le même profil. Dans cette version, l’assistant ajoute automatiquement le compte de consultation aux anciens fichiers simples créés par GranulO. Vérifiez ensuite vos réglages sur [granulo.local](http://granulo.local/).

**Ne partagez jamais `secrets.yaml`, le dossier `.esphome`, un programme compilé ou des journaux non vérifiés.** Pour demander de l’aide, [ouvrez une demande](https://github.com/Mick7784/GranulO/issues/new?template=bug.yml) en précisant la carte, le capteur, le système et le message d’erreur anonymisé.

<a id="participer"></a>

## Participer à GranulO

Vous pouvez aider même si vous ne programmez pas.

- **[Signaler un problème](https://github.com/Mick7784/GranulO/issues/new?template=bug.yml)** si une étape bloque ou qu’une mesure vous semble incorrecte.
- **[Proposer une amélioration](https://github.com/Mick7784/GranulO/issues/new?template=suggestion.yml)** pour la page web, le guide, le capteur ou les boîtiers.
- **[Contribuer au projet](CONTRIBUTING.md)** pour corriger le guide ou proposer une modification du code.

[Demandes en cours](https://github.com/Mick7784/GranulO/issues) · [Modifications proposées](https://github.com/Mick7784/GranulO/pulls) · [Historique des versions](CHANGELOG.md)

### Contributeurs

GranulO est conçu et maintenu par [DomotiK Studio (@Mick7784)](https://github.com/Mick7784). Merci à celles et ceux qui testent le montage, signalent les difficultés et améliorent le guide. Retrouvez les [personnes ayant contribué au dépôt](https://github.com/Mick7784/GranulO/graphs/contributors).

## Pour aller plus loin

- [Installer avec Home Assistant](docs/home-assistant.md) · [Installer en Zigbee](docs/zigbee.md) · [Boîtier ESP32-C3](boitier/README.md) · [Couvercle XIAO ESP32C6](boitier/xiao-c6/README.md) · [Boîtier TOF400C](boitier-capteur/README.md) · [Modifier et tester le code](docs/technique.md)
- [Documentation ESPHome](https://esphome.io/install/) · [Capteur VL53L1X](https://esphome.io/components/sensor/vl53l1x/) · [Accès et sécurité](docs/securite.md)

## ☕ Paye-moi un café

Si GranulO vous aide à savoir quand remettre des granulés, vous pouvez [**me payer un café**](https://links.domotik-studio.fr/AQpitI8QI). Votre soutien m’aide à acheter les composants pour les essais, et à imprimer les prototypes. C’est entièrement facultatif. Le guide et les fichiers restent accessibles gratuitement.

## Réutilisation

**Usage non commercial uniquement.** Vous pouvez construire votre exemplaire, modifier le projet et partager gratuitement vos adaptations en conservant la mention « DomotiK – GranulO » et la [licence](LICENSE). La vente et la revente, notamment de kits, de boîtiers et de modules assemblés, ne sont pas autorisées.

[Logo, symbole et charte graphique de GranulO](docs/identite/README.md) · [Licence non commerciale](LICENSE)
