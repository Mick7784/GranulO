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

## Préparer HTTPS sur une carte de test

Cette option s’adresse aux utilisateurs qui gèrent déjà des certificats locaux. Le serveur [HTTPS d’Espressif](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/api-reference/protocols/esp_https_server.html) remplace le serveur HTTP, y compris pendant le secours. Le serveur n’ouvre aucun port HTTP de repli.

1. Préparez une identité **unique pour cette carte**. À côté de `installer.py`, placez le certificat serveur PEM dans `granulo.pem` et sa clé privée EC P-256 non chiffrée dans `granulo-key.pem`. Le serveur attend le certificat de la carte en premier, suivi des éventuels intermédiaires. Le certificat doit autoriser l’usage serveur TLS et couvrir les deux adresses dans les noms alternatifs (SAN), avec le DNS `granulo.local` et l’IP `192.168.4.1`. Pour un nom personnalisé, adaptez le DNS. Ajoutez l’IP domestique uniquement si elle est réservée et que vous souhaitez l’utiliser.
2. Vérifiez que le téléphone reconnaît l’autorité émettrice **avant** de changer le programme. Ne passez jamais outre une alerte de certificat. Si vous n’administrez pas cette autorité, restez sur le mode habituel.
3. Compilez sans écrire sur la carte avec l’une des commandes ci-dessous. Sur macOS ou Linux, remplacez `py -3` par `python3`.

   ```sh
   py -3 installer.py --https --compiler
   py -3 installer.py --ha --https --compiler
   ```

4. Pour installer sur la carte de test, reprenez la commande choisie sans `--compiler` et suivez [l’installation USB](../README.md). Conservez **`--https` à chaque mise à jour**. Le double-clic sur `Installer.cmd` utilise le mode HTTP par défaut. Pour ESPHome Device Builder, réglez `granulo_https` sur `"true"` dans les substitutions de `commun.yaml` et placez les deux fichiers PEM à côté du profil.
5. En autonome, configurez le Wi-Fi via `https://192.168.4.1/wifi` dans les cinq minutes. De retour sur le Wi-Fi de la maison, ouvrez `https://granulo.local/`. Utilisez le compte de consultation, puis **Ajouter à mon téléphone**.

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

Avant l’expiration du certificat, renouvelez-le et recompilez avec `--https`. En cas de certificat expiré ou d’accès perdu, utilisez l’USB. Pour revenir au mode HTTP, utilisez les sources par défaut sans `--https`, puis recréez le raccourci avec l’adresse HTTP. [Essais matériels restant à réaliser](securite.md#vérifications-avant-diffusion-stable).
