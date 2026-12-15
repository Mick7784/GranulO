# Boîtier Compact · ESP32-C3 Super Mini, version Wi-Fi

[GranulO by DomotiK Studio](../README.md) · [Historique des versions](../CHANGELOG.md)

[**Télécharger Plateau-DK.3mf**](https://raw.githubusercontent.com/Mick7784/GranulO/main/boitier/Plateau-DK.3mf) · [Boîtier du capteur TOF400C](../boitier-capteur/README.md) · [**Couvercle XIAO ESP32C6, version Zigbee**](xiao-c6/README.md)

<img src="compact.png" alt="Rendu du modèle 3MF, couvercle bicolore à gauche et intérieur du socle à droite" width="650">

Le Compact mesure environ **26,4 × 48,5 × 11,9 mm** une fois fermé. Il est prévu pour un ESP32-C3 Super Mini de **18,2 × 23,1 mm**, des fils soudés directement à la carte, une gaine de 5 mm et quatre aimants de 6 mm de diamètre et 2,6 mm d’épaisseur. La prise USB-C, les touches et la LED peuvent varier selon les fabricants.

## Choisir les fichiers

- **Deux couleurs** — Ouvrez [Plateau-DK.3mf](Plateau-DK.3mf) dans votre logiciel de préparation, par exemple [PrusaSlicer](https://www.prusa3d.com/fr/p/prusaslicer/). Le plateau réunit deux objets, le **Socle** et le **Couvercle bicolore**. Dépliez le couvercle dans la liste des objets pour voir les parties **Couvercle** et **Inscriptions**. Affectez le noir au socle et au couvercle, le blanc aux inscriptions.
- **Une couleur** — Utilisez [socle.stl](stl/socle.stl) et [couvercle.stl](stl/couvercle.stl) seuls. Le couvercle est plein, sans marquage gravé.
- **Essai rapide** — Imprimez d’abord [test_usb.stl](stl/test_usb.stl). Cette découpe vous permet de vérifier que la prise USB-C entre à fond dans la façade et que les deux pièces ferment sans forcer.

## Préparer l’impression

1. Choisissez votre imprimante et le profil PETG adapté au filament. Gardez l’échelle à 100 % et les unités en millimètres. Le 3MF contient les formes et les couleurs. Vérifiez vos paramètres avant de lancer l’impression.
2. Pour une buse de 0,4 mm, partez sur des couches de 0,16 mm, une première couche de 0,15 mm, 3 ou 4 périmètres et 25 % de remplissage gyroïde, sans supports.
3. Gardez le socle à plat sur le dos et le couvercle **face décorée contre le plateau**. Le rendu ci-dessus montre la face visible après impression.
4. Cliquez sur **Découper** ou **Trancher**, puis vérifiez les premières couches dans l’aperçu. Le logo DK et les mentions RST et BOOT doivent ressortir en blanc sur fond noir. Les deux couleurs partagent les mêmes couches sur environ 1 mm. Un seul changement de filament en cours d’impression ne suffit pas.
5. Si les marquages disparaissent, importez [couvercle.stl](stl/couvercle.stl) et [inscriptions.stl](stl/inscriptions.stl) ensemble comme un objet à deux parties. Placez les inscriptions en dernier dans la liste et vérifiez à nouveau l’aperçu.

## Assembler le Compact

1. Débranchez le câble USB. Faites un premier montage sans colle. Les soudures côté marquages doivent dépasser de moins de 1,6 mm sous la carte. Vérifiez qu’aucune partie métallique ne vient toucher les aimants.
2. Si vous utilisez les quatre aimants, fixez-les dans les logements du socle avec une colle compatible et laissez-la durcir selon sa notice. Gardez les petits aimants hors de portée des enfants.
3. Posez le couvercle à l’envers. Présentez la carte composants contre le couvercle, engagez la prise USB-C dans la façade puis abaissez l’arrière contre la butée. Pour maintenir la carte sur les rails du socle, utilisez au besoin un adhésif double face très fin, au plus 0,2 mm.
4. Rangez les fils dans les couloirs latéraux, à l’écart des boutons et de l’antenne. Laissez une boucle souple derrière la carte. Posez la gaine dans la gorge nervurée en la faisant dépasser d’environ 2 mm vers l’intérieur.
5. Présentez l’ensemble sur le socle, façade USB face à son encoche. Vérifiez que les fils restent à l’intérieur puis enclenchez les trois paires de clips. Contrôlez le retour des touches, la prise USB et le passage du câble.
6. Rebranchez sur la table. Vérifiez le signal dans **Configuration**. Le boîtier doit rester dans une zone froide et sèche. Vérifiez la tenue avec les câbles branchés.

## Adapter le modèle

Le fichier [boitier.scad](boitier.scad) utilise [logo_dk.scad](logo_dk.scad). Ouvrez-les depuis le même dossier avec [OpenSCAD](https://openscad.org/downloads.html). Le paramètre `part` permet de choisir la vue ou la pièce à exporter. Les dimensions sont en millimètres. Sur une copie de travail, exportez les trois STL en ASCII vers `stl`, puis lancez `python plateau_bicolore.py` pour recréer le 3MF. Le script remplace le plateau de cette copie.

[Retour au guide](../README.md) · [Licence non commerciale](../LICENSE)
