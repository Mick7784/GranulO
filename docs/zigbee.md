# GranulO en Zigbee · Mesures, mise à jour et dépannage

[Guide principal](../README.md) · [Boîtier XIAO](../boitier/xiao-c6/README.md) · [Historique des versions](../CHANGELOG.md)

**Pour acheter, câbler, installer et régler GranulO, suivez le [guide principal](../README.md).** Cette page complète le guide une fois la carte appairée.

## Ce qui apparaît dans Home Assistant

📊 Pour tout voir d’un coup d’œil, ajoutez la [carte GranulO](carte-home-assistant.md) à votre tableau de bord.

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

<a id="temperature"></a>

## Surveiller la température du boîtier

Pour l’alerte de chaleur, activez **Memoriser temperature de reference** quand le poêle est froid depuis plusieurs heures. Elle aide à surveiller le boîtier. Elle ne remplace aucune sécurité du poêle.

<a id="mise-a-jour"></a>

## Mettre à jour

1. Activez **Mode mise a jour WiFi**, ou maintenez **B** entre 3 et 8 secondes puis relâchez.
2. Dans les 15 minutes, lancez l’installation sans fil depuis ESPHome. Le Wi-Fi s’éteint ensuite tout seul.
3. Si des entités ont été ajoutées, ouvrez la carte dans Zigbee2MQTT et lancez **Interview**, puis redémarrez Zigbee2MQTT. Si elles manquent encore, retirez la carte et appairez-la de nouveau **sous le même nom**.
4. Contrôlez les deux distances et la capacité utile.

**Une limite minimale ou maximale semble ancienne ?** Zigbee2MQTT garde ces valeurs en mémoire. Dans un client MQTT, publiez ce message sur `zigbee2mqtt/NOM DE LA CARTE/2/set`, où `2` est le numéro du réglage. Relancez ensuite **Interview** et redémarrez Zigbee2MQTT.

```json
{"read": {"cluster": "genAnalogOutput", "attributes": ["minPresentValue", "maxPresentValue"]}}
```

<a id="codes"></a>

## Dépannage

Les problèmes courants sont dans le [guide principal](../README.md#depannage). Quand le capteur ne répond plus, **Cause dernier blocage** indique une piste.

| Cause dernier blocage | Signification | À vérifier |
|---|---|---|
| 0 | Aucun blocage | |
| 1 | Le capteur ne répond plus | Fils SDA et SCL, module |
| 2 | Le capteur a perdu sa configuration | Alimentation 3,3 V, masse, fil SHUT, parasites |
| 3 | Le capteur répond mais ne mesure plus | Module |

[Retour au guide](../README.md) · [Modifier et tester le code](technique.md)
