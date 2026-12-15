# Distribuer une version de GranulO

[Guide principal](../README.md) · [Sécurité](securite.md) · [Workflow](../.github/workflows/verification.yml) · [Exécutions GitHub Actions](https://github.com/Mick7784/GranulO/actions/workflows/verification.yml)

## Choisir le bon fichier

Les [Releases officielles](https://github.com/Mick7784/GranulO/releases) antérieures à la mise en place de ce pipeline peuvent contenir uniquement les sources. Pour une installation existante créée avec l’assistant USB, gardez cette méthode et votre fichier de secrets privé.

| Fichier | Usage |
|---|---|
| `granulo-ha.yaml` | Copiez son contenu dans ESPHome Device Builder. Conservez les huit entrées de secrets.yaml. Le composant est téléchargé depuis GitHub. HTTPS nécessite une identité individuelle. |
| `GranulO.zip` | Sources du commit, assistant, guides, boîtiers et programme Zigbee `granulo-c6-zigbee.yaml`. L’assistant construit votre programme personnalisé. |
| `GranulO-autonome.factory.bin` | Première installation autonome par USB, adresse `0x0`. |
| `GranulO-home-assistant.factory.bin` | Première installation Home Assistant par USB, adresse `0x0`. |
| `GranulO-home-assistant.ota.bin` | Mise à jour chiffrée d’une carte utilisant déjà le profil public Home Assistant. |
| `GranulO-autonome.ota.bin` | Application seule produite par ESPHome. L’autonome reste **USB uniquement**. Ne jamais écrire cette image à l’adresse zéro. |
| `GranulO-autonome.manifest.json` et `GranulO-home-assistant.manifest.json` | Un manifeste ESP Web Tools par profil, chacun associé à son Factory. |
| `SHA256SUMS` | Empreintes SHA-256 des huit fichiers précédents. |

Téléchargez les fichiers d’une même version. Dans leur répertoire, exécutez `sha256sum --strict -c SHA256SUMS` sous Linux ou `shasum -a 256 -c SHA256SUMS` sous macOS. Sous PowerShell, pour un fichier, comparez le résultat de `Get-FileHash .\GranulO-autonome.factory.bin -Algorithm SHA256` à sa ligne dans `SHA256SUMS`. En cas de différence, interrompez l’installation. Une empreinte détecte une altération mais ne garantit pas l’origine si le dépôt et les empreintes sont compromis ensemble.

## Première installation d’un Factory public

> [!WARNING]
> Cette procédure concerne une carte ESP32-C3 de 4 Mo avec le [câblage standard](wifi.md). L’effacement complet supprime les accès et la calibration. Sauvegardez vos réglages. Pour une migration depuis une compilation personnelle ou un changement de profil, utilisez l’USB et effacez la mémoire entière. Une simple réécriture du Factory peut conserver des données en mémoire.

1. Depuis un ordinateur de confiance, branchez la carte par USB. Dans un navigateur compatible Web Serial, utilisez un installateur ESP Web Tools configuré comme ci-dessous ou sélectionnez manuellement le Factory vérifié dans [ESPHome Web](https://web.esphome.io/). Vérifiez le port, choisissez l’effacement complet pour cette première installation puis installez l’image.
2. Fermez la connexion série du navigateur. Sur l’ordinateur, ouvrez le port USB série natif de la carte dans un terminal local **sans enregistrement**, à 115200 bauds. Attendez la fin du démarrage, puis maintenez **BOOT pendant trois secondes**. Évitez de maintenir BOOT lors de la mise sous tension.
3. Avant tout enregistrement de Wi-Fi, cet appui affiche sur USB les mots de passe de `admin`, de `lecture`, de `granulo fallback` et, en Home Assistant, la clé `api_encryption_key`. Conservez-les dans un gestionnaire de mots de passe, fermez le terminal et effacez son historique. **Après enregistrement du réseau, cette commande ne réaffiche plus les accès.** En cas de perte, effectuez un effacement complet puis une nouvelle installation USB.
4. Connectez-vous à `granulo fallback`, ouvrez [la configuration Wi-Fi](http://192.168.4.1/) et utilisez `admin`. La fenêtre dure cinq minutes. Hors connexion, un nouvel appui de trois secondes sur BOOT permet de la rouvrir après expiration. Saisissez les accès de votre box sur ce réseau privé. Les pages utilisent HTTP. Le mode [HTTPS individuel](mobile.md) nécessite une compilation personnelle.
5. Retournez sur votre Wi-Fi et ouvrez [la jauge](http://granulo.local/). Pour [Home Assistant](home-assistant.md), ajoutez l’intégration ESPHome avec la clé récupérée à l’étape 3. Calibrez le capteur selon le [guide Wi-Fi](wifi.md).

Pour actualiser **uniquement un profil public Home Assistant déjà installé**, utilisez ESPHome 2026.11.3 et l’image OTA vérifiée du même profil. La commande demande la clé sans l’inscrire dans l’historique du shell.

```sh
python -m esphome upload --file GranulO-home-assistant.ota.bin --device granulo.local --prompt-ota-key
```

En cas d’échec du transfert chiffré, revenez à l’USB. Ne transmettez jamais votre clé à un site d’installation. L’OTA conserve la zone de stockage des accès. Le serveur web de la carte ne reçoit aucune mise à jour.

### Intégrer les manifestes à un site

Hébergez les deux JSON et les deux Factory du même lot dans le même répertoire HTTPS. Le navigateur doit pouvoir lire les fichiers depuis le site d’installation. Évitez de dépendre de redirections ou des en-têtes CORS des téléchargements GitHub. Après avoir chargé le composant [ESP Web Tools](https://esphome.github.io/esp-web-tools/) sur une page de confiance, ajoutez les deux boutons suivants.

```html
<esp-web-install-button manifest="./GranulO-autonome.manifest.json">
  <button slot="activate">Installer GranulO autonome</button>
</esp-web-install-button>
<esp-web-install-button manifest="./GranulO-home-assistant.manifest.json">
  <button slot="activate">Installer GranulO avec Home Assistant</button>
</esp-web-install-button>
```

Les chemins sont relatifs au manifeste. Chaque JSON cible `ESP32-C3`, propose l’effacement et décrit une seule écriture à l’adresse zéro. Les fichiers OTA ne sont pas utilisés par ces boutons. Le workflow publie les fichiers dans les Releases et ne déploie aucun site. Le manifeste mobile de la jauge reste indépendant.

## Publier une version

### Préparer le dépôt

- Activez GitHub Actions. Autorisez les actions GitHub officielles utilisées et le droit `contents: write` pour le seul job de publication. Aucun secret de dépôt ni jeton personnel n’est nécessaire.
- Protégez `main` par revue et contrôles obligatoires. Restreignez la création, le déplacement et la suppression des tags `v*` aux responsables de publication. Le workflow exécuté vient du commit tagué. La vérification d’ascendance dans le workflow complète cette protection. Envisagez les [releases immuables](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases).
- Relisez particulièrement les changements de workflow, de dépendances, de génération de code et de gestion des accès. N’ajoutez aucun identifiant, certificat, mot de passe ou fichier de compilation au dépôt.

### Créer le tag

1. Dans le [journal des modifications](../CHANGELOG.md), ajoutez une section au format `## [vX.Y.Z](lien)` avec le tag exact, suffixe compris. Commencez par une phrase qui dit ce que la version apporte. Résumez les changements en deux ou trois puces, indiquez le fichier à choisir, les essais réalisés et toute migration nécessaire. Utilisez des liens complets vers le tag, car les liens relatifs ne fonctionnent pas dans une release. Mettez aussi à jour `version` dans `granulo-c6-zigbee.yaml`. GitHub reprend cette section pour la publication. Intégrez les changements à `main` puis vérifiez les contrôles du commit exact. Sur une carte de test, vérifiez l’USB, les deux comptes, le Wi-Fi et sa conservation après redémarrage, la calibration et, sur Home Assistant, l’appairage et l’OTA chiffrée. Ces essais physiques restent à réaliser pour les premiers binaires publics.
2. Choisissez un numéro inédit. Un tag `vX.Y.Z` crée une version stable. Les suffixes `-alpha.N`, `-beta.N` et `-rc.N` créent une préversion sans modifier la dernière stable. Exemple à adapter pour une première candidate, depuis une copie propre du dépôt.

```sh
git switch main
git pull --ff-only origin main
git status --short
git log -1 --oneline
git tag -a v2.1.0-rc.1 -m "GranulO 2.1.0-rc.1"
git push origin refs/tags/v2.1.0-rc.1
```

3. Suivez **Actions → Vérification de GranulO**. Seule la création par push d’un tag valide sur un commit intégré à `main` peut déclencher une release. Les branches, pull requests et lancements manuels produisent des artefacts sans publier.
4. Vérifiez le tag, le commit et les neuf fichiers dans la release, puis téléchargez-les et contrôlez les empreintes. Testez chaque manifeste avec son Factory. Quand la candidate est validée, répétez la procédure avec le tag stable, par exemple `v2.1.0`.
5. Si un job échoue, examinez les logs sans les diffuser. Pour une panne transitoire, relancez les jobs de l’exécution initiale tant que leurs artefacts existent. [GitHub CLI](https://cli.github.com/manual/gh_release_create) peut avoir laissé un brouillon si l’envoi a été interrompu. Inspectez-le avant toute nouvelle tentative. Le workflow ne remplace pas une release existante. Pour une correction du code, publiez un nouveau numéro.

## Contrôles et reproductibilité

Les deux compilations personnalisées HTTP et leurs variantes HTTPS utilisent des accès fictifs et une identité TLS éphémère. Aucun fichier de ces jobs n’est transféré. Les deux compilations publiques lisent une liste limitée de sources dans un répertoire neuf. [Le générateur](../ci/build.py) retire les champs personnels attendus et refuse une référence privée restante. Une modification de structure YAML exige de revoir ces règles.

Au premier démarrage, le composant génère trois mots de passe aléatoires de 128 bits et une clé de 256 bits à l’aide de [l’entropie matérielle de l’ESP32-C3](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/api-reference/system/random.html), puis les conserve en mémoire NVS. Le mode Home Assistant utilise les mêmes mécanismes Noise à clé fixe que l’installation privée, avec une clé fournie par la carte avant le démarrage des services, y compris pour l’OTA de secours. La mémoire n’est pas chiffrée matériellement. Protégez l’accès physique à la carte.

La CI vérifie les options et les appels C++ générés, la cible, la partition, la correspondance des deux images, l’empreinte interne de l’application et plusieurs marqueurs privés. Ces contrôles ne peuvent pas reconnaître arbitrairement un secret codé en dur. Seuls les deux binaires de chaque job public sont transférés pendant sept jours. Le lot complet `GranulO-<commit>` est conservé trente jours. `GranulO.zip` est produit par `git archive` à partir du commit contrôlé.

Pour reproduire le lot sous Linux avec Git, Docker et Python 3.12, partez d’une copie propre du commit visé. Utilisez un répertoire de sortie neuf hors du dépôt.

```sh
out=$(mktemp -d)
bash ci/compile.sh autonome "$out/images-autonome"
bash ci/compile.sh home-assistant "$out/images-home-assistant"
python3 ci/distribution.py "$out" "$out/dist" --ref refs/tags/v2.1.0-rc.1
(cd "$out/dist" && sha256sum --strict -c SHA256SUMS)
```

Adaptez `--ref` au tag vérifié ou omettez-le pour une version de développement. [Le script Docker](../ci/compile.sh) fixe l’image Linux amd64 d’ESPHome par digest, le fuseau UTC, la graine de hachage Python et l’horodatage du commit. Chaque tag exige deux compilations indépendantes et identiques octet par octet pour chaque profil. Le téléchargement de dépendances ESP-IDF reste nécessaire. La comparaison porte sur les binaires dans cet environnement, sans garantie entre plateformes ni entre versions de Git pour le ZIP.

À chaque évolution d’ESPHome, mettez à jour ensemble `VERSION` dans `installer.py`, le digest de l’image, la génération d’horodatage, la liaison de la clé Noise et les contrôles de `tests/firmware.py`. Vérifiez les chemins de sortie, les partitions, le schéma des manifestes et les essais sur carte avant de publier.
