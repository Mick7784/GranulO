# Contribuer à GranulO

Un détail manquant dans le guide, une mesure étrange ou une idée pour le boîtier ? Vous pouvez participer avec un compte GitHub gratuit. Pour décrire un problème ou une idée, il suffit de remplir un formulaire.

## Faire une demande

1. Consultez les [demandes existantes](https://github.com/Mick7784/GranulO/issues?q=is%3Aissue). Si la vôtre existe, ajoutez un commentaire avec ce que vous avez constaté.
2. Choisissez **[Signaler un problème](https://github.com/Mick7784/GranulO/issues/new?template=bug.yml)** ou **[Proposer une amélioration](https://github.com/Mick7784/GranulO/issues/new?template=suggestion.yml)**.
3. Donnez un titre précis, par exemple « La distance reste fixe après le test au carton ». Remplissez le formulaire et cliquez sur **Create** ou **Créer**.
4. Suivez les réponses sur la page de votre demande. Si une solution fonctionne chez vous, indiquez-le en commentaire.

**Tout ce que vous publiez est visible par tous.** Masquez les noms de réseaux, les adresses et les identifiants. Ne joignez jamais `secrets.yaml`, un fichier `.bin`, le dossier `.esphome` ou un journal complet. Relisez aussi le contenu des captures.

## Proposer une modification

Pour un changement important, décrivez d’abord votre idée pour qu’on puisse discuter du besoin. Pour corriger une phrase, vous pouvez passer directement à la modification.

1. Ouvrez le fichier sur [GitHub](https://github.com/Mick7784/GranulO) et cliquez sur le crayon **Edit this file**. Si GitHub propose **Fork**, acceptez pour créer votre copie personnelle.
2. Modifiez le texte ou le code dans votre copie. Pour plusieurs fichiers, travaillez sur la même branche. Une branche permet de regrouper vos changements.
3. Prévisualisez le résultat avec **Preview**. Enregistrez avec **Commit changes** et une courte description.
4. Cliquez sur **Compare & pull request** ou **Contribute → Open pull request**. Vérifiez que la destination est `Mick7784/GranulO`, branche `main`.
5. Relisez **Files changed**, indiquez comment vérifier le résultat et complétez le modèle. Ajoutez le numéro de la demande associée si elle existe. Cliquez sur **Create pull request**.

Une *pull request* est une proposition de modification. Si des corrections sont demandées, ajoutez-les sur la même branche. La proposition et ses tests se mettent à jour automatiquement.

## Quels essais faire ?

| Modification | Vérification utile |
|---|---|
| Guide ou illustration | Vérifiez les liens, l’affichage des images et les étapes modifiées. |
| Page du capteur | Ouvrez `apercu.html` avec `pellet.js` dans le même dossier. Testez le niveau normal, le seuil bas et la réserve. |
| ESPHome ou assistant USB | Consultez les [essais sans carte](docs/technique.md#vérifier-sans-écrire-sur-une-carte). Précisez le profil et le matériel réellement testés. |
| Boîtier | Indiquez les dimensions modifiées, les pièces compatibles et si vous avez imprimé ou simplement prévisualisé le modèle. |

GitHub Actions teste l’assistant et l’interface, compile les deux profils Wi-Fi avec des accès fictifs en HTTP et HTTPS, compile la version Zigbee et construit séparément les deux firmwares publics sans accès préconfigurés. Lors de votre première contribution, le lancement peut attendre une validation. Les contrôles sont visibles dans **Checks**. Ils ne vérifient ni le câblage ni le fonctionnement sur un poêle. Le [guide de publication](docs/publication.md) explique comment reproduire le lot et publier une version.

## Après la proposition

DomotiK examine les modifications, peut demander des ajustements puis décide de les intégrer ou de fermer la proposition. Une modification intégrée à `main` figure dans la version en développement. La [dernière version stable](https://github.com/Mick7784/GranulO/releases/latest) reste disponible jusqu’à la publication suivante.

Proposez uniquement des éléments que vous avez le droit de partager. Vos contributions originales suivent la [licence non commerciale de GranulO](LICENSE). Pour les éléments de tiers, indiquez la source et la licence. La vente et la revente des réalisations couvertes restent interdites.

[Retour au guide](README.md) · [Historique des versions](CHANGELOG.md)
