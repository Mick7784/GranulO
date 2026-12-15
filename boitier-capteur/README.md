# Boîtier du capteur · TOF400C avec VL53L1X

[GranulO by DomotiK Studio](../README.md) · [Historique des versions](../CHANGELOG.md)

[**Télécharger le socle STL**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier-capteur/socle.stl) · [**Télécharger le capot STL**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier-capteur/capot.stl) · [Boîtier pour l’ESP32-C3](../boitier/README.md)

<img src="capteur.png" alt="Rendu des deux STL du capteur, capot à fenêtre ovale à gauche et socle à deux logements d’aimants à droite" width="650">

Ce boîtier mesure environ **26,3 × 40,2 × 7 mm** une fois fermé. Il a été conçu pour le module **TOF400C** de 20 × 12,2 mm avec deux trous de fixation espacés de 16,4 mm. Vérifiez vos dimensions avant l’impression. Les cartes équipées d’un VL53L1X n’ont pas toutes la même forme.

**Module à vérifier avant impression** — [dixfedy TOF400C avec VL53L1X](https://link.amazon/B01oUf8Sp).

## Imprimer les deux pièces

1. Dans le dossier `boitier-capteur` du ZIP, ouvrez [socle.stl](socle.stl) et [capot.stl](capot.stl) dans votre logiciel de préparation, par exemple [PrusaSlicer](https://www.prusa3d.com/fr/p/prusaslicer/). Gardez les deux pièces distinctes, en millimètres et à 100 %.
2. Le **socle** se pose dos à plat, les deux logements ronds vers le haut. Le **capot** s’imprime face extérieure contre le plateau, les deux petits tétons vers le haut. Les STL sont déjà orientés.
3. Sélectionnez le profil PETG adapté à votre matériel. Essayez des couches de 0,2 mm et trois périmètres, sans supports. Vérifiez que la fenêtre ovale et le passage du câble restent dégagés dans l’aperçu.

## Installer le capteur

Avant de souder, [mesurez la longueur des cinq fils sur votre poêle](../README.md#longueur-fils). Prévoyez assez de jeu pour ouvrir le couvercle et décrocher le boîtier sans tirer sur les soudures.

1. Débranchez l’USB. Vérifiez le schéma des cinq fils, [ESP32-C3](../docs/images/cablage.svg) ou [XIAO ESP32C6](../docs/images/cablage-xiao-c6.svg). Sur le TOF400C, **les fils entrent côté laser et les soudures se font côté marquages**. Laissez INT libre.
2. Faites un essai à blanc. Posez la carte dans le socle **laser vers le haut**, soudures côté fond et rangée de fils vers la sortie du câble. Vérifiez que la carte repose sans contrainte et qu’aucune soudure ne bute contre le fond.
3. Si vous utilisez les deux aimants de **Ø 6 × 2,6 mm**, retirez la carte puis fixez les aimants dans les logements ronds aux extrémités. Laissez durcir la colle avant de replacer la carte. Gardez les aimants hors de portée des enfants.
4. Faites passer les cinq fils le long du bord, à l’écart de la lentille. Logez la gaine d’environ 4 mm de diamètre dans la gorge nervurée. Retirez le film de transport s’il y en a un.
5. Alignez les deux tétons du capot avec les trous de la carte. La lentille doit apparaître au centre de la fenêtre. Clipsez sans forcer. N’ajoutez pas de vitre devant l’optique.
6. Recommencez le test au carton décrit dans le [guide principal](../README.md). Si la mesure change après fermeture, vérifiez l’alignement de la fenêtre et le passage des fils.

## Positionner et retirer le boîtier

Si le fabricant autorise le montage, utilisez les deux aimants pour déplacer le boîtier sous le couvercle en acier. **Couvercle fermé, la fenêtre doit viser à la verticale la zone où la vis sans fin prélève les granulés.** Vérifiez que le boîtier ne risque pas de glisser ou de tomber. Consultez le [schéma de positionnement](../README.md#position-capteur) et les [précautions de passage du câble](../README.md#passage-cable).

Pour le nettoyage, poêle froid et alimentations débranchées, décrochez le boîtier en le tenant par les côtés. Les aimants restent dans le socle. Replacez le capteur au même endroit pour conserver la visée utilisée lors de la calibration.

[Retour au guide](../README.md) · [Licence non commerciale](../LICENSE)
