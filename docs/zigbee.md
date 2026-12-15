# GranulO en Zigbee · XIAO ESP32C6

[Guide principal](../README.md) · [Boîtier XIAO](../boitier/xiao-c6/README.md) · [Historique des versions](../CHANGELOG.md)

**Le même capteur, sans Wi-Fi au quotidien.** La carte rejoint votre réseau Zigbee et envoie le niveau à Home Assistant. Elle n’a pas de page web : la jauge, l’historique et les alertes se font dans Home Assistant.

> [!NOTE]
> Cette version a été essayée avec **Zigbee2MQTT 2.14** et Home Assistant. Elle n’a pas été essayée avec ZHA. Elle demande **Zigbee2MQTT 2.8.0 ou plus récent**.

## 1. Matériel

Le capteur, les fils, la gaine, l’alimentation et les outils sont ceux du [guide principal](../README.md#materiel). Seule la carte change.

| Quantité | Matériel | À vérifier |
|---|---|---|
| 1 carte | [Seeed Studio XIAO ESP32C6](https://link.amazon/B01LJxbey) (lien affilié) | Prenez une carte **sans barrettes de broches soudées** pour le boîtier. Les autres cartes ESP32-C6 ont un brochage et une antenne différents. |
| 1 capteur | TOF400C avec **VL53L1X** | Le même que pour la version Wi-Fi. |
| 1 réseau | Coordinateur Zigbee et Zigbee2MQTT | Déjà en service dans votre maison. |
| 1 alimentation | Chargeur USB 5 V, toujours branché | La carte ne fonctionne pas sur pile. Elle ne relaie pas les autres appareils Zigbee. |

## 2. Câblage

**Débranchez l’USB avant de souder.**

![Câblage entre la XIAO ESP32C6 et le TOF400C](images/cablage-xiao-c6.svg)

| Fil | XIAO ESP32C6 | TOF400C | Rôle |
|---|---|---|---|
| Rouge | **3V3** | **VIN** | Alimentation 3,3 V |
| Noir | **GND** | **GND** | Masse commune |
| Jaune | **D4** (GPIO22) | **SDA** | Données |
| Vert | **D5** (GPIO23) | **SCL** | Horloge |
| Bleu | **D3** (GPIO21) | **SHUT** ou **XSHUT** | Réinitialisation du capteur |

Laissez **5V** et **INT** libres.

> [!IMPORTANT]
> **Sur la XIAO, soudez côté composants.** C’est l’inverse de l’ESP32-C3 Super Mini. Ce sens est nécessaire pour que la carte entre dans le [boîtier XIAO](../boitier/xiao-c6/README.md).

1. **XIAO ESP32C6** — Insérez les fils **par le dos**, puis soudez-les **côté composants**, la face qui porte la prise USB-C et les boutons. C’est la face visible sur le schéma.
2. **TOF400C** — Rien ne change : insérez les fils **côté laser** et soudez **côté marquages**.

Le programme utilise l’antenne intégrée. Pour une antenne externe, réglez `rf_external_antenna` sur `ALWAYS_ON` dans [granulo-c6-zigbee.yaml](../granulo-c6-zigbee.yaml).

## 3. Installer le programme

Le Wi-Fi de la carte reste éteint. Il sert seulement aux mises à jour, d’où la présence de vos accès Wi-Fi dans le fichier de secrets. Il faut **ESPHome 2026.11.3 ou plus récent**.

1. Dans ESPHome Device Builder, créez un appareil et remplacez son contenu par celui de [granulo-c6-zigbee.yaml](../granulo-c6-zigbee.yaml).
2. Vérifiez que vos secrets contiennent `wifi_ssid`, `wifi_password` et `api_encryption_key`. La dernière est une clé de 32 octets en base64, propre à cette carte. Vous pouvez en créer une avec :

   ```sh
   python -c "import secrets,base64;print(base64.b64encode(secrets.token_bytes(32)).decode())"
   ```

3. Pour le premier envoi, reliez la carte à l’ordinateur avec un câble USB de données. Choisissez **Installer**, puis l’installation depuis cet ordinateur. Si la carte n’est pas détectée, maintenez **B** (BOOT) en branchant le câble, puis relâchez.

L’assistant `Installer.cmd` et les firmwares précompilés concernent uniquement les versions Wi-Fi.

## 4. Appairer avec Zigbee2MQTT

1. Dans Zigbee2MQTT, choisissez **Activer l’appairage**.
2. Branchez la carte. Elle cherche un réseau dès le démarrage et apparaît sous le modèle **GranulO-C6**.
3. Renommez-la, par exemple **GranulO Zigbee**. Faites-le avant de créer vos cartes et automatisations, car ce nom sert aux identifiants Home Assistant.

Pour oublier le réseau et recommencer, maintenez **B** pendant **10 secondes** une fois la carte démarrée.

## 5. Régler la jauge

Placez d’abord le capteur comme l’explique le [guide principal](../README.md#position-capteur), après un [essai au carton](../README.md#test-sur-table) en suivant **Distance pellets**. Dans Home Assistant, ouvrez ensuite l’appareil.

1. **Capacite utile** — Le poids que vous ajoutez entre la réserve et le plein. Un sac de 15 kg : `15`. Ce n’est pas la capacité totale annoncée par le fabricant, car il reste des granulés au fond quand le poêle s’arrête.
2. **Calibrer vide** — À votre niveau habituel de réserve, couvercle fermé depuis une minute, activez l’interrupteur. Il revient seul sur arrêt.
3. **Calibrer plein** — Faites de même après un remplissage normal. Une distance de **0 cm** est acceptée si les granulés montent jusqu’au capteur.
4. **Seuil niveau bas** — Par exemple 20 %.

Vérifiez que **Distance tremie vide** et **Distance tremie pleine** ont pris les nouvelles valeurs. Vous pouvez aussi les saisir à la main. Une calibration est refusée si la mesure a plus de deux minutes ou si l’écart entre les deux repères est inférieur à 1 cm.

**Près du capteur**, sous 4 cm environ, la mesure est moins précise. Si votre couvercle le permet, gardez quelques centimètres entre le capteur et les granulés au plein.

## Ce qui apparaît dans Home Assistant

Zigbee ne transmet ni accents, ni boutons, ni textes. Les commandes sont donc des interrupteurs qui reviennent seuls sur arrêt. Les identifiants suivent le modèle `sensor.granulo_zigbee_analog_input_1`, où le numéro est celui du tableau.

| N° | Mesure | Réglage | Commande | État |
|---|---|---|---|---|
| 1 | Distance pellets | Distance tremie vide | Calibrer vide | Mesure valide |
| 2 | Niveau pellets | Distance tremie pleine | Calibrer plein | Pellets niveau bas |
| 3 | Pellets restants | Capacite utile | Redemarrer capteur et carte | Boitier trop chaud |
| 4 | Mesures valides | Seuil niveau bas | Memoriser temperature de reference | |
| 5 | Temperature ESP | Temperature ESP de reference | Mode mise a jour WiFi | |
| 6 | Echauffement boitier | Echauffement max boitier | | |
| 7 | Uptime | | | |
| 8 | Blocages capteur | | | |
| 9 | Cause dernier blocage | | | |

Pour l’alerte de chaleur, activez **Memoriser temperature de reference** quand le poêle est froid depuis plusieurs heures. Elle aide à surveiller le boîtier. Elle ne remplace aucune sécurité du poêle.

## Mettre à jour

1. Activez **Mode mise a jour WiFi**, ou maintenez **B** entre 3 et 8 secondes puis relâchez.
2. Dans les 15 minutes, lancez l’installation sans fil depuis ESPHome. Le Wi-Fi s’éteint ensuite tout seul.
3. Si des entités ont été ajoutées, ouvrez la carte dans Zigbee2MQTT et lancez **Interview**, puis redémarrez Zigbee2MQTT. Si elles manquent encore, retirez la carte et appairez-la de nouveau **sous le même nom**.
4. Contrôlez les deux distances et la capacité utile.

**Une limite minimale ou maximale semble ancienne ?** Zigbee2MQTT garde ces valeurs en mémoire. Dans un client MQTT, publiez ce message sur `zigbee2mqtt/NOM DE LA CARTE/2/set`, où `2` est le numéro du réglage. Relancez ensuite **Interview** et redémarrez Zigbee2MQTT.

```json
{"read": {"cluster": "genAnalogOutput", "attributes": ["minPresentValue", "maxPresentValue"]}}
```

## Dépannage

| Ce que vous observez | Ce que vous pouvez faire |
|---|---|
| La carte n’apparaît pas | Rapprochez-la du coordinateur ou d’un routeur Zigbee. Vérifiez que l’appairage est ouvert, puis maintenez **B** 10 secondes. |
| **Mesure valide** est sur arrêt | Vérifiez les cinq fils, la référence VL53L1X et la fenêtre du capteur. |
| **Blocages capteur** augmente | Après 30 secondes sans réponse, la carte relance le capteur seule. Après 5 minutes, elle redémarre. Utilisez le code ci-dessous pour chercher l’origine. |
| Le niveau reste à 100 % après un début de chauffe | Les granulés dépassent le repère du plein. Refaites **Calibrer plein** juste après un remplissage. |

| Cause dernier blocage | Signification | À vérifier |
|---|---|---|
| 0 | Aucun blocage | |
| 1 | Le capteur ne répond plus | Fils SDA et SCL, module |
| 2 | Le capteur a perdu sa configuration | Alimentation 3,3 V, masse, fil SHUT, parasites |
| 3 | Le capteur répond mais ne mesure plus | Module |

[Retour au guide](../README.md) · [Modifier et tester le code](technique.md)
