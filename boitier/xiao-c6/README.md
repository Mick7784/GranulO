# Couvercle XIAO ESP32C6 · version Zigbee

[GranulO by DomotiK Studio](../../README.md) · [Référence Zigbee](../../docs/zigbee.md) · [Boîtier Compact](../README.md)

[**Télécharger Couvercle-XIAO-C6.3mf**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier/xiao-c6/Couvercle-XIAO-C6.3mf) · [**Télécharger le socle STL**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier/stl/socle.stl)

<img src="couvercle.png" alt="Vue éclatée du couvercle marqué B et R, de la carte XIAO et du socle" width="600">

Ce couvercle se clipse sur le **même socle** que le [Compact ESP32-C3](../README.md). Si vous avez déjà imprimé ce socle, seul le couvercle est à refaire. Le [boîtier du capteur](../../boitier-capteur/README.md) ne change pas.

## Choisir les fichiers

- **Deux couleurs** — [Couvercle-XIAO-C6.3mf](Couvercle-XIAO-C6.3mf) contient un objet en deux parties, **Couvercle** en noir et **Inscriptions** en blanc.
- **Une couleur** — Imprimez seulement [couvercle_xiao_c6.stl](stl/couvercle_xiao_c6.stl). Le couvercle est plein, sans marquage gravé.
- **Socle** — [socle.stl](../stl/socle.stl), commun aux deux cartes.

## Imprimer avec une buse de 0,4 mm

1. Posez la face décorée contre le plateau, **sans support**.
2. Utilisez une première couche de 0,2 mm puis des couches de 0,16 mm, avec 3 parois et le générateur **Arachne** si votre logiciel le propose.
3. Réglez la compensation du pied d’éléphant autour de 0,15 mm. Sinon, les fentes des boutons, larges de 0,55 mm, peuvent se souder.
4. Préférez le **PETG**. Le PLA ramollit vers 55 à 60 °C et convient seulement à un endroit qui reste tiède.

## Assembler

1. Débranchez l’USB. Insérez les fils **par le dos de la carte** et soudez-les **côté composants**, à l’inverse de l’ESP32-C3. Rabattez-les vers l’extérieur. Côté antenne, gardez-les le long de la paroi.
2. Posez le couvercle à l’envers. Engagez la prise USB-C dans la façade, composants vers le bas, puis posez l’arrière dans le berceau.
3. Placez la gaine dans son logement et rangez les fils le long des bords.
4. Posez le socle par-dessus, à plat, jusqu’aux six clics. Retournez le boîtier une fois fermé.
5. Appuyez sur **B** (BOOT) et **R** (RESET) pour vérifier que les touches reviennent bien.

La carte tient sans adhésif entre les rails du socle et les appuis du couvercle.

## Adapter le modèle

[couvercle_xiao_c6.scad](couvercle_xiao_c6.scad) reprend le socle de [boitier.scad](../boitier.scad). Gardez la structure des dossiers. Les cotes de la carte viennent du plan publié par Seeed, sauf la hauteur du blindage, estimée sur photo.

| Problème | Paramètre |
|---|---|
| Carte trop serrée ou mobile à l’arrière | `c_side_clr`, 0,15 par défaut. Essayez 0,25 ou 0,10. |
| Bouton qui ne déclenche pas ou reste enfoncé | `x_btn_h`, plus ou moins 0,1 à 0,2 |
| Prise USB trop haute ou trop basse | `x_t`, l’épaisseur du circuit, 1,2 par défaut |
| Adhésif sous la carte | `x_tape`, son épaisseur |

Dans OpenSCAD, réglez `vue` sur `couvercle` puis `inscriptions` et exportez chaque pièce en STL ASCII dans `stl`. Lancez ensuite `python plateau_couvercle.py` pour recréer le 3MF.

[Retour au guide](../../README.md) · [Licence non commerciale](../../LICENSE)
