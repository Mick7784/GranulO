# GranulO by DomotiK Studio · Historique des versions

[Dernière version stable](https://github.com/Mick7784/GranulO/releases/latest) · [Guide d’installation](README.md)

## Prochaine version

- **Version Zigbee** pour XIAO ESP32C6 et Zigbee2MQTT, avec son [guide](docs/zigbee.md), son schéma de câblage et son [couvercle à imprimer](boitier/xiao-c6/README.md).
- Le plein peut être calibré à partir de 0 cm, au lieu de 2 cm, pour les trémies qui se remplissent jusqu’au capteur.
- Un capteur bloqué est relancé seul au bout de 30 secondes, sans attendre le redémarrage de la carte. Home Assistant affiche le nombre de blocages et leur cause.

**Essais** · La relance et le plein près de 0 cm ont été vérifiés sur un poêle avec la version Zigbee. Pour le Wi-Fi, ces changements sont compilés et testés par logiciel, sans nouvel essai sur carte.

## [v2.0.1](https://github.com/Mick7784/GranulO/releases/tag/v2.0.1) · 13 décembre 2026

- Un seul fichier `granulo-ha.yaml` à importer dans ESPHome Device Builder.
- Le bouton **Admin** ouvre les réglages depuis la jauge.
- L’option `--pwa` facilite l’installation sur Android avec un certificat HTTPS individuel.

**Profil autonome** · Mise à jour par USB uniquement. [Guide des firmwares précompilés](https://github.com/Mick7784/GranulO/blob/v2.0.1/docs/publication.md).

## [v2.0.0](https://github.com/Mick7784/GranulO/releases/tag/v2.0.0) · 12 décembre 2026

**Depuis la v1**, sauvegardez `secrets.yaml` et notez votre calibration avant de relancer l’assistant avec le même profil. Les configurations manuelles nécessitent deux nouvelles clés de consultation.

- Deux comptes distincts pour consulter le niveau et modifier les réglages.
- Jauge et historique adaptés aux écrans de téléphone.
- Ajout d’un raccourci sur Android et iPhone.

## [v1.0.0](https://github.com/Mick7784/GranulO/releases/tag/v1.0.0) · 12 décembre 2026

- Mesure du niveau de granulés en Wi-Fi, avec ou sans Home Assistant.
- Estimation du poids disponible et des heures de chauffe restantes.
- Historique sur 24 heures et 7 jours.
