# Sécurité de GranulO · Wi-Fi

**Bilan du 12 décembre 2026** · [Installation](../README.md) · [Home Assistant](home-assistant.md) · [Vérifications techniques](technique.md)

**Un accès à la jauge donne-t-il accès à toute la maison ?** Le compte de consultation permet de lire la jauge. Le compte administrateur permet aussi de régler le capteur. Aucun des deux ne permet de lire la clé Wi-Fi de la box ni d’installer un programme depuis le navigateur. En revanche, si quelqu’un venait à contrôler le programme lui-même, la carte pourrait communiquer avec ce que votre réseau l’autorise à joindre. Les règles de votre routeur comptent donc autant que les comptes.

> [!IMPORTANT]
> Ces protections concernent les sources qui accompagnent ce guide. La [v1.0.0](https://github.com/Mick7784/GranulO/releases/tag/v1.0.0) conserve son fonctionnement d’origine. La revue porte sur le code et les programmes compilés. La validation sur une carte physique reste à faire.

**Version Zigbee** — Ce document porte sur les deux profils Wi-Fi. La [version Zigbee](zigbee.md) n’a ni page web ni réseau de secours. Son Wi-Fi ne s’allume que 15 minutes pour une mise à jour, chiffrée avec `api_encryption_key`, ou si la carte échoue dix fois à démarrer. Elle n’a pas fait l’objet de cette revue.

## Les précautions qui comptent au quotidien

1. **Gardez la carte sur un réseau privé.** Ne redirigez aucun port Internet vers elle. Si votre box le permet, isolez les objets connectés. Autorisez votre téléphone à joindre la jauge et, si nécessaire, Home Assistant à joindre la carte. Bloquez les connexions initiées par la carte vers les autres appareils quand elles sont inutiles. Un réseau invité qui isole tous ses clients peut aussi empêcher votre téléphone de joindre GranulO. [Conseils réseau ESPHome](https://esphome.io/guides/security_best_practices/).
2. **Utilisez le compte de consultation** pour votre raccourci mobile. Pour les réglages, ouvrez une fenêtre privée, utilisez le compte administrateur puis fermez toutes les fenêtres privées. Le navigateur peut garder en mémoire les identifiants HTTP.
3. **Séparez les mots de passe** de la box, du secours, de l’administration et de la consultation. Gardez `secrets.yaml`, les dossiers de compilation, les sauvegardes et les fichiers `.bin` privés. Les programmes sont personnalisés et contiennent des secrets.
4. **Réservez la configuration du Wi-Fi à un environnement de confiance.** La page fonctionne en HTTP par défaut. Vérifiez le réseau temporaire et faites la configuration près de votre carte. Si votre réseau n’est pas fiable, privilégiez le profil Home Assistant configuré en USB et la consultation dans Home Assistant.

## Ce que la revue a changé

Périmètre étudié sur les deux profils ESP32-C3 avec ESPHome 2026.11.3 et ESP-IDF 5.5.6. La revue couvre l’assistant USB, les fichiers de configuration, le navigateur, le serveur embarqué, les interfaces de secours et de mise à jour, les secrets et les contrôles de compilation. Elle ne couvre pas le routeur, le serveur Home Assistant personnel, le téléphone ni une future carte Zigbee.

| Priorité | Point contrôlé sur la v1.0.0 | Décision dans ce code |
|---|---|---|
| Haute | Le [portail standard ESPHome](https://esphome.io/components/web_server/) conservait une fonction de mise à jour même après sa désactivation sur la page habituelle. | Portail GranulO dédié à la connexion Wi-Fi. Suppression du portail et du serveur génériques. Aucune mise à jour dans le navigateur. |
| Haute | Un même accès web ouvrait la consultation et les commandes des entités exposées. | Deux comptes. Chaque demande est contrôlée par le serveur de la carte. Seules cinq écritures sont prévues sur le réseau de la maison. |
| Haute | Une indisponibilité du Wi-Fi pouvait faire réapparaître le réseau de secours. | Après configuration, le retour en secours requiert une action physique hors connexion. Le portail vérifie aussi le compte administrateur. |
| Haute | Le canal de mise à jour ESPHome du profil Home Assistant était déjà chiffré. La voie par navigateur élargissait les possibilités d’installation. | USB uniquement en autonome. Sur Home Assistant, maintien du canal natif chiffré avec refus explicite du transfert en clair. Vérification des options après compilation. |
| Haute, résiduelle | Les échanges avec le navigateur passent par HTTP. | HTTP reste le mode par défaut. Accès local de confiance, mots de passe uniques, cloisonnement réseau. Option HTTPS expérimentale ci-dessous. |
| Moyenne | La saisie de la nouvelle clé Wi-Fi dans Home Assistant utilisait une entité à état optimiste. | Aucun renvoi de cette clé comme état par GranulO. La valeur temporaire est retirée après traitement ou après deux minutes. Le réseau retenu reste enregistré sur la carte. |
| Moyenne, résiduelle | L’ordinateur, Home Assistant et les sauvegardes peuvent détenir des secrets. | Comptes générés par installation, exclusions Git, secrets fictifs en intégration continue. La protection des copies privées et des accès physiques reste nécessaire. |

## Droits vérifiés par la carte

Le lien **Admin** de la jauge ouvre `/admin/` dans un nouvel onglet. La carte exige un défi Digest distinct pour cette page, `/admin/state` et `/admin/settings`. Seul le compte administrateur peut y répondre. Les droits de consultation restent inchangés. Fermer un onglet ne purge pas nécessairement les accès mémorisés par le navigateur. Sur un appareil partagé, préférez la navigation privée pour l’administration.

| Action | Consultation | Administration | Secours avec compte administrateur |
|---|:---:|:---:|:---:|
| Jauge, estimation, historique et réglages en lecture | Oui | Oui | Non |
| Nom du réseau, IP, signal et coupures dans la réponse de la jauge | Non | Oui | Non |
| Régler la consommation, la capacité et le seuil bas | Non | Oui | Non |
| Mémoriser le zéro ou le plein à partir du capteur | Non | Oui | Non |
| Enregistrer un nouveau Wi-Fi puis redémarrer | Non | Non | Oui |
| Lire la clé Wi-Fi, commander un redémarrage indépendant ou charger un programme | Non | Non | Non |

- **Réseau domestique** — `GET /` et `GET /state` servent la jauge et ses mesures après authentification. `POST /settings` est réservé à l’administration. Une seule valeur est traitée à la fois. La carte contrôle les limites et le pas. Pour les deux repères, elle exige une mesure valide de moins de deux minutes, arrondie au demi-centimètre, et un écart d’au moins 1 cm entre zéro et plein. Le navigateur relit la valeur après la demande. Pour permettre au système du téléphone de récupérer les ressources d’installation, quatre fichiers statiques sont lisibles sur le réseau domestique sans compte. Il s’agit du manifeste, des deux icônes et du service worker. Ils ne contiennent ni mesure, ni identifiant, ni réglage. Ces fichiers ne sont pas servis en secours.
- **Secours** — Le premier démarrage sans réseau enregistré ouvre `granulo fallback` cinq minutes. Ensuite, pour rouvrir le secours, maintenez **BOOT** trois secondes une fois la carte démarrée et déconnectée. L’appui ne prolonge pas une fenêtre en cours. Un retour du Wi-Fi met fin à la fenêtre. La carte vérifie l’adresse locale du point d’accès, le délai et l’administrateur. Une clé de box identique à un mot de passe web ou de secours est refusée, y compris via le changement de réseau Home Assistant. Seul le formulaire Wi-Fi est disponible sur `/` ou `/wifi`. [Rôle de BOOT au démarrage de l’ESP32-C3](https://docs.espressif.com/projects/esptool/en/latest/esp32c3/advanced-topics/boot-mode-selection.html).
- **Navigateur** — Le serveur contrôle l’adresse d’hôte. Pour les écritures, il exige une origine identique, un en-tête propre à GranulO et un petit message JSON de 384 octets maximum. Il refuse les commandes génériques. Les pages sont locales, sans dépendance distante. Elles limitent les scripts autorisés, interdisent l’intégration dans un cadre et demandent au navigateur de ne rien mettre en cache.
- **Authentification** — Le système Digest d’ESPHome vérifie le mot de passe web par défi. La carte vérifie aussi la ressource, la durée de validité du défi (10 minutes), le contexte et la progression du compteur. Six échecs dans une fenêtre d’une minute entraînent une pause globale de 30 secondes. Cette pause peut temporairement bloquer les utilisateurs légitimes. Un défi expiré peut être renouvelé par le navigateur sans redemander les identifiants.
- **Limite de HTTP** — [Digest](https://www.rfc-editor.org/rfc/rfc7616.html) ne chiffre ni les mesures ni les commandes. Avec le mode utilisé ici, il ne protège pas non plus le contenu des messages contre une modification en transit. En mode HTTP, la clé de la box saisie dans le formulaire de secours passe elle aussi dans le corps HTTP, sur le Wi-Fi de secours protégé par son propre mot de passe. Un tiers capable d’intercepter ou d’altérer la communication reste un risque.
- **Home Assistant** — Ses commandes natives utilisent des droits séparés des comptes web. Protégez les utilisateurs, les sauvegardes et les journaux côté Home Assistant. La carte ne peut pas garantir la confidentialité des données saisies sur un autre système.

## Comment mettre à jour le programme

Les images publiques générées par GitHub Actions ont une procédure distincte. [Lisez le guide des firmwares publics](publication.md) avant l’installation. Chaque carte crée ses accès en mémoire au premier démarrage. La récupération initiale exige un appui physique et une console USB privée. Les installations par navigateur utilisent le câble USB de l’ordinateur. Le serveur web embarqué n’accepte aucune mise à jour.

Utilisez les sources du dépôt officiel et l’assistant USB avec la carte identifiée. Vérifiez le profil et le port avant de confirmer l’écriture. Évitez les fichiers compilés fournis par des tiers.

| Profil | USB | Mise à jour réseau | Navigateur, y compris secours |
|---|---|---|---|
| Autonome | Oui | Désactivée | Désactivée |
| Home Assistant | Oui | ESPHome chiffré uniquement | Désactivée |

La [mise à jour réseau ESPHome](https://esphome.io/components/ota/esphome/) authentifie l’émetteur et chiffre le transfert avec la clé de l’API native. **Quiconque possède `api_encryption_key` détient un accès de maintenance.** Utilisez une clé unique par carte. En cas d’échec du transfert chiffré, repassez par USB.

Le chiffrement du transfert ne prouve pas l’origine du code installé. Les deux profils laissent le démarrage sécurisé, le chiffrement matériel de la mémoire flash et la protection matérielle contre le retour à une ancienne version hors du périmètre. Aucun fusible de sécurité n’a été programmé. Ces options demandent une gestion des clés et une stratégie de récupération sur carte de test. [Sécurité matérielle ESP32-C3](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/security/security.html).

Le dépôt fixe la version d’ESPHome et les révisions des actions GitHub utilisées. Les tests emploient des secrets fictifs, avec des droits de lecture sur le dépôt. Ces contrôles ne vérifient pas individuellement chaque dépendance téléchargée. Relisez les changements d’installateur, de composants locaux et de chaîne de compilation avant de les déployer.

## HTTPS sur ESP32-C3

**HTTPS est expérimental et désactivé par défaut.** Les deux profils intègrent désormais [l’option HTTPS et le guide d’installation mobile](mobile.md). Le [serveur HTTPS d’Espressif](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/api-reference/protocols/esp_https_server.html) limite la carte à deux connexions simultanées. La compilation contrôle la correspondance entre le certificat et la clé, la période de validité, les noms et l’usage serveur. La vérification de la chaîne de confiance revient au téléphone.

Les quatre compilations suivantes utilisent des accès fictifs, les icônes et l’interface mobile. Les deux essais HTTPS emploient un certificat de test éphémère. Aucun certificat ni programme personnalisé n’est distribué. La partition programme mesure 1 835 008 octets. La RAM statique exclut la mémoire allouée lors de la négociation TLS.

| Profil | HTTP, flash | HTTPS, flash | Surcoût en flash | RAM statique HTTP → HTTPS |
|---|---:|---:|---:|---:|
| Autonome | 922 358 o (50,3 %) | 985 890 o (53,7 %) | 63 532 o | 105 276 → 105 404 o |
| Home Assistant | 1 022 784 o (55,7 %) | 1 086 192 o (59,2 %) | 63 408 o | 107 750 → 107 878 o |

Les tests Chrome sur une origine locale de développement contrôlent le manifeste, les dimensions des icônes, les critères d’installation, les guides et la reconnexion. Le service worker traite uniquement les ouvertures de la jauge. En cas d’échec réseau, il fournit une page de reconnexion sans mesure. Il ne met en cache ni la jauge ni les réponses du capteur et n’intercepte aucune écriture. L’installation par le système du téléphone et les échanges TLS sur la carte restent à tester.

## Essais matériels à réaliser

La revue de code, la compilation des deux profils, l’inspection des options du firmware et les tests du navigateur avec données simulées ont été réalisés sur ordinateur. Les tests de politique d’accès emploient les mêmes fonctions C++ que la carte. Le comportement radio, l’authentification complète sur ESP-IDF et les écritures sur la carte nécessitent les essais suivants.

- [ ] **Carte de test autonome** — Utiliser un réseau et des accès de test. Confirmer l’apparition du secours sans réseau enregistré, sa fermeture après cinq minutes et sa réouverture avec BOOT. Vérifier la connexion, la mémorisation après redémarrage et l’absence de retour automatique du secours en cas de panne de box.
- [ ] **Téléphones** — Tester Safari et Chrome. Vérifier les deux comptes dans des sessions séparées, le renouvellement du défi après dix minutes, la jauge et le raccourci mobile.
- [ ] **Réglages** — Vérifier les cinq réglages, la confirmation après relecture, la conservation après redémarrage et le refus d’une calibration sans mesure récente. Vérifier la disparition des estimations quand la connexion est perdue.
- [ ] **Profil Home Assistant** — Vérifier les mêmes protections, l’API chiffrée, les changements de Wi-Fi, la reconnexion, une mise à jour réseau chiffrée avec une clé de test et la récupération USB.
- [ ] **HTTPS et installation** — Vérifier le certificat sur les deux adresses, la récupération par USB, l’ajout à l’écran d’accueil et la réouverture hors ligne puis en ligne. Mesurer la mémoire libre minimale et le plus grand bloc disponible avec un puis deux téléphones, y compris pendant une reconnexion et avec Home Assistant actif.
- [ ] **Endurance** — Suivre la mémoire libre et les redémarrages sur la durée avec plusieurs consultations et des pertes de Wi-Fi. Contrôler que la mesure du niveau reste régulière.

## Si un accès a été divulgué

Déconnectez la carte du réseau si vous soupçonnez une prise de contrôle. Depuis un ordinateur de confiance, remplacez les secrets concernés et réinstallez les sources vérifiées en USB. Si le programme compilé ou le fichier complet a circulé, renouvelez aussi la clé Wi-Fi et, le cas échéant, la clé API dans Home Assistant. Retirez les copies publiques et vérifiez les appareils autorisés sur la box. Ne publiez aucun secret, journal brut ni programme personnalisé dans un ticket.
