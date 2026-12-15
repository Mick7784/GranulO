# GranulO en Wi-Fi · ESP32-C3

[Guide principal, version Zigbee](../README.md) · [Avec Home Assistant](home-assistant.md) · [Dépannage](#depannage) · [Historique des versions](../CHANGELOG.md)

**Une alternative sans Zigbee ni serveur domotique.** La carte ESP32-C3 héberge elle-même une page web. Sur votre téléphone, elle affiche le niveau, le poids utilisable avant la réserve et une estimation des heures de chauffe restantes. Après l’installation, vous pouvez éteindre l’ordinateur. **Home Assistant est facultatif.**

Si vous avez déjà Home Assistant et Zigbee2MQTT, préférez la [version Zigbee](../README.md).

<p>
  <img src="images/suivi.png" width="290" alt="Suivi à 64 %, soit 9,6 kg et 15 h 29 de chauffe estimées">
  <img src="images/reglages.png" width="265" alt="Réglages de consommation, de capacité et de seuil, puis boutons pour le zéro et le plein">
</p>

*Captures de l’interface avec des mesures simulées. Les noms de réseau et adresses utilisés dans ce guide sont fictifs.*

[**Télécharger GranulO · ZIP stable**](https://github.com/Mick7784/GranulO/releases/latest/download/GranulO.zip) · [Programmes précompilés, accès individuels et empreintes](publication.md)

**Envie d’essayer avant d’acheter le matériel ?** Extrayez le ZIP complet puis ouvrez `apercu.html` dans un navigateur. Faites glisser le curseur jusqu’à 15 %. La jauge passe à l’orange et indique **Niveau bas**. Les boutons **24 h** et **7 j** affichent des exemples simulés. Gardez `pellet.js` et le dossier `components` à côté de la page pour profiter de la démonstration hors ligne. Rechargez la page pour repartir de zéro.

> [!IMPORTANT]
> **Passage de la v1 à la v2** — Sauvegardez vos fichiers privés et notez votre calibration. Extrayez tout le nouveau dossier, copiez-y votre `secrets.yaml` et relancez l’assistant avec le même profil. Il complète les anciens fichiers simples avec un compte de consultation. Pour un YAML manuel, ajoutez les deux clés `pellet_view_username` et `pellet_view_password` du [modèle](../secrets.exemple.txt). Les anciennes routes web génériques ont disparu. [Bilan logiciel et essais matériels restant à réaliser](securite.md).

<a id="materiel"></a>

## 1. Réunir le matériel

Le capteur, les fils, la gaine, l’alimentation et les outils sont ceux du [guide principal](../README.md#materiel). Seule la carte change. Le lien ci-dessous est affilié : en passant par lui, vous soutenez le projet sans payer plus cher. Merci 🧡

*En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.*

| Quantité utile | Matériel Wi-Fi | Référence Amazon |
|---|---|---|
| 1 carte | **ESP32-C3 Super Mini** avec prise USB-C. Pour le boîtier Compact, prenez une carte sans barrettes de broches soudées. | [ESP32-C3 Super Mini, lot de 3](https://link.amazon/B00S9gG8F) |

Prévoyez aussi un ordinateur connecté à Internet avec plusieurs Go libres, un téléphone et une box Wi-Fi acceptant le **2,4 GHz**. La carte et le téléphone doivent pouvoir communiquer sur le même réseau.

**Boîtiers** — Imprimez le [plateau complet ESP32-C3 en 3MF](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier/Plateau-DK.3mf), qui contient le socle et le couvercle. [Impression et montage](../boitier/README.md). Le [boîtier du capteur](../boitier-capteur/README.md) est commun aux deux versions.

> [!CAUTION]
> GranulO est un indicateur. Il ne commande pas le poêle et ne remplace aucune sécurité. Lisez les [précautions avant la pose](../README.md#securite-poele) dans le guide principal.

## 2. Relier les cinq fils

[Mesurez d’abord la longueur des fils](../README.md#longueur-fils) et [préparez la gaine tressée](../README.md#finition-tresse) avec le guide principal.

**Débranchez l’USB.** Posez les deux cartes **côté marquages vers vous**, comme sur le schéma. Sur l’ESP32-C3, placez le connecteur USB-C en haut. Sur le TOF400C, le laser est au dos et la broche VIN en haut à gauche.

![Câblage vu côté marquages. Sur les deux cartes, les soudures sont du côté visible.](images/cablage.svg)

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

Vérifiez qu’aucune soudure ne relie deux pastilles voisines, surtout près de **3.3** et **G**. Laissez l’USB débranché jusqu’à la demande de l’assistant.

## 3. Préparer l’ordinateur

1. [Téléchargez la version stable](https://github.com/Mick7784/GranulO/releases/latest/download/GranulO.zip) et suivez le guide qu’elle contient : `docs/wifi.md`, ou `README.md` jusqu’à la v2.1.0.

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
> L’écriture remplace le programme de la carte choisie. Utilisez une carte dédiée. Si elle sert déjà à un autre projet, sauvegardez d’abord sa configuration et ses accès. Pour conserver Home Assistant, suivez [le guide dédié](home-assistant.md) dès maintenant.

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

<img src="images/wifi.png" alt="Portail GranulO avec le réseau Maison, le champ Clé Wi-Fi et le bouton Enregistrer et redémarrer" width="290">

**Délai dépassé, erreur de saisie ou nouvelle box ?** Quand la carte est déconnectée de la box, laissez-la démarrer, maintenez **BOOT** pendant **3 secondes**, puis relâchez. Reprenez l’étape 5. Le réseau de secours se ferme au retour du Wi-Fi ou à la fin des cinq minutes. Une panne de la box seule ne le rouvre pas si un réseau est déjà enregistré.

N’appuyez pas sur **RESET** pendant que vous tenez **BOOT**. Si vous avez démarré la carte en maintenant BOOT par erreur, relâchez-le puis appuyez une fois sur RESET.

<a id="test-sur-table"></a>

## 6. Vérifier la première mesure sur table

1. Ouvrez **[http://granulo.local/](http://granulo.local/)**. Si nécessaire, utilisez l’adresse indiquée dans la liste des appareils connectés à votre box, par exemple `http://192.168.1.42/`. Pour le réglage initial, ouvrez cette adresse dans une **fenêtre de navigation privée** et utilisez le compte administrateur choisi à l’étape 4.
2. Dirigez la face optique du capteur vers une grande feuille de carton à environ 30 cm. Dans **Configuration**, attendez **Opérationnel** et une distance proche de 30 cm.
3. Éloignez le carton de 20 cm. Attendez une minute. La distance doit augmenter et la jauge de **Suivi** doit baisser. Si elle reste figée, consultez le [dépannage](#depannage) avant la pose.
4. Ajoutez la page aux favoris ou [créez une icône sur votre téléphone](#mobile).

<img src="images/configuration.png" alt="Configuration affichant 28 cm, 100 % de mesures valides, le réseau et les réglages" width="300">

<a id="mobile"></a>

### Ajouter GranulO à votre téléphone

Fermez les fenêtres privées après les réglages. Sur le Wi-Fi de la maison, ouvrez [granulo.local](http://granulo.local/) avec le **compte de consultation**. Sous la jauge, **Admin** ouvre les réglages dans un nouvel onglet et demande le compte administrateur si le navigateur ne l’a pas déjà mémorisé. Sur un téléphone partagé, ouvrez plutôt `/admin/` dans une fenêtre privée, puis fermez toutes les fenêtres privées.

<img src="images/mobile.png" width="270" alt="Jauge en lecture seule avec le cadenas Admin et le bouton Créer un raccourci en HTTP">

**Sur Android, HTTP permet seulement de créer un raccourci.** Pour installer l’application web, suivez le [guide PWA avec l’assistant USB](mobile.md#pwa). L’option `--pwa` prépare un HTTPS individuel. Ouvrez ensuite `https://granulo.local/` sans alerte de certificat. Le bouton devient **Installer GranulO** dès que Chrome propose l’installation. Le bouton d’installation est absent en administration, dans la démonstration et dans l’application déjà ouverte en mode autonome.

- **[Android avec Chrome](https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid&hl=fr)** — Ouvrez le menu **⋮**, choisissez **Installer et créer un raccourci → Créer un raccourci**. Selon la version de Chrome, le menu peut s’appeler **Ajouter à l’écran d’accueil**. Nommez-le **GranulO** et confirmez.
- **[iPhone avec Safari](https://support.apple.com/fr-fr/guide/iphone/iph42ab2f3a7/ios)** — Touchez **Partager** puis **Sur l’écran d’accueil**. Activez **Ouvrir comme app web** si l’option est disponible, puis touchez **Ajouter**.

L’icône ouvre la jauge. Si le téléphone vous redemande vos identifiants, utilisez le compte de consultation. La carte doit rester alimentée et accessible sur votre Wi-Fi. Une adresse IP peut changer. En HTTPS, utilisez uniquement une adresse couverte par le certificat.

> [!IMPORTANT]
> **Gardez GranulO sur votre réseau privé.** N’ouvrez aucun port de la box vers la carte. Utilisez des mots de passe distincts pour le Web, le secours et le Wi-Fi. HTTP ne chiffre pas les échanges. Réservez le compte administrateur aux réglages. [Comprendre les droits et protéger le réseau](securite.md).

### Lire la page Suivi

Le schéma représente la trémie. La zone grise correspond à la réserve que vous définirez à l’étape 7. Le trait orange indique votre seuil bas. **À ajouter** estime le poids à verser pour refaire le plein. **Capteur** indique la distance mesurée entre le capteur et les granulés.

Les boutons **24 h** et **7 j** affichent uniquement les niveaux relevés par la carte. Le premier tracé apparaît après deux relevés valides, soit environ 16 minutes après le démarrage pour la vue 24 h et un peu plus de 2 heures pour la vue 7 j. Vous pouvez fermer la page. L’historique repart de zéro quand la carte redémarre ou que vous modifiez les distances de calibration.

## 7. Régler la jauge

Placez d’abord le capteur avec le guide principal : [position dans la trémie](../README.md#position-capteur) et [passage du câble](../README.md#passage-cable). Contrôlez la distance dans **Configuration**.

Ouvrez la jauge dans une fenêtre privée avec le **compte administrateur**. Sélectionnez **Configuration → Réglages et calibration**.

1. **Capacité utile** — Indiquez la quantité que vous ajoutez habituellement entre la réserve et le plein. Si vous ajoutez un sac de 15 kg, saisissez `15`. Ce n’est pas la capacité totale annoncée par le fabricant, car il reste des granulés au fond à la réserve. Touchez **Valider**, puis confirmez.
2. **Zéro** — À votre niveau habituel de réserve, fermez le couvercle et attendez une minute. Vérifiez que la distance est stable. Touchez **Mémoriser le zéro** puis confirmez. Inutile de vider complètement la trémie.
3. **Plein** — Remplissez normalement selon la notice du poêle. Refermez, patientez une minute et touchez **Mémoriser le plein**. Confirmez. La distance du plein doit être plus courte que celle du zéro d’au moins 1 cm. Elle peut valoir 0 cm si les granulés montent jusqu’au capteur, mais la mesure est moins précise sous 4 cm environ.
4. **Consommation** — Divisez la masse consommée par les heures de chauffe. Un sac de 15 kg utilisé en 20 heures donne **0,75 kg/h**. Remplacez la valeur d’exemple de 0,62 puis validez.
5. **Seuil bas** — Choisissez par exemple **20 %** puis validez. Le message apparaît dans la page ouverte. Le téléphone ne reçoit pas de notification automatique.
6. Attendez **au moins une minute** avant de couper l’alimentation. Revenez dans **Suivi** et vérifiez que la jauge indique environ 100 % après le plein. Après un redémarrage, contrôlez que vos deux distances sont toujours mémorisées.

**Exemple pour vérifier le calcul.** Avec le zéro à 60 cm, le plein à 10 cm et une mesure à 35 cm, le niveau est à mi-chemin. Il reste environ 7,5 kg sur 15 kg, soit 10 heures de chauffe à 0,75 kg/h. Les pentes des granulés, la forme de la trémie et la puissance du poêle font varier l’estimation.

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

<a id="mise-a-jour"></a>

## Mettre à jour GranulO

Notez vos réglages puis extrayez le [dernier ZIP](https://github.com/Mick7784/GranulO/releases/latest/download/GranulO.zip) dans un nouveau dossier. Copiez votre fichier privé `secrets.yaml` à côté de `installer.py`. Suivez le guide du nouveau dossier avec le même profil. Dans cette version, l’assistant ajoute automatiquement le compte de consultation aux anciens fichiers simples créés par GranulO. Vérifiez ensuite vos réglages sur [granulo.local](http://granulo.local/).

**Ne partagez jamais `secrets.yaml`, le dossier `.esphome`, un programme compilé ou des journaux non vérifiés.** Pour demander de l’aide, [ouvrez une demande](https://github.com/Mick7784/GranulO/issues/new?template=bug.yml) en précisant la carte, le capteur, le système et le message d’erreur anonymisé.

[Retour au guide principal](../README.md) · [Accès et sécurité](securite.md)
