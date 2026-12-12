"""Assemble le plateau bicolore Plateau-DK.3mf à partir des STL exportés par OpenSCAD.

Python 3 seul, sans dépendance :  python plateau_bicolore.py
- Socle : noir.
- Couvercle : UN objet en deux parties, « Couvercle » (noir) + « Inscriptions » (blanc),
  déjà en place l'une dans l'autre. Dans le trancheur, attribuer le filament blanc
  à la partie « Inscriptions » si la couleur n'est pas reprise automatiquement.
"""
from pathlib import Path
import zipfile

ICI = Path(__file__).resolve().parent
ECART = 8.0  # mm entre le socle et le couvercle sur le plateau


def lire_stl(chemin):
    """STL ASCII -> (sommets, triangles) avec sommets fusionnés."""
    sommets, index, tris, courant = [], {}, [], []
    for ligne in chemin.read_text(encoding="ascii").splitlines():
        mots = ligne.split()
        if mots and mots[0] == "vertex":
            cle = tuple(round(float(v), 5) for v in mots[1:4])
            if cle not in index:
                index[cle] = len(sommets)
                sommets.append(cle)
            courant.append(index[cle])
            if len(courant) == 3:
                if len(set(courant)) == 3:
                    tris.append(tuple(courant))
                courant = []
    return sommets, tris


def maillage_xml(id_, nom, sommets, tris, couleur):
    v = "".join(f'<vertex x="{x:g}" y="{y:g}" z="{z:g}"/>' for x, y, z in sommets)
    t = "".join(f'<triangle v1="{a}" v2="{b}" v3="{c}"/>' for a, b, c in tris)
    return (f'<object id="{id_}" name="{nom}" type="model" pid="1" pindex="{couleur}">'
            f'<mesh><vertices>{v}</vertices><triangles>{t}</triangles></mesh></object>')


def main():
    socle = lire_stl(ICI / "stl" / "socle.stl")
    couv = lire_stl(ICI / "stl" / "couvercle.stl")
    insc = lire_stl(ICI / "stl" / "inscriptions.stl")
    largeur = max(x for x, _, _ in socle[0]) - min(x for x, _, _ in socle[0])
    modele = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<model unit="millimeter" xml:lang="fr-FR" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">'
        '<metadata name="Title">DomotiK Pellet Level - boitier Compact</metadata>'
        '<resources>'
        '<basematerials id="1"><base name="Noir" displaycolor="#1A1A1AFF"/><base name="Blanc" displaycolor="#F4F4F4FF"/></basematerials>'
        + maillage_xml(2, "Socle", *socle, 0)
        + maillage_xml(3, "Couvercle", *couv, 0)
        + maillage_xml(4, "Inscriptions", *insc, 1)
        + '<object id="5" name="Couvercle bicolore" type="model"><components>'
          '<component objectid="3"/><component objectid="4"/></components></object>'
        '</resources><build>'
        '<item objectid="2"/>'
        f'<item objectid="5" transform="1 0 0 0 1 0 0 0 1 {largeur + ECART:g} 0 0"/>'
        '</build></model>')
    types = ('<?xml version="1.0" encoding="UTF-8"?>'
             '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
             '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
             '<Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>')
    rels = ('<?xml version="1.0" encoding="UTF-8"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Target="/3D/3dmodel.model" Id="rel0" '
            'Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>')
    with zipfile.ZipFile(ICI / "Plateau-DK.3mf", "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", types)
        z.writestr("_rels/.rels", rels)
        z.writestr("3D/3dmodel.model", modele)
    print("Plateau-DK.3mf :", len(socle[1]), "+", len(couv[1]), "+", len(insc[1]), "triangles")


if __name__ == "__main__":
    main()
