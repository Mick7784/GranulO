<p align="center">
  <img src="docs/identite/GranulO-logo.png" width="840" alt="GranulO by DomotiK Studio">
</p>

# GranulO by DomotiK Studio

**Le capteur Zigbee qui mesure le niveau de granulés dans votre poêle.**

**Combien de granulés reste-t-il dans le poêle ?** Un petit capteur laser mesure la distance jusqu’aux granulés. Il envoie à Home Assistant le niveau en pourcentage, le poids restant avant la réserve et une alerte de niveau bas.

La carte rejoint votre réseau Zigbee avec Zigbee2MQTT. Son Wi-Fi reste éteint, sauf pendant une mise à jour que vous demandez.

**Pour tous les poêles à granulés** dont la trémie permet de placer le capteur au-dessus des granulés. Vous réglez vous-même la réserve, le plein et le poids utile.

| Boîtier de la carte | Boîtier du capteur |
|:---:|:---:|
| <img src="boitier/xiao-c6/couvercle.png" width="260" alt="Boîtier de la carte XIAO ESP32C6, couvercle soulevé au-dessus du socle"> | <img src="boitier-capteur/capteur.png" width="400" alt="Boîtier du capteur TOF400C, capot à fenêtre ovale et socle"> |

[**Télécharger GranulO · ZIP stable**](https://github.com/Mick7784/GranulO/releases/latest/download/GranulO.zip) · [Programme Zigbee](granulo-c6-zigbee.yaml) · [Boîtiers à imprimer](#boitiers) · [Dépannage](#depannage) · [Historique des versions](CHANGELOG.md) · [Participer](#participer) · [☕ Paye-moi un café](https://links.domotik-studio.fr/AQpitI8QI)

> [!NOTE]
> **Pas de réseau Zigbee ni de Home Assistant ?** Il existe une [version Wi-Fi](docs/wifi.md), avec une carte ESP32-C3 et une page web à consulter sur le téléphone.

## Quelle version choisir ?

| Version | Pour qui ? | Guide |
|---|---|---|
| **Zigbee**, recommandée | Vous avez Home Assistant et Zigbee2MQTT. | Les étapes ci-dessous |
| **Wi-Fi autonome**, alternative | Vous voulez consulter le niveau sur votre téléphone, sans serveur domotique. | [Guide Wi-Fi](docs/wifi.md) |
| **Wi-Fi avec Home Assistant**, alternative | Vous utilisez Home Assistant sans Zigbee, ou vous voulez aussi la page web locale et l’estimation des heures de chauffe. | [Guide Wi-Fi et Home Assistant](docs/home-assistant.md) |

Le capteur, son boîtier, la pose et le nettoyage sont communs. La carte, le sens de soudure, le programme et le couvercle changent : choisissez votre version **avant d’acheter la carte**.

<a id="materiel"></a>

## 1. Réunir le matériel

**Un petit coup de pouce au projet 🧡** Les liens ci-dessous mènent au matériel que j’ai choisi pour GranulO. Ce sont des liens affiliés : si vous achetez en passant par eux, vous me soutenez et m’aidez à financer les prochains essais, sans payer plus cher. Merci ! Vous pouvez bien sûr acheter ailleurs ou utiliser ce que vous avez déjà.

*En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises.*

| Quantité utile | Matériel | Référence Amazon |
|---|---|---|
| 1 carte | **Seeed Studio XIAO ESP32C6**, sans barrettes de broches soudées pour le boîtier. Les autres cartes ESP32-C6 ont un brochage et une antenne différents. | [XIAO ESP32C6](https://link.amazon/B01LJxbey) |
| 1 capteur | **TOF400C avec VL53L1X**. Vérifiez les repères VIN, GND, SDA, SCL, INT et SHUT. Le VL53L0X est un autre capteur. | [dixfedy TOF400C](https://link.amazon/B0inUT6E6) |
| 5 brins | **Fil souple**. Prévoyez un brin de chaque couleur. [Mesurez le trajet sur votre poêle](#longueur-fils) avant de couper les fils et la gaine. | [BOJACK 26 AWG, 5 couleurs](https://link.amazon/B098T1kk7) |
| 1 bobine | **Étain à souder** pour électronique. Prévoyez aussi un fer à souder et une pince à dénuder. | [Owootecc sans plomb, 0,6 mm, 50 g](https://link.amazon/B0dS29bK9) |
| 1 câble | **Câble USB de données** pour la programmation. Le modèle proposé a une fiche USB-C à chaque extrémité. Si le PC a seulement des prises USB-A, choisissez un câble de données USB-A vers USB-C. | [UGREEN USB-C vers USB-C, 3 m](https://link.amazon/B0bXxPAh4) |
| 1 alimentation | **Alimentation USB 5 V** pour la carte après programmation. Un chargeur compatible que vous possédez déjà peut suffire. Le module n’a pas besoin de 45 W. | [UGREEN Zapix USB-C, 45 W](https://link.amazon/B0aMF96YV) |
| 1 longueur | **Gaine tressée** pour les cinq fils. Avec les boîtiers imprimés, vérifiez le diamètre extérieur du faisceau une fois gainé, environ 4 mm côté capteur et 5 mm côté carte. | [ETOPARS en PET, 4 mm × 10 m](https://link.amazon/B01i5FYby) |
| 2 courts manchons | **Gaine thermorétractable** pour [maintenir les deux extrémités de la tresse](#finition-tresse), un côté carte et l’autre côté capteur. Choisissez un diamètre qui passe sur la tresse et se resserre sur les fils isolés. | [Gaine thermorétractable](https://link.amazon/B01CFkJVV) |

**Pour la version Wi-Fi**, remplacez seulement la carte par un [ESP32-C3 Super Mini](https://link.amazon/B00S9gG8F). [Détails dans le guide Wi-Fi](docs/wifi.md#materiel).

**Pour reprendre une soudure, en option.** Le [kit BEEYUIHF de flux et de tresse à dessouder](https://link.amazon/B07pkUK6W) aide à retirer un excès d’étain entre deux pastilles. Le flux ne remplace pas le fil de soudure.

**Déjà en service chez vous :**

- Home Assistant et un coordinateur Zigbee, avec **Zigbee2MQTT 2.8.0 ou plus récent**. Le projet a été essayé avec Zigbee2MQTT 2.14. Il n’a pas été essayé avec ZHA.
- **ESPHome 2026.11.3 ou plus récent**, par exemple avec ESPHome Device Builder.

La carte reste branchée en USB. Elle ne fonctionne pas sur pile et ne relaie pas les autres appareils Zigbee.

<a id="boitiers"></a>

### Les deux boîtiers à imprimer

La *trémie* est le réservoir de granulés. La carte reste à l’extérieur du poêle et le capteur vise les granulés. Commencez par un essai sur table avec un carton. Vous pouvez faire cet essai sans imprimer les boîtiers.

| Carte XIAO ESP32C6 | Capteur TOF400C |
|:---:|:---:|
| [**Couvercle 3MF**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier/xiao-c6/Couvercle-XIAO-C6.3mf) et [**Socle STL**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier/stl/socle.stl) | [**Socle STL**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier-capteur/socle.stl) et [**Capot STL**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier-capteur/capot.stl) |
| [Impression et montage du boîtier XIAO](boitier/xiao-c6/README.md) | [Impression et montage du capteur](boitier-capteur/README.md) |

Si un lien ouvre du texte dans votre navigateur, utilisez le [ZIP du projet](https://github.com/Mick7784/GranulO/releases/latest/download/GranulO.zip). Les pièces de la carte sont dans `boitier/xiao-c6` et `boitier/stl`, celles du capteur dans `boitier-capteur`. La version Wi-Fi utilise le même socle, avec le [couvercle ESP32-C3](boitier/README.md).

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
2. Côté **carte**, placez le premier manchon à cheval sur le bord de la tresse et sur les cinq fils isolés réunis. Faites de même côté **TOF400C**. Laissez assez de fil libre pour rejoindre chaque pastille.
3. Présentez le câble dans les deux boîtiers. Vérifiez que l’épaisseur ajoutée ne gêne pas la fermeture. Gardez les manchons à distance du joint et de la charnière du poêle.
4. Retirez le câble des boîtiers. Rétractez les deux manchons à l’air chaud en suivant les consignes du fabricant, sans flamme et sans faire fondre la tresse. Laissez refroidir, puis vérifiez que les extrémités tiennent et que les fils restent intacts.

### Souder les fils

**Débranchez l’USB avant de souder.**

![Câblage entre la XIAO ESP32C6 et le TOF400C](docs/images/cablage-xiao-c6.svg)

| Fil | XIAO ESP32C6 | TOF400C | Rôle |
|---|---|---|---|
| Rouge | **3V3** | **VIN** | Alimentation 3,3 V |
| Noir | **GND** | **GND** | Masse commune |
| Jaune | **D4** (GPIO22) | **SDA** | Données |
| Vert | **D5** (GPIO23) | **SCL** | Horloge |
| Bleu | **D3** (GPIO21) | **SHUT** ou **XSHUT** | Réinitialisation du capteur |

Laissez **5V** et **INT** libres.

> [!IMPORTANT]
> **Sur la XIAO, soudez côté composants.** Ce sens est nécessaire pour que la carte entre dans le [boîtier XIAO](boitier/xiao-c6/README.md).

1. **XIAO ESP32C6** — Insérez les fils **par le dos**, puis soudez-les **côté composants**, la face qui porte la prise USB-C et les boutons. C’est la face visible sur le schéma.
2. **TOF400C** — Insérez les fils **côté laser** et soudez **côté marquages**. Faites-les passer le long du bord pour dégager l’optique.
3. Vérifiez les repères aux deux extrémités, fil par fil. Les couleurs servent de guide : fiez-vous aux inscriptions des cartes.

Le programme utilise l’antenne intégrée. Pour une antenne externe, réglez `rf_external_antenna` sur `ALWAYS_ON` dans [granulo-c6-zigbee.yaml](granulo-c6-zigbee.yaml).

<details>
<summary>À quoi ressemble le capteur ?</summary>

![Rendu 3D d’un TOF400C, face optique et dos avec les six inscriptions](docs/images/capteur.jpg)

Exemple de module TOF400C-VL53L1X en 3D. Sur ce modèle, SHUT est juste après INT. Laissez la face optique dégagée et retirez le capuchon de transport s’il y en a un. Ne démontez pas l’optique.
</details>

Vérifiez qu’aucune soudure ne relie deux pastilles voisines, surtout près de **3V3** et **GND**.

## 3. Installer le programme

Le fichier de secrets contient vos accès Wi-Fi, car le Wi-Fi sert aux mises à jour. Il reste éteint le reste du temps.

1. Dans ESPHome Device Builder, créez un appareil et remplacez son contenu par celui de [granulo-c6-zigbee.yaml](granulo-c6-zigbee.yaml).
2. Vérifiez que vos secrets contiennent `wifi_ssid`, `wifi_password` et `api_encryption_key`. La dernière est une clé de 32 octets en base64, propre à cette carte. Vous pouvez en créer une avec :

   ```sh
   python -c "import secrets,base64;print(base64.b64encode(secrets.token_bytes(32)).decode())"
   ```

3. Pour le premier envoi, reliez la carte à l’ordinateur avec un câble USB de données. Choisissez **Installer**, puis l’installation depuis cet ordinateur. Si la carte n’est pas détectée, maintenez **B** (BOOT) en branchant le câble, puis relâchez.

L’assistant `Installer.cmd` et les programmes `.bin` des versions publiées concernent uniquement la version Wi-Fi.

## 4. Appairer avec Zigbee2MQTT

1. Dans Zigbee2MQTT, choisissez **Activer l’appairage**.
2. Branchez la carte. Elle cherche un réseau dès le démarrage et apparaît sous le modèle **GranulO-C6**.
3. Renommez-la, par exemple **GranulO Zigbee**. Faites-le avant de créer vos cartes et automatisations, car ce nom sert aux identifiants Home Assistant.

Pour oublier le réseau et recommencer, maintenez **B** pendant **10 secondes** une fois la carte démarrée.

<a id="test-sur-table"></a>

## 5. Vérifier la première mesure sur table

1. Dans Home Assistant, ouvrez l’appareil. Attendez que **Mesure valide** soit activée.
2. Dirigez la face optique du capteur vers une grande feuille de carton à environ 30 cm. **Distance pellets** doit être proche de 30 cm.
3. Éloignez le carton de 20 cm et attendez une minute. La distance doit augmenter. Si elle reste figée, consultez le [dépannage](#depannage) avant la pose.

## 6. Positionner le capteur

<a id="position-capteur"></a>

### Où placer le capteur dans la trémie ?

**Centrez la fenêtre du capteur au-dessus de l’endroit où la vis sans fin prélève les granulés.** Cette zone peut être décalée par rapport au centre du réservoir. C’est souvent là que le niveau se creuse en premier, alors qu’il reste des granulés le long des parois.

![Vue en coupe d’une trémie dont la prise de granulés est décalée. Le capteur vise verticalement la surface au-dessus de cette prise.](docs/images/position-capteur.svg)

1. **Repérez la prise de granulés.** Quand le niveau est bas, observez où se forme le creux. Aidez-vous de la notice du poêle si la prise est masquée. Laissez la grille de protection en place.
2. **Ajustez la position.** Si le fabricant autorise le montage, les deux aimants du boîtier permettent de le déplacer facilement sous le couvercle en acier. Une fois le couvercle fermé, la fenêtre doit viser les granulés à la verticale, sans paroi, renfort ou barreau dans le champ de mesure.
3. **Vérifiez la tenue et la mesure.** À froid, vérifiez que le boîtier ne glisse pas quand vous manœuvrez le couvercle. Aucun élément ne doit pouvoir tomber dans la trémie. Refermez, attendez une minute et contrôlez **Distance pellets**. Ajustez si nécessaire avant de calibrer.

<a id="passage-cable"></a>

### Où faire passer le câble du capteur ?

Seul le faisceau des cinq fils du TOF400C relie la trémie à la carte. La carte, le câble USB et l’alimentation restent à l’extérieur, dans une zone froide, sèche et protégée. Utilisez une alimentation USB indépendante du poêle.

**Mon retour d’expérience.** Sur mon [Piazzetta P220 M étanche](https://www.piazzetta.com/sites/default/files/2025-11/P220%20M%20%28SCARICO%20POSTERIORE%29-fr.pdf), le câble sort par l’angle arrière gauche de la trémie, près de la charnière. La gaine tressée passe entre le joint et le couvercle. Je n’ai constaté aucune perturbation du fonctionnement de mon poêle. Cette observation ne permet toutefois pas de confirmer que le joint reste étanche.

![Vue de dessus de mon montage. Le câble croise le joint près de la charnière gauche.](docs/images/passage-cable.svg)

**Avant de choisir le trajet sur votre poêle**, consultez sa notice. Si vous ignorez si le modèle est étanche, demandez à votre installateur de le vérifier.

| Votre poêle | Passage à privilégier |
|---|---|
| **Étanche** | Utilisez uniquement un passage autorisé par le fabricant qui préserve l’étanchéité. Gardez toute la surface d’appui du joint libre. Si le câble doit traverser cette zone comme sur mon montage, faites vérifier la solution et l’étanchéité par l’installateur avant utilisation. |
| **Non étanche** | Le couvercle peut aussi comporter un joint ou un contacteur de fermeture. Choisissez un passage autorisé à l’écart de ces éléments, des charnières mobiles, des arêtes vives et des surfaces chaudes. |

**Contrôle à froid, poêle arrêté et débranché.** Ouvrez et refermez doucement le couvercle sur toute sa course. Le câble doit garder assez de jeu pour ne pas tirer sur le capteur, sans former de boucle dans les granulés. Le couvercle doit fermer complètement, sans forcer ni pincer la gaine. Ce contrôle mécanique ne mesure pas l’étanchéité.

Si aucun passage adapté n’est prévu, restez sur le test sur table et consultez l’installateur. Ne percez pas la trémie, n’entaillez pas le joint et ne neutralisez jamais le contacteur.

## 7. Régler la jauge

Dans Home Assistant, ouvrez l’appareil.

1. **Capacite utile** — Le poids que vous ajoutez entre la réserve et le plein. Pour un sac de 15 kg, saisissez `15`. Ce n’est pas la capacité totale annoncée par le fabricant, car il reste des granulés au fond quand le poêle s’arrête.
2. **Calibrer vide** — À votre niveau habituel de réserve, couvercle fermé depuis une minute, activez l’interrupteur. Il revient seul sur arrêt.
3. **Calibrer plein** — Faites de même après un remplissage normal. Une distance de **0 cm** est acceptée si les granulés montent jusqu’au capteur.
4. **Seuil niveau bas** — Par exemple 20 %.

Vérifiez que **Distance tremie vide** et **Distance tremie pleine** ont pris les nouvelles valeurs. Vous pouvez aussi les saisir à la main. Une calibration est refusée si la mesure a plus de deux minutes ou si l’écart entre les deux repères est inférieur à 1 cm.

**Près du capteur**, sous 4 cm environ, la mesure est moins précise. Si votre couvercle le permet, gardez quelques centimètres entre le capteur et les granulés au plein.

**Exemple pour vérifier le calcul.** Avec le vide à 60 cm, le plein à 10 cm et une mesure à 35 cm, le niveau est à mi-chemin, soit 50 %. Il reste environ 7,5 kg sur 15 kg. Les pentes des granulés et la forme de la trémie font varier l’estimation.

[Toutes les mesures et commandes dans Home Assistant](docs/zigbee.md) · [Surveiller la température du boîtier](docs/zigbee.md#temperature)

### Retirer le capteur pour le nettoyage

Les aimants permettent de décrocher le boîtier sans outil et sans ouvrir le capot. Avant le premier nettoyage, prenez une photo de sa position par rapport au bord du couvercle pour retrouver la même visée.

1. Arrêtez le poêle selon sa notice. Attendez son refroidissement complet, puis débranchez le poêle et l’alimentation USB du module.
2. Saisissez le boîtier et décollez-le doucement de la tôle, sans tirer sur le câble. Posez-le à l’écart de la trémie pendant le nettoyage. Dépoussiérez délicatement la fenêtre du capteur.
3. Replacez le boîtier au même endroit et dans le même sens. Vérifiez la fixation, le passage du câble et la fermeture du couvercle. Après remise sous tension du module, contrôlez la distance. Si vous avez changé de position ou d’angle, refaites la calibration.

<a id="depannage"></a>

## Dépannage

| Ce que vous observez | Ce que vous pouvez faire |
|---|---|
| La carte n’apparaît pas | Rapprochez-la du coordinateur ou d’un routeur Zigbee. Vérifiez que l’appairage est ouvert, puis maintenez **B** 10 secondes. |
| **Mesure valide** est sur arrêt | Vérifiez les cinq fils, la référence VL53L1X et la fenêtre du capteur. |
| **Blocages capteur** augmente | Après 30 secondes sans réponse, la carte relance le capteur seule. Après 5 minutes, elle redémarre. Utilisez le code ci-dessous pour chercher l’origine. |
| Le niveau reste à 100 % après un début de chauffe | Les granulés dépassent le repère du plein. Refaites **Calibrer plein** juste après un remplissage. |
| La distance est refusée à la calibration | Attendez une mesure récente. Gardez au moins 1 cm d’écart entre le vide et le plein. |

La mesure **Cause dernier blocage** donne un code. [Signification des codes](docs/zigbee.md#codes) · [Dépannage de la version Wi-Fi](docs/wifi.md#depannage)

## Mettre à jour GranulO

Notez vos réglages, puis suivez la [mise à jour sans fil](docs/zigbee.md#mise-a-jour). Pour l’autre version, suivez la [mise à jour Wi-Fi](docs/wifi.md#mise-a-jour).

**Ne partagez jamais `secrets.yaml`, le dossier `.esphome`, un programme compilé ou des journaux non vérifiés.** Pour demander de l’aide, [ouvrez une demande](https://github.com/Mick7784/GranulO/issues/new?template=bug.yml) en précisant la carte, le capteur, la version de Zigbee2MQTT et le message d’erreur anonymisé.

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

- **Zigbee** · [Mesures, mise à jour et codes](docs/zigbee.md) · [Boîtier XIAO ESP32C6](boitier/xiao-c6/README.md)
- **Wi-Fi** · [Installation autonome](docs/wifi.md) · [Avec Home Assistant](docs/home-assistant.md) · [Application mobile](docs/mobile.md) · [Programmes précompilés](docs/publication.md) · [Boîtier ESP32-C3](boitier/README.md) · [Accès et sécurité](docs/securite.md)
- **Commun** · [Boîtier TOF400C](boitier-capteur/README.md) · [Modifier et tester le code](docs/technique.md) · [Documentation ESPHome](https://esphome.io/install/) · [Capteur VL53L1X](https://esphome.io/components/sensor/vl53l1x/)

## ☕ Paye-moi un café

Si GranulO vous aide à savoir quand remettre des granulés, vous pouvez [**me payer un café**](https://links.domotik-studio.fr/AQpitI8QI). Votre soutien m’aide à acheter les composants pour les essais, et à imprimer les prototypes. C’est entièrement facultatif. Le guide et les fichiers restent accessibles gratuitement.

## Réutilisation

**Usage non commercial uniquement.** Vous pouvez construire votre exemplaire, modifier le projet et partager gratuitement vos adaptations en conservant la mention « DomotiK – GranulO » et la [licence](LICENSE). La vente et la revente, notamment de kits, de boîtiers et de modules assemblés, ne sont pas autorisées.

[Logo, symbole et charte graphique de GranulO](docs/identite/README.md) · [Licence non commerciale](LICENSE)
