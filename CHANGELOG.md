# Historique de GranulO

[Dernière version stable](https://github.com/Mick7784/GranulO/releases/latest) · [Guide d’installation](README.md)

## [v2.0.1](https://github.com/Mick7784/GranulO/releases/tag/v2.0.1) · 13 décembre 2026

- Fichier unique `granulo-ha.yaml` pour ESPHome Device Builder avec composant Git fixé au commit publié.

- Bouton **Admin** depuis la consultation, avec authentification séparée. L’assistant USB propose `--pwa` pour activer HTTPS avec un certificat individuel. Sur Android, la jauge distingue le raccourci HTTP de l’installation proposée par Chrome.

- [Distribution GitHub Actions](docs/publication.md) des deux profils ESP32-C3, images Factory et OTA, manifestes ESP Web Tools, empreintes SHA-256 et archive source. Les cartes installées avec un Factory public créent leurs accès au premier démarrage. L’installation personnalisée reste disponible.

## [v2.0.0](https://github.com/Mick7784/GranulO/releases/tag/v2.0.0) · 12 décembre 2026

**Rupture de compatibilité.** Le serveur dédié remplace les routes web ESPHome. Les configurations manuelles exigent le composant GranulO et deux clés de consultation supplémentaires. Conservez vos clés Wi-Fi et API. [Migration et installation](README.md) · [Home Assistant](docs/home-assistant.md).

Les contrôles logiciels et les compilations couvrent les profils autonome et Home Assistant. La validation sur carte physique reste à faire. HTTPS est expérimental et facultatif.

- Symbole officiel sur la jauge, le portail Wi-Fi et la page de reconnexion. Trémie couleur bois, alerte orange et graphique distinct, côte à côte sur grand écran. La démonstration inclut deux historiques simulés.

- Bouton « Ajouter à mon téléphone » en consultation, guides Android et iPhone, icônes GranulO et [application web installable en HTTPS](docs/mobile.md). En cas de coupure, la page de reconnexion ne conserve aucune mesure.
- Option expérimentale `--https` pour les deux profils, avec certificat individuel fourni par l’utilisateur et vérification de l’adresse de secours.
- Vérification de la séparation des clés Wi-Fi, web et de secours lors de la configuration et des changements de réseau.

- Deux comptes web distincts, avec lecture seule au quotidien et cinq réglages réservés à l’administration.
- Portail de secours de cinq minutes, réouverture par BOOT hors connexion et suppression du chargement de firmware dans le navigateur.
- Mise à jour USB en autonome. Chiffrement obligatoire des mises à jour réseau sur le profil Home Assistant. La clé Wi-Fi saisie via ce profil reste temporairement en mémoire sans publication de son état.
- [Bilan de sécurité, étude HTTPS et essais sur carte](docs/securite.md).

- Montage des deux manchons thermorétractables, raccourcis sur téléphone et précautions d’accès au réseau local.
- Deux formulaires pour signaler un problème ou proposer une amélioration.
- [Guide de contribution](CONTRIBUTING.md), modèle de proposition et remerciements aux contributeurs.
- Tests automatiques de l’assistant et de l’interface, avec compilation des profils Wi-Fi autonome et Home Assistant.

## [v1.0.0](https://github.com/Mick7784/GranulO/releases/tag/v1.0.0) · 12 décembre 2026

Première version stable de GranulO pour ESP32-C3 et TOF400C.

- Suivi du niveau depuis `http://granulo.local/`, en Wi-Fi autonome ou avec Home Assistant.
- Jauge avec réserve et seuil bas, estimation du poids utile, de la quantité à ajouter et de l’autonomie.
- Historique sur 24 heures et 7 jours conservé en mémoire vive jusqu’au redémarrage ou au changement des distances de calibration.
- Création du compte web pendant l’installation et démonstration hors ligne.
- Guide illustré de montage et de calibration, avec modèles 3MF et STL des boîtiers.

## Numérotation des versions

À partir de v2.0.0, une correction compatible donnerait v2.0.1, une nouvelle fonctionnalité compatible v2.1.0 et un changement incompatible v3.0.0.
