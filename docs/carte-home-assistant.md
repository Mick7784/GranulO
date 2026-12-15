# 📊 La carte GranulO pour Home Assistant

[Guide principal](../README.md) · [Version Zigbee](zigbee.md) · [Version Wi-Fi avec Home Assistant](home-assistant.md)

**Votre trémie, en un coup d’œil.** La carte montre le niveau, les kilos restants et ce qu’il faut verser pour faire le plein. Elle fonctionne avec les versions Zigbee et Wi-Fi.

![La carte GranulO avec un niveau correct, un niveau bas et ses réglages ouverts. Valeurs d’exemple.](images/carte-ha.webp)

## Installer la carte

1. Téléchargez [**granulo-card.js**](https://raw.githubusercontent.com/Mick7784/GranulO/main/carte-ha/granulo-card.js). Si le navigateur affiche du texte, faites un clic droit, puis **Enregistrer sous**.
2. Copiez le fichier dans le dossier `www` de Home Assistant, à côté de `configuration.yaml`. Les modules **File editor** ou **Samba share** permettent d’y accéder. Si vous venez de créer ce dossier, redémarrez Home Assistant.
3. Ouvrez **Paramètres** → **Tableaux de bord** → menu **⋮** → **Ressources**, puis ajoutez :
   - URL : `/local/granulo-card.js?v=1.0.0`
   - Type : **Module JavaScript**
4. Rechargez la page avec **Ctrl + F5**. Sur le téléphone, fermez et rouvrez l’application.
5. Modifiez un tableau de bord, choisissez **Ajouter une carte** et cherchez **GranulO**.

**Vous ne voyez pas Ressources ?** Activez le **mode avancé** dans votre profil Home Assistant.

La carte trouve votre capteur toute seule. Si vous en avez plusieurs, choisissez-le dans la liste.

## Ce que disent les couleurs

| Couleur | Signification |
|---|---|
| 🟢 Vert | Le niveau est correct. |
| 🟠 Orange | À surveiller : le niveau est sous le double de votre seuil. |
| 🔴 Rouge | Niveau bas. Pensez à remettre des granulés. |
| 🟣 Violet | Le capteur ne mesure plus. La carte garde le dernier niveau connu. |
| ⚫ Gris | GranulO est hors ligne. |

Sur la courbe, un point orange marque un remplissage. Un trou signale une absence de mesure.

## Régler et calibrer

Dépliez **Réglages** pour changer la capacité utile et le seuil, ou pour calibrer le vide et le plein. La calibration demande toujours une confirmation, car elle remplace la valeur précédente. Suivez les mêmes étapes que dans le [guide de réglage](../README.md#regler).

## Les options

L’éditeur visuel suffit. En YAML, cela donne :

```yaml
type: custom:granulo-card
device: identifiant_de_votre_appareil
name: Ma trémie
show_history: true
show_autonomy: true
show_settings: true
days: 1
```

Toutes les options sont facultatives. Mettez `days: 7` pour ouvrir la carte sur la courbe de 7 jours. Avec `show_settings: false`, les réglages et la calibration disparaissent de la carte, mais ils restent accessibles sur la page de l’appareil.

## Bon à savoir

- **Ce qui a été essayé :** la version Zigbee avec un vrai capteur, la version Wi-Fi avec des valeurs simulées.
- **L’autonomie est une estimation.** Elle suit ce que le poêle a brûlé sur les dernières 24 heures, pauses comprises. Elle apparaît après six heures de mesures et au moins 0,5 kg brûlé.
- **La réserve n’est pas comptée** dans les kilos affichés. Elle est dessinée en gris au fond de la trémie.
- **La courbe de 7 jours se remplit peu à peu** après l’installation.
- **Vos entités ont été renommées ?** La carte les reconnaît à la fin de leur nom, par exemple « Niveau pellets ». Gardez cette fin de nom.

## Mettre à jour

Remplacez le fichier, puis changez le numéro à la fin de l’URL dans **Ressources**, par exemple `?v=1.0.1`. Sinon, le navigateur garde l’ancienne carte en mémoire.
