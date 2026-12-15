"""Assemble Couvercle-XIAO-C6.3mf : couvercle noir + inscriptions blanches (un seul objet, deux parties)."""
from pathlib import Path
import sys
import zipfile

ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI.parent))
from plateau_bicolore import lire_stl, maillage_xml  # noqa: E402

couv, insc = (lire_stl(ICI / "stl" / f"{n}.stl") for n in ("couvercle_xiao_c6", "inscriptions_xiao_c6"))
modele = (
    '<?xml version="1.0" encoding="UTF-8"?>'
    '<model unit="millimeter" xml:lang="fr-FR" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">'
    '<metadata name="Title">DomotiK GranulO - couvercle XIAO ESP32-C6</metadata><resources>'
    '<basematerials id="1"><base name="Noir" displaycolor="#1A1A1AFF"/><base name="Blanc" displaycolor="#F4F4F4FF"/></basematerials>'
    + maillage_xml(2, "Couvercle", *couv, 0) + maillage_xml(3, "Inscriptions", *insc, 1)
    + '<object id="4" name="Couvercle XIAO C6" type="model"><components><component objectid="2"/><component objectid="3"/></components></object>'
    '</resources><build><item objectid="4"/></build></model>')
with zipfile.ZipFile(ICI.parent / "Plateau-DK.3mf") as ref, \
     zipfile.ZipFile(ICI / "Couvercle-XIAO-C6.3mf", "w", zipfile.ZIP_DEFLATED) as z:
    for n in ("[Content_Types].xml", "_rels/.rels"):
        z.writestr(n, ref.read(n))
    z.writestr("3D/3dmodel.model", modele)
print("Couvercle-XIAO-C6.3mf :", len(couv[1]), "+", len(insc[1]), "triangles")
