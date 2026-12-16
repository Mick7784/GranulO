<p align="center">
  <img src="docs/identite/GranulO-logo.png" width="840" alt="GranulO by DomotiK Studio">
</p>

<h3 align="center">Fini la mauvaise surprise du poêle éteint parce que la trémie est vide.</h3>

<p align="center">
  GranulO garde un œil sur vos granulés et prévient Home Assistant avant la panne sèche.<br>
  Un petit projet à souder, à imprimer et à poser soi-même.
</p>

<p align="center">
  <a href="#materiel"><b>🛒 Matériel</b></a> ·
  <a href="#boitiers"><b>🖨️ Pièces 3D</b></a> ·
  <a href="#souder"><b>🔥 Câblage</b></a> ·
  <a href="#installer"><b>💾 Programme</b></a> ·
  <a href="#depannage"><b>🛟 Dépannage</b></a> ·
  <a href="https://github.com/Mick7784/GranulO/releases/latest/download/GranulO.zip"><b>📦 Tout télécharger</b></a>
</p>

![Le laser mesure la distance aux granulés, la carte envoie le niveau en Zigbee et Home Assistant affiche le niveau et le poids restant.](docs/images/principe.svg)

## 👋 En deux mots

Un capteur laser, caché sous le couvercle de la trémie, mesure la distance jusqu’aux granulés. Plus elle est grande, moins il en reste. Simple.

| 📏 Le niveau | ⚖️ Le poids | 🔔 L’alerte |
|:---:|:---:|:---:|
| De 100 % après le plein à 0 % à votre réserve | Les kilos qu’il vous reste avant la réserve | Un signal « niveau bas », au seuil de votre choix |

À vous d’inventer la suite dans Home Assistant : une notification, une lampe qui passe à l’orange, un message dans la cuisine…

**Et avec mon poêle ?** GranulO n’est lié à aucune marque. Il faut seulement pouvoir placer le capteur au-dessus des granulés.

## 🧭 Zigbee ou Wi-Fi ?

| | 🟢 **Zigbee**, la version recommandée | 🟠 **Wi-Fi**, l’alternative |
|---|---|---|
| **C’est pour vous si…** | vous avez Home Assistant et Zigbee2MQTT | vous n’avez pas de réseau Zigbee |
| **Où voir le niveau ?** | Dans Home Assistant | Sur une page web, depuis le téléphone |
| **La carte** | XIAO ESP32C6 | ESP32-C3 Super Mini |
| **Le guide** | **Cette page. Continuez !** 👇 | [Version Wi-Fi](docs/wifi.md), [avec ou sans Home Assistant](docs/home-assistant.md) |

👉 Choisissez **avant d’acheter la carte** : chaque version a la sienne. Le capteur et son boîtier sont les mêmes.

## 🗺️ Le parcours

**5 fils, 10 soudures, 4 pièces à imprimer et 6 aimants.** Voilà tout GranulO.

1. 🛒 [Réunir le matériel](#materiel)
2. 🖨️ [Imprimer les boîtiers](#boitiers)
3. 🔥 [Souder les cinq fils](#souder)
4. 💾 [Installer le programme](#installer)
5. 📡 [Appairer et tester sur la table](#test-sur-table)
6. 🧲 [Poser le capteur](#position-capteur)
7. 🎯 [Régler la jauge](#regler)

---

<a id="materiel"></a>

## 🛒 1. Réunir le matériel

**Un petit coup de pouce au projet 🧡** Les liens ci-dessous mènent au matériel que j’ai choisi pour GranulO. Ce sont des liens affiliés : si vous achetez en passant par eux, vous me soutenez et m’aidez à financer les prochains essais, sans payer plus cher. Merci ! Vous pouvez bien sûr acheter ailleurs ou utiliser ce que vous avez déjà.

*En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.*

| | Il vous faut | À vérifier |
|:---:|---|---|
| 🧠 | **1 carte** [Seeed Studio XIAO ESP32C6](https://link.amazon/B01LJxbey) | Sans barrettes de broches soudées. Les autres cartes ESP32-C6 n’ont pas le même brochage. |
| 👁️ | **1 capteur** [TOF400C avec VL53L1X](https://link.amazon/B01oUf8Sp) | Bien **VL53L1X**. Le VL53L0X est un autre capteur. |
| 🧵 | **5 fils souples** [26 AWG, 5 couleurs](https://link.amazon/B098T1kk7) | [Mesurez le trajet](#longueur-fils) avant de couper. |
| 🐍 | **1 gaine tressée** [PET de 4 mm](https://link.amazon/B01i5FYby) | Une fois les fils dedans, environ 4 mm côté capteur et 5 mm côté carte. |
| 🤏 | **2 manchons** de [gaine thermorétractable](https://link.amazon/B01CFkJVV) | Ils passent sur la tresse et se resserrent sur les fils. |
| 🧲 | **6 aimants** [ronds de 6 mm](https://link.amazon/B0iTjkedX) | **2,6 mm** d’épaisseur réelle. La fiche annonce 3 mm. |
| 🔌 | **1 alimentation USB** [5 V](https://link.amazon/B0aMF96YV) | Un vieux chargeur de téléphone peut suffire. |
| 🔗 | **1 câble USB** [de données](https://link.amazon/B0bXxPAh4) | Celui-ci est en USB-C des deux côtés. Attention, certains câbles ne font que charger. |
| 🔥 | **De l’étain** [pour l’électronique](https://link.amazon/B0dS29bK9) | Avec un fer à souder et une pince à dénuder. |

**Un pâté entre deux pastilles ?** Ça arrive à tout le monde. Ce [kit de flux et de tresse à dessouder](https://link.amazon/B07pkUK6W) aide à rattraper le coup. Il est facultatif.

**Déjà en service à la maison :** Home Assistant, un coordinateur Zigbee, **Zigbee2MQTT 2.8.0** ou plus récent et **ESPHome 2026.11.3** ou plus récent. Le projet a été essayé avec Zigbee2MQTT 2.14, pas avec ZHA.

<a id="boitiers"></a>

## 🖨️ 2. Imprimer les boîtiers

![Les deux boîtiers s’ouvrent : la carte et le capteur apparaissent entre leur socle et leur couvercle.](docs/images/3d/boitiers.webp)

**À gauche, la carte. À droite, le capteur.** Quatre petites pièces, sans support, qui se clipsent sans vis.

| Couvercle de la carte | Socle de la carte | Capot du capteur | Socle du capteur |
|:---:|:---:|:---:|:---:|
| [<img src="docs/images/3d/couvercle-carte.webp" width="210" alt="Couvercle de la carte, avec le logo DK et les boutons B et R">](boitier/xiao-c6/stl/couvercle_xiao_c6.stl) | [<img src="docs/images/3d/socle-carte.webp" width="210" alt="Socle de la carte, avec quatre logements d’aimants">](boitier/stl/socle.stl) | [<img src="docs/images/3d/capot-capteur.webp" width="210" alt="Capot du capteur, avec sa fenêtre ovale">](boitier-capteur/capot.stl) | [<img src="docs/images/3d/socle-capteur.webp" width="210" alt="Socle du capteur, avec deux logements d’aimants">](boitier-capteur/socle.stl) |
| [**3MF**, deux couleurs](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier/xiao-c6/Couvercle-XIAO-C6.3mf) | [**STL**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier/stl/socle.stl) | [**STL**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier-capteur/capot.stl) | [**STL**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier-capteur/socle.stl) |

👆 **Cliquez sur une pièce pour la faire tourner en 3D**, directement dans GitHub.

- **Matière** — Du **PETG** de préférence. Le PLA ramollit vers 55 à 60 °C.
- **Couleurs** — Celles que vous voulez ! Le vert et l’orange servent ici à distinguer les pièces.
- **Téléchargement capricieux ?** Si un lien affiche du texte, prenez le [ZIP du projet](https://github.com/Mick7784/GranulO/releases/latest/download/GranulO.zip).

**Réglages et montage, pas à pas :** [boîtier de la carte](boitier/xiao-c6/README.md) · [boîtier du capteur](boitier-capteur/README.md)

Pas d’imprimante sous la main ? Vous pouvez déjà souder et tout essayer sur la table.

<a id="souder"></a>

## 🔥 3. Souder les cinq fils

> [!IMPORTANT]
> **Débranchez l’USB.** Sur la carte XIAO, les soudures se font **côté composants**, sinon elle n’entre pas dans son boîtier.

![Câblage entre la XIAO ESP32C6 et le TOF400C, une couleur par fil](docs/images/cablage-xiao-c6.svg)

| Fil | Sur la carte XIAO | Sur le capteur | Son rôle |
|---|---|---|---|
| 🔴 Rouge | **3V3** | **VIN** | Alimentation |
| ⚫ Noir | **GND** | **GND** | Masse |
| 🟡 Jaune | **D4** | **SDA** | Données |
| 🟢 Vert | **D5** | **SCL** | Horloge |
| 🔵 Bleu | **D3** | **SHUT** ou **XSHUT** | Relance du capteur |

1. **Préparez le câble** : [coupez les fils à la bonne longueur](#longueur-fils), puis [habillez-les de leur gaine](#finition-tresse).
2. **Côté carte** — Insérez les fils par le dos et soudez côté composants, la face avec la prise USB-C et les boutons.
3. **Côté capteur** — Insérez les fils côté laser et soudez côté marquages. Faites-les longer le bord pour dégager l’optique.
4. **Laissez 5V et INT libres.**
5. **Relisez tout**, fil par fil. Aucune soudure ne doit toucher sa voisine, surtout entre **3V3** et **GND**. En cas de doute, fiez-vous aux inscriptions des cartes.

<a id="longueur-fils"></a>

<details>
<summary><b>📐 Quelle longueur de fil couper ?</b></summary>

<br>

Tout dépend de votre poêle. Regardez d’abord [où placer le capteur](#position-capteur) et [par où sortir le câble](#passage-cable).

1. Poêle arrêté, froid et débranché, suivez le trajet complet avec une ficelle, d’un boîtier à l’autre.
2. Ouvrez et refermez doucement le couvercle. Gardez la longueur où la ficelle est la plus tendue.
3. Ajoutez un peu de jeu pour les soudures et pour décrocher le capteur au nettoyage. Aucune boucle ne doit pendre dans les granulés.
4. Coupez les cinq fils sur ce modèle, et la gaine un peu plus courte.

**Exemple :** 40 cm de trajet et 5 cm de marge, soit cinq fils de **45 cm**.

</details>

<a id="finition-tresse"></a>

<details>
<summary><b>🐍 Comment poser la gaine tressée ?</b></summary>

<br>

À faire sur la table, **avant de souder**. Les manchons empêchent la tresse de s’effilocher.

1. Glissez les cinq fils dans la tresse, puis enfilez un manchon thermorétractable à chaque bout.
2. Placez chaque manchon à cheval sur le bord de la tresse et sur les fils. Laissez assez de fil libre pour atteindre les pastilles.
3. Présentez le câble dans les deux boîtiers : ils doivent fermer sans forcer.
4. Ressortez le câble et rétractez les manchons à l’air chaud, sans flamme. Laissez refroidir et vérifiez que les fils sont intacts.

Gardez les manchons loin du joint et de la charnière du poêle.

</details>

<details>
<summary><b>🔍 À quoi ressemble le capteur de près ?</b></summary>

<br>

![Rendu 3D d’un TOF400C, face optique et dos avec les six inscriptions](docs/images/capteur.jpg)

Retirez le capuchon de transport s’il y en a un, puis gardez la face optique propre et dégagée. Ne démontez pas l’optique.

</details>

<a id="installer"></a>

## 💾 4. Installer le programme

1. Dans **ESPHome Device Builder**, créez un appareil et remplacez son contenu par celui de [**granulo-c6-zigbee.yaml**](granulo-c6-zigbee.yaml).
2. Dans vos secrets, vérifiez la présence de `wifi_ssid`, `wifi_password` et `api_encryption_key`.
3. Reliez la carte à l’ordinateur en USB, choisissez **Installer**, puis l’installation depuis cet ordinateur.

**Du Wi-Fi dans une version Zigbee ?** Oui, mais seulement pour les mises à jour sans fil. Il reste éteint le reste du temps.

<details>
<summary><b>🔑 Créer la clé api_encryption_key</b></summary>

<br>

C’est une clé de 32 octets en base64, propre à cette carte. Si Python est installé, cette commande en crée une :

```sh
python -c "import secrets,base64;print(base64.b64encode(secrets.token_bytes(32)).decode())"
```

</details>

<details>
<summary><b>🙈 L’ordinateur ne voit pas la carte</b></summary>

<br>

Maintenez **B** (BOOT) en branchant le câble, puis relâchez. Si rien ne change, essayez un autre câble : il doit transmettre les données.

</details>

<details>
<summary><b>📶 Utiliser une antenne externe</b></summary>

<br>

Le programme utilise l’antenne intégrée. Pour une antenne externe, réglez `rf_external_antenna` sur `ALWAYS_ON` dans le programme.

</details>

<a id="test-sur-table"></a>

## 📡 5. Appairer et tester sur la table

**D’abord, les présentations :**

1. Dans Zigbee2MQTT, choisissez **Activer l’appairage**, puis branchez la carte. Elle apparaît sous le modèle **GranulO-C6**.
2. Renommez-la tout de suite, par exemple **GranulO Zigbee**. Ce nom sert ensuite aux identifiants dans Home Assistant.

**Ensuite, le test du carton :**

1. Dans Home Assistant, ouvrez l’appareil et attendez que **Mesure valide** soit activée.
2. Pointez le capteur vers un grand carton, à environ **30 cm**. **Distance pellets** doit afficher à peu près la même chose.
3. Reculez le carton de 20 cm et patientez une minute. La distance augmente ? **Bravo, votre capteur fonctionne !** 🎉

Si la valeur ne bouge pas, passez par le [dépannage](#depannage) avant la pose.

<a id="position-capteur"></a>

## 🧲 6. Poser le capteur

<a id="securite-poele"></a>

> [!CAUTION]
> **Le poêle d’abord, GranulO ensuite.** Travaillez poêle arrêté selon sa notice, froid et débranché. Vérifiez que le fabricant autorise le montage. Ne percez rien, ne modifiez aucun circuit et ne gênez ni le couvercle, ni sa fermeture, ni l’arrivée des granulés. GranulO est un indicateur : il ne commande pas le poêle et ne remplace aucune sécurité. En cas de doute, demandez à votre installateur.

### Où viser ?

**Juste au-dessus de l’endroit où la vis sans fin prend les granulés.** C’est là que le niveau se creuse en premier, et ce n’est pas toujours au milieu.

![Coupe d’une trémie. Le capteur vise à la verticale le creux qui se forme au-dessus de la prise de granulés.](docs/images/position-capteur.svg)

1. Quand le niveau est bas, repérez le creux. Laissez la grille de protection en place.
2. Collez le boîtier sous le couvercle en acier grâce à ses aimants. Couvercle fermé, la fenêtre regarde droit vers le bas, sans paroi ni barreau devant elle.
3. Manœuvrez le couvercle : le boîtier ne doit ni glisser, ni pouvoir tomber dans la trémie.

<a id="passage-cable"></a>

### Par où passe le câble ?

Seul le câble du capteur entre dans la trémie. La carte et son alimentation restent dehors, dans un endroit froid et sec. Branchez-les sur une prise indépendante du poêle.

| Votre poêle est… | Le bon passage |
|---|---|
| **Étanche** | Uniquement un passage autorisé par le fabricant, qui laisse libre toute la surface du joint. Si le câble doit croiser le joint, faites valider la solution par l’installateur **avant** d’utiliser le poêle. |
| **Non étanche** | À l’écart du joint, du contacteur de fermeture, des charnières, des arêtes vives et des surfaces chaudes. |

Vous ne savez pas si votre poêle est étanche ? Consultez sa notice ou posez la question à votre installateur.

**Le test de la fermeture** — Ouvrez et refermez doucement le couvercle. Il doit fermer complètement, sans forcer ni pincer la gaine. Le câble ne doit ni tirer sur le capteur, ni pendre dans les granulés. Ce test ne prouve pas l’étanchéité.

**Pas de passage adapté ?** Restez au test sur table et consultez l’installateur. Ne percez pas la trémie, n’entaillez pas le joint et ne neutralisez jamais le contacteur.

<details>
<summary><b>🏠 Comment j’ai fait chez moi</b></summary>

<br>

Sur mon [Piazzetta P220 M étanche](https://www.piazzetta.com/sites/default/files/2025-11/P220%20M%20%28SCARICO%20POSTERIORE%29-fr.pdf), le câble sort par l’angle arrière gauche, près de la charnière. La gaine passe entre le joint et le couvercle.

![Vue de dessus de mon montage. Le câble croise le joint près de la charnière gauche.](docs/images/passage-cable.svg)

Je n’ai constaté aucune perturbation du poêle. Cela ne prouve pas que le joint reste étanche : c’est un retour d’expérience, pas une consigne.

</details>

<a id="regler"></a>

## 🎯 7. Régler la jauge

GranulO doit apprendre deux choses : à quoi ressemble votre trémie à la réserve, et à quoi elle ressemble pleine. Tout se passe sur l’appareil dans Home Assistant.

1. **Capacite utile** — Le poids que vous versez entre la réserve et le plein. Un sac de 15 kg ? Saisissez `15`. Ce n’est pas la capacité totale du poêle, car il reste toujours des granulés au fond.
2. **Calibrer vide** — À votre niveau habituel de réserve, fermez le couvercle, attendez une minute, puis activez l’interrupteur. Il revient tout seul sur arrêt.
3. **Calibrer plein** — Même chose juste après un remplissage normal.
4. **Seuil niveau bas** — À partir de quand voulez-vous être prévenu ? `20` % est un bon début.

Vérifiez enfin que **Distance tremie vide** et **Distance tremie pleine** ont pris leurs nouvelles valeurs.

**C’est prêt !** 🔥 Un petit calcul pour vérifier : avec le vide à 60 cm et le plein à 10 cm, une mesure de 35 cm donne 50 %, soit environ 7,5 kg sur 15.

<details>
<summary><b>💡 Bon à savoir sur la précision</b></summary>

<br>

- Le poids est une estimation. La forme de la trémie et la pente des granulés la font varier.
- Les granulés montent jusqu’au capteur ? Un plein à **0 cm** est accepté. La mesure est toutefois moins précise sous 4 cm environ.
- Une calibration est refusée si la dernière mesure a plus de deux minutes, ou s’il y a moins de 1 cm entre le vide et le plein.
- Vous pouvez aussi saisir les deux distances à la main.

</details>

### 📊 La cerise sur le granulé : la carte Home Assistant

Niveau, kilos restants, poids à verser, courbe et réglages : tout tient dans une seule carte, à ajouter à votre tableau de bord.

[![La carte GranulO avec un niveau correct, un niveau bas et ses réglages ouverts](docs/images/carte-ha.webp)](docs/carte-home-assistant.md)

👉 [**Installer la carte**](docs/carte-home-assistant.md)

**Envie d’aller plus loin ?** [Toutes les mesures et commandes](docs/zigbee.md) · [Surveiller la température du boîtier](docs/zigbee.md#temperature)

### 🧹 Le jour du ménage

Prenez une photo de la position du capteur. Poêle arrêté, froid et débranché, coupez aussi l’alimentation de GranulO. Décrochez le boîtier sans tirer sur le câble et dépoussiérez doucement sa fenêtre. Remettez-le au même endroit, puis contrôlez la distance. S’il a changé de place, refaites la calibration.

---

<a id="depannage"></a>

## 🛟 Dépannage

| Ce qui se passe | À essayer |
|---|---|
| **La carte n’apparaît pas dans Zigbee2MQTT** | Rapprochez-la du coordinateur ou d’un routeur Zigbee. Vérifiez que l’appairage est ouvert, puis maintenez **B** pendant 10 secondes. |
| **Mesure valide** reste sur arrêt | Vérifiez les cinq fils, la référence VL53L1X et la fenêtre du capteur. |
| **Blocages capteur** augmente | GranulO relance le capteur tout seul après 30 secondes, et la carte après 5 minutes. Si cela se répète, **Cause dernier blocage** vous donne une [piste](docs/zigbee.md#codes). |
| **Le niveau reste à 100 %** en début de chauffe | Les granulés dépassent le repère du plein. Refaites **Calibrer plein** juste après un remplissage. |
| **La calibration est refusée** | Attendez une mesure récente et gardez au moins 1 cm entre le vide et le plein. |

Vous avez la version Wi-Fi ? Son [dépannage est ici](docs/wifi.md#depannage).

**Toujours bloqué ?** [Racontez-moi ce qui se passe](https://github.com/Mick7784/GranulO/issues/new?template=bug.yml), avec votre carte, votre version de Zigbee2MQTT et le message d’erreur.

> [!WARNING]
> Ne partagez jamais `secrets.yaml`, le dossier `.esphome`, un programme compilé ou un journal non relu. Ils peuvent contenir vos mots de passe.

## 🔄 Mettre à jour

Notez vos réglages, puis suivez la [mise à jour sans fil](docs/zigbee.md#mise-a-jour). Pour la version Wi-Fi, [c’est par là](docs/wifi.md#mise-a-jour). Les nouveautés sont dans l’[historique des versions](CHANGELOG.md).

<a id="participer"></a>

## 🤝 Participer

Pas besoin de savoir programmer pour aider :

- 🐛 [Signaler un problème](https://github.com/Mick7784/GranulO/issues/new?template=bug.yml)
- 💡 [Proposer une idée](https://github.com/Mick7784/GranulO/issues/new?template=suggestion.yml)
- 🛠️ [Améliorer le guide ou le code](CONTRIBUTING.md)

GranulO est conçu et maintenu par [DomotiK Studio (@Mick7784)](https://github.com/Mick7784). Merci à [toutes les personnes qui contribuent](https://github.com/Mick7784/GranulO/graphs/contributors), testent et signalent les pièges !

## ☕ Paye-moi un café

GranulO vous a évité une soirée au froid ? Vous pouvez [**me payer un café**](https://links.domotik-studio.fr/AQpitI8QI). Il se transforme en composants et en prototypes. C’est facultatif : le guide et les fichiers restent gratuits.

## 📚 Toute la documentation

| Version Zigbee | Version Wi-Fi | Pour les curieux |
|---|---|---|
| [Mesures, mise à jour et codes](docs/zigbee.md) | [Installation](docs/wifi.md) | [Modifier et tester le code](docs/technique.md) |
| [Boîtier de la carte XIAO](boitier/xiao-c6/README.md) | [Avec Home Assistant](docs/home-assistant.md) | [Historique des versions](CHANGELOG.md) |
| [Boîtier du capteur](boitier-capteur/README.md) | [Sur le téléphone](docs/mobile.md) | [Logo et charte graphique](docs/identite/README.md) |
| [Programme ESPHome](granulo-c6-zigbee.yaml) | [Programmes précompilés](docs/publication.md) | [Documentation ESPHome](https://esphome.io/install/) |
| [Carte Home Assistant](docs/carte-home-assistant.md) | [Boîtier ESP32-C3](boitier/README.md) · [Sécurité](docs/securite.md) | [Capteur VL53L1X](https://esphome.io/components/sensor/vl53l1x/) |

## ⚖️ Licence

**Usage non commercial uniquement.** Fabriquez votre GranulO, modifiez-le et partagez gratuitement vos adaptations, en gardant la mention « DomotiK – GranulO » et la [licence](LICENSE). La vente et la revente ne sont pas autorisées, y compris sous forme de kit, de boîtier ou de module assemblé.
