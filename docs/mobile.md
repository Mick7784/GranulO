# GranulO sur Android et iPhone

Pour retrouver la jauge en un geste, utilisez [le raccourci sur l’écran d’accueil](../README.md#mobile). Il fonctionne avec la configuration HTTP livrée par défaut. La procédure ci-dessous concerne les essais de l’application web installable (PWA) sur une carte équipée de ces sources.

## Choisir le mode d’accès

| | Accès habituel | HTTPS expérimental |
|---|---|---|
| Jauge | `http://granulo.local/` | `https://granulo.local/` |
| Portail temporaire | `http://192.168.4.1/wifi` | `https://192.168.4.1/wifi` |
| Écran d’accueil | Raccourci ou comportement propre au navigateur | Installation si le navigateur la propose, sinon guide manuel |
| Carte inaccessible | Erreur du navigateur à l’ouverture | Page de reconnexion après activation du service worker |

Une [PWA installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) sur le réseau domestique demande HTTPS avec un certificat reconnu par le téléphone. Les deux modes conservent les mêmes comptes et les mêmes droits. Aucun service externe ne relaie les mesures. Le téléphone doit pouvoir joindre la carte pour lire le niveau.

<a id="pwa"></a>

## Activer la PWA avec l’assistant USB

Sur Android avec Chrome, un accès à `http://granulo.local/` ou à une IP en HTTP explique la proposition **Créer un raccourci**. Pour obtenir **Installer GranulO**, la carte doit servir la jauge en HTTPS et le téléphone doit reconnaître le certificat. Les Factory publics restent en HTTP afin de ne partager aucune clé privée entre cartes.

1. Utilisez le dernier dossier source sur un ordinateur de confiance. Pour conserver une installation personnalisée, reprenez votre `secrets.yaml` et le même profil. Sauvegardez vos réglages. Si vous partez d’un Factory public, l’assistant prépare de nouveaux accès personnalisés. Conservez-les et prévoyez de reconfigurer Home Assistant si la clé change.
2. Sous Windows, ouvrez un terminal dans le dossier du projet. Choisissez **une seule** commande. Sous macOS ou Linux, remplacez `.\Installer.cmd` par `python3 installer.py`.

   ```powershell
   .\Installer.cmd --pwa --compiler
   .\Installer.cmd --ha --pwa --compiler
   ```

   Cette étape prépare les fichiers et compile sans programmer la carte. Pour utiliser aussi une adresse IP, réservez-la à la carte sur votre box et ajoutez par exemple `--pwa-ip 192.168.1.42` dès la première commande. Le certificat couvre toujours `granulo.local` et `192.168.4.1`.
3. **Transférez uniquement `granulo-ca.crt`** de cet ordinateur vers votre téléphone, de préférence par câble. Le programme affiche son empreinte SHA-256. Vérifiez la provenance du fichier et comparez l’empreinte si le téléphone l’affiche. Gardez `granulo-key.pem`, `granulo.pem`, le firmware personnalisé et `secrets.yaml` privés. N’installez jamais une autorité reçue d’un tiers pour cette opération.
4. Sur Android, recherchez **Installer un certificat** dans les paramètres de sécurité, puis choisissez **Certificat d’autorité de certification** ou **Certificat CA** et sélectionnez votre fichier. Les intitulés varient selon le fabricant. [Gérer les certificats Android](https://support.google.com/pixelphone/answer/2844832?hl=fr). Cette opération change la confiance du téléphone. Si vous ne souhaitez pas la faire ou si le téléphone est administré et la refuse, conservez HTTP et le raccourci.
5. Reprenez la même commande **sans `--compiler`** pour programmer la carte par USB. En mode autonome, si le réseau de secours est nécessaire, ouvrez `https://192.168.4.1/wifi`. Sur le réseau domestique, ouvrez **https://granulo.local/** dans Chrome hors navigation privée. Ne contournez aucune alerte de certificat. Connectez-vous avec le compte de consultation.
6. Touchez la jauge et laissez-la ouverte au moins 30 secondes. Dès que Chrome propose **Installer GranulO**, touchez ce bouton et confirmez. Vous pouvez aussi vérifier **⋮ → Ajouter à l’écran d’accueil → Installer**. Un ancien raccourci HTTP continue d’ouvrir l’ancienne adresse. Supprimez-le après avoir vérifié l’ouverture de la nouvelle application. [Critères de Chrome](https://web.dev/articles/install-criteria).

**Mises à jour.** Conservez les trois fichiers d’identité avec votre installation et réutilisez `--pwa`. Le double-clic sur `Installer.cmd` seul réinstalle HTTP. L’assistant crée une autorité propre à la carte, signe un seul certificat serveur valable 365 jours et ne sauvegarde jamais la clé de signature de l’autorité. Pour renouveler le certificat ou changer d’IP, repartez dans une extraction neuve avec votre `secrets.yaml`, recommencez les étapes et retirez l’ancienne autorité GranulO du téléphone une fois la nouvelle connexion vérifiée. Aucune autorité n’est installée automatiquement.

## Utiliser ses propres certificats HTTPS

Cette option s’adresse aux utilisateurs qui gèrent déjà des certificats locaux. Le serveur [HTTPS d’Espressif](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/api-reference/protocols/esp_https_server.html) remplace le serveur HTTP, y compris pendant le secours. Le serveur n’ouvre aucun port HTTP de repli.

1. Préparez une identité **unique pour cette carte**. À côté de `installer.py`, placez le certificat serveur PEM dans `granulo.pem` et sa clé privée EC P-256 non chiffrée dans `granulo-key.pem`. Le serveur attend le certificat de la carte en premier, suivi des éventuels intermédiaires. Le certificat doit autoriser l’usage serveur TLS et couvrir les deux adresses dans les noms alternatifs (SAN), avec le DNS `granulo.local` et l’IP `192.168.4.1`. Pour un nom personnalisé, adaptez le DNS. Ajoutez l’IP domestique uniquement si elle est réservée et que vous souhaitez l’utiliser.
2. Vérifiez que le téléphone reconnaît l’autorité émettrice **avant** de changer le programme. Ne passez jamais outre une alerte de certificat. Si vous n’administrez pas cette autorité, restez sur le mode habituel.
3. Compilez sans écrire sur la carte avec l’une des commandes ci-dessous. Sur macOS ou Linux, remplacez `py -3` par `python3`.

   ```sh
   py -3 installer.py --https --compiler
   py -3 installer.py --ha --https --compiler
   ```

4. Pour installer sur la carte de test, reprenez la commande choisie sans `--compiler` et suivez [l’installation USB](../README.md). Conservez **`--https` à chaque mise à jour**. Le double-clic sur `Installer.cmd` utilise le mode HTTP par défaut. Pour ESPHome Device Builder, réglez `granulo_https` sur `"true"` dans les substitutions de `commun.yaml` et placez les deux fichiers PEM à côté du profil.
5. En autonome, configurez le Wi-Fi via `https://192.168.4.1/wifi` dans les cinq minutes. De retour sur le Wi-Fi de la maison, ouvrez `https://granulo.local/`. Utilisez le compte de consultation, puis **Installer GranulO** dès que le navigateur le propose.

### Exemple pour un environnement de développement

Si vous utilisez déjà [mkcert et sa propre autorité locale](https://github.com/FiloSottile/mkcert#mobile-devices), la commande suivante crée les deux fichiers dans le dossier courant. Partez d’un dossier sans fichiers PEM existants pour éviter de les remplacer.

```sh
mkcert -ecdsa -cert-file granulo.pem -key-file granulo-key.pem granulo.local 192.168.4.1
```

Une autorité approuvée par le téléphone peut certifier d’autres sites. Suivez les consignes de votre administrateur pour la confiance et son retrait. Seul le certificat **public** de l’autorité peut être transmis au téléphone. Ne copiez jamais sa clé privée sur la carte ou le téléphone. Conservez les fichiers de la carte, le dossier de compilation et le firmware hors de tout partage. La clé privée de la carte est intégrée au programme compilé.

## Vérifier l’installation

- **[Android avec Chrome](https://support.google.com/chrome/answer/9658361?hl=fr&co=GENIE.Platform%3DAndroid)**. Acceptez l’invitation, ou utilisez le menu de Chrome pour ajouter l’application à l’écran d’accueil. Si seule la création d’un raccourci est proposée, vérifiez l’URL, le certificat et que vous êtes hors navigation privée.
- **[iPhone avec Safari](https://support.apple.com/fr-fr/guide/iphone/iph42ab2f3a7/ios)**. Touchez **Partager**, puis **Sur l’écran d’accueil**. Activez **Ouvrir comme app web** si proposé et touchez **Ajouter**.
- Ouvrez l’icône. Le navigateur peut demander à nouveau le compte de consultation. Vérifiez la mention **Lecture seule** et la mise à jour du niveau après une mise en veille.
- Fermez l’application, coupez le Wi-Fi et rouvrez-la. Une fois le service worker actif, la page **Carte inaccessible** propose **Réessayer**. Rétablissez le Wi-Fi et vérifiez le retour des mesures. Aucune ancienne jauge ne doit apparaître à la place du message.

Avant l’expiration du certificat, renouvelez-le et recompilez avec `--https`. En cas de certificat expiré ou d’accès perdu, utilisez l’USB. Pour revenir au mode HTTP, utilisez les sources par défaut sans `--https`, puis recréez le raccourci avec l’adresse HTTP. [Essais matériels restant à réaliser](securite.md#essais-matériels-à-réaliser).
