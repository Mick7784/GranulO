# GranulO by DomotiK Studio · Historique des versions

[Dernière version stable](https://github.com/Mick7784/GranulO/releases/latest) · [Guide d’installation](README.md)

## À venir

- **Carte GranulO pour Home Assistant**, pour les versions Zigbee et Wi-Fi. [Installer la carte](docs/carte-home-assistant.md)

## [v2.1.0](https://github.com/Mick7784/GranulO/releases/tag/v2.1.0) · 15 décembre 2026

**GranulO passe au Zigbee.** C’est désormais la version recommandée avec Home Assistant. Le Wi-Fi reste disponible comme alternative.

### Nouveautés

- **Version Zigbee** pour carte XIAO ESP32C6, avec Zigbee2MQTT et Home Assistant. [Guide Zigbee](https://github.com/Mick7784/GranulO/blob/v2.1.0/docs/zigbee.md) · [Couvercle à imprimer](https://github.com/Mick7784/GranulO/blob/v2.1.0/boitier/xiao-c6/README.md)
- **Plein à partir de 0 cm**, au lieu de 2 cm, pour les trémies qui se remplissent jusqu’au capteur.
- **Capteur bloqué relancé en 30 secondes**, sans redémarrer la carte. Home Assistant affiche le nombre de blocages et leur cause.

### Quel fichier choisir ?

| Votre version | Fichier |
|---|---|
| **Zigbee**, recommandée | `granulo-c6-zigbee.yaml`, dans `GranulO.zip` |
| Wi-Fi autonome | `GranulO.zip`, puis l’assistant USB |
| Wi-Fi avec Home Assistant | `GranulO.zip`, ou `granulo-ha.yaml` dans ESPHome Device Builder |

Les fichiers `.bin` sont des programmes Wi-Fi sans accès enregistrés, pour ESP32-C3 uniquement. [Comment les utiliser](https://github.com/Mick7784/GranulO/blob/v2.1.0/docs/publication.md).

### Mettre à jour depuis la v2.0

Conservez `secrets.yaml` et relancez l’installation avec le même profil. Les noms des réglages Wi-Fi ne changent pas. Vérifiez tout de même vos deux distances après la mise à jour.

### Ce qui a été essayé

- **Zigbee** : mesures et relance du capteur vérifiées sur un poêle, avec Zigbee2MQTT. ZHA n’a pas été essayé.
- **Wi-Fi** : programmes compilés et testés par logiciel. Les nouveautés n’ont pas été réessayées sur une carte ESP32-C3.

## [v2.0.1](https://github.com/Mick7784/GranulO/releases/tag/v2.0.1) · 13 décembre 2026

**Installation plus simple avec Home Assistant et sur Android.** Version Wi-Fi pour ESP32-C3.

- Un seul fichier, `granulo-ha.yaml`, à importer dans ESPHome Device Builder.
- Le bouton **Admin** ouvre les réglages depuis la jauge.
- L’option `--pwa` installe la page comme une application Android, avec un certificat HTTPS individuel.
- Des programmes `.bin` déjà compilés sont fournis. [Comment les utiliser](https://github.com/Mick7784/GranulO/blob/v2.0.1/docs/publication.md).

**Mise à jour** · La version autonome se met à jour par USB uniquement.

## [v2.0.0](https://github.com/Mick7784/GranulO/releases/tag/v2.0.0) · 12 décembre 2026

**Des accès séparés et une page adaptée au téléphone.** Version Wi-Fi pour ESP32-C3.

- Un compte pour consulter le niveau, un autre pour modifier les réglages.
- Jauge et historique adaptés aux écrans de téléphone.
- Raccourci sur l’écran d’accueil, sur Android et iPhone.

**Mise à jour depuis la v1** · Sauvegardez `secrets.yaml` et notez votre calibration, puis relancez l’assistant avec le même profil. Si vous avez écrit votre configuration à la main, ajoutez les deux clés `pellet_view_username` et `pellet_view_password`.

## [v1.0.0](https://github.com/Mick7784/GranulO/releases/tag/v1.0.0) · 12 décembre 2026

**Première version publique.** Version Wi-Fi pour ESP32-C3, avec ou sans Home Assistant.

- Mesure du niveau de granulés par laser, avec un capteur VL53L1X.
- Estimation du poids disponible et des heures de chauffe restantes.
- Historique sur 24 heures et 7 jours.
