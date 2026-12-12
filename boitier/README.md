# Boîtier DomotiK pour ESP32-C3 Super Mini

Ce boîtier facultatif accueille la carte et le départ du câble. Le capteur reste séparé. Il est possible de faire tous les essais sur table sans imprimante 3D.

<img src="Apercu-DK.png" alt="Modèle 3D du boîtier DomotiK avec son socle et son couvercle" width="650">

## Vérifier les dimensions

Le modèle fermé mesure **23 × 38 × 18 mm**. Il a été dessiné pour un circuit de **18,2 × 23,1 mm**, un faisceau de 5 mm et quatre logements d’aimants de 6 mm de diamètre pour des disques de 2,6 mm d’épaisseur. Les clones de Super Mini peuvent avoir des boutons et un port USB décalés. La position des touches et les jeux de fermeture sont à tester sur votre exemplaire.

## Imprimer et assembler

1. Téléchargez le projet complet et extrayez le ZIP. Dans le dossier `boitier`, ouvrez [Socle-DK.stl](Socle-DK.stl) et [Couvercle-DK.stl](Couvercle-DK.stl) dans votre logiciel de préparation, par exemple [PrusaSlicer](https://www.prusa3d.com/fr/page/prusaslicer_424/).
2. Gardez les dimensions en millimètres et l’échelle à 100 %. Les pièces sont orientées pour l’impression. Choisissez le profil de votre imprimante et du PETG utilisé. Vérifiez l’aperçu couche par couche, en particulier les languettes des boutons. Faites un premier essai à blanc.
3. Carte débranchée, vérifiez que les soudures ne touchent aucune pièce métallique. Si vous utilisez des aimants, maintenez-les solidement dans leurs logements avant d’insérer la carte. Gardez les petits aimants hors de portée des enfants.
4. Présentez le port USB en face de la grande ouverture, puis positionnez le câble dans l’encoche opposée. Posez le couvercle sans forcer. Vérifiez qu’aucun fil ne se pince, que les deux touches reviennent et que la prise USB entre complètement.
5. Contrôlez la tenue du montage et la réception Wi-Fi sur un support froid et stable, à distance du poêle. Le boîtier n’est ni étanche à la poussière ni qualifié pour les surfaces chaudes. Ne comptez pas sur les aimants seuls si une chute est possible.

## Adapter le modèle

Le [fichier STEP](Pellet-Level-DK.step) permet de retoucher les deux pièces dans un logiciel de CAO. Le [script paramétrique](boitier.py) se lance avec Python 3.12 et CadQuery 2.8.0. Modifiez les cotes en tête du script dans une copie du dossier. Son exécution remplace les deux STL et le STEP dans cette copie.

[Retour au guide](../README.md) · [Conditions de réutilisation](../LICENSE)
