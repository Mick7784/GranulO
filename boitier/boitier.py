"""Boîtier DomotiK pour carte ESP32-C3 Super Mini câblée.

Python 3.12, CadQuery 2.8.0. Lancer python boitier.py depuis un terminal.
Les longueurs sont en mm. Origine au coin avant gauche du dos, USB vers -Y.
Le STEP contient les deux pièces assemblées, les STL sont orientés sur le plateau.
"""
from pathlib import Path
from math import cos, sin, pi
import cadquery as cq

OUT = Path(__file__).resolve().parent
W, L, H = 23.0, 38.0, 18.0
WALL, JOIN = 1.6, 12.0
PCB_W, PCB_L = 18.2, 23.1
BOARD_Z, FRONT = 6.4, 1.8
BOARD_T = 1.2                 # hypothèse de départ, épaisseur réelle à vérifier
HOLD_Z = BOARD_Z + 1.85       # bord de carte admis jusqu'à 1,85 mm
SWITCH_H = 2.0                # du dessus du PCB au sommet de la touche
BUTTON_GAP = 0.35
BUTTON_X = (8.4, 14.7)
BUTTON_Y = 10.6
LED_X, LED_Y = 6.35, 13.7
MAGNET_D, MAGNET_H = 6.0, 2.6
CABLE_D = 5.0
CLIP_Y = (9.5, L - 8.5)
CLIP_OVERLAP = 0.40
MID = W / 2
REAR = FRONT + PCB_L
SIDE = (W - PCB_W) / 2
ROOF = H - WALL


def block(x0, x1, y0, y1, z0, z1):
    return cq.Solid.makeBox(x1-x0, y1-y0, z1-z0, (x0,y0,z0))


def disc(x, y, radius, z0, z1):
    return cq.Solid.makeCylinder(radius, z1-z0, (x,y,z0))


def rounded_shell_blank(inset, z0, z1, end=None):
    solid = (cq.Workplane("XY", origin=(MID,L/2,z0))
             .rect(W-2*inset,L-2*inset).extrude(z1-z0)
             .edges("|Z").fillet(3-inset))
    if end:
        solid = solid.faces(end).edges().chamfer(0.45)
    return solid.val()


def pair(shape):
    return [shape, shape.mirror("YZ",(MID,0,0))]


def join(body, shapes):
    return body.fuse(*shapes).clean()


def cable_cut():
    return cq.Solid.makeCylinder(CABLE_D/2+0.25, 6, (MID,L-5,JOIN),(0,1,0))


def collar(z0,z1):
    return block(MID-4.3,MID+4.3,L-3.5,L-1.4,z0,z1)


def base():
    body = rounded_shell_blank(0,0,JOIN,"<Z").cut(rounded_shell_blank(WALL,WALL,JOIN+1))
    additions = [collar(6.7,JOIN)]
    cuts = [block(MID-6.6,MID+6.6,-1,2.1,5.5,JOIN+1), cable_cut()]
    # Raccord en pente sous la portée de la gaine, imprimable depuis le fond.
    ramp = (cq.Workplane("YZ",origin=(MID-4.3,0,0))
            .polyline([(L-1.4,4.6),(L-3.5,6.7),(L-1.4,6.7)])
            .close().extrude(8.6).val())
    additions.append(ramp)
    for y in (6,L-6):
        # Les petits raccords évitent une fente de 0,2 mm entre plot et paroi.
        boss_height = 0.6 + MAGNET_H + 0.2
        additions += pair(disc(6,y,4.2,1.4,boss_height))
        additions += pair(block(1.4,3.0,y-1.7,y+1.7,1.4,3.4))
        y0, y1 = (1.4,3.0) if y == 6 else (L-3.0,L-1.4)
        additions += pair(block(4.3,7.7,y0,y1,1.4,3.4))
        cuts += pair(disc(6,y,(MAGNET_D+0.4)/2,0.6,boss_height+0.5))
    # Appuis en retrait des rangées de soudures, butées contre le chant arrière.
    additions += pair(block(9.05,10.95,7.9,10.5,1.4,BOARD_Z))
    additions += pair(block(5.8,8.2,REAR-2.5,REAR+1.5,1.4,BOARD_Z))
    additions += pair(block(5.8,8.2,REAR+0.3,REAR+1.5,BOARD_Z-0.2,8.2))
    for y in (5.5,18.4):
        additions += pair(block(1.4,SIDE-0.30,y-1.3,y+1.3,1.5,8.15))
    # Fenêtres débouchantes : la pointe de chaque languette reste accessible.
    for y in CLIP_Y:
        cuts += pair(block(1.15,2.7,y-2.7,y+2.7,8.35,JOIN+0.5))
        cuts += pair(block(-1,2.7,y-2.35,y+2.35,9.20,10.75))
    return join(body,additions).cut(*cuts).clean()


def snap(y):
    # Poutre de 1,05 mm et deux rampes pour engager et déposer le couvercle.
    tip = 1.15 - CLIP_OVERLAP
    profile = [(1.4,16.6),(2.45,16.6),(2.45,8.8),(1.4,8.8),
               (1.4,9.24),(tip,9.98),(tip,10.15),(1.4,10.80)]
    return (cq.Workplane("XZ",origin=(0,y+2,0)).polyline(profile)
            .close().extrude(4).val())


def tongue_slot(x):
    # Fente en U ouverte côté charnière. Le pont de PETG fait 0,9 mm.
    def u(r):
        return (cq.Workplane("XY",origin=(x,BUTTON_Y,H-2))
                .moveTo(-r,-8.25).lineTo(-r,0)
                .threePointArc((0,r),(r,0)).lineTo(r,-8.25)
                .close().extrude(3).val())
    return u(2.1).cut(u(1.55))


def mark_dk():
    # Tracé de la planche DomotiK, deux profils fermés sur 12 mm de large.
    def point(x,y):
        return MID+(x-144)/24, L-8+(82-y)/24
    def sketch():
        return cq.Workplane("XY",origin=(0,0,H-0.4))
    d = (sketch().moveTo(*point(0,0)).lineTo(*point(93,0))
         .bezier([point(140,0),point(174,34),point(174,82)],includeCurrent=True)
         .bezier([point(174,129),point(140,164),point(93,164)],includeCurrent=True)
         .lineTo(*point(0,164)).lineTo(*point(0,53)).lineTo(*point(22,53))
         .bezier([point(38,53),point(48,64),point(48,81)],includeCurrent=True)
         .lineTo(*point(48,124)).lineTo(*point(87,124))
         .bezier([point(111,124),point(126,105),point(126,82)],includeCurrent=True)
         .bezier([point(126,57),point(109,39),point(83,39)],includeCurrent=True)
         .lineTo(*point(33,39))
         .bezier([point(13,39),point(0,27),point(0,9)],includeCurrent=True)
         .close().extrude(0.7).val())
    k = (sketch().moveTo(*point(181,46)).lineTo(*point(221,6))
         .bezier([point(227,0),point(235,0)],includeCurrent=True)
         .lineTo(*point(288,0)).lineTo(*point(208,84)).lineTo(*point(278,164))
         .lineTo(*point(219,164)).bezier([point(211,164),point(205,157)],includeCurrent=True)
         .lineTo(*point(177,125))
         .bezier([point(192,102),point(193,69),point(181,46)],includeCurrent=True)
         .close().extrude(.7).val())
    return [d,k]


def button_label(word,x):
    letters = cq.Workplane("XY").text(word,3.45,0.6,font="Arial",kind="bold",combine=False)
    shape = cq.Compound.makeCompound(letters.solids().vals()).rotate((0,0,0),(0,0,1),90)
    center = shape.BoundingBox().center
    return shape.translate((x-center.x,7.8-center.y,H-.4))


def lid():
    cover = rounded_shell_blank(0,JOIN,H,">Z").cut(rounded_shell_blank(WALL,JOIN-1,ROOF))
    release = []
    additions = [collar(JOIN,ROOF+0.1)]
    for y in CLIP_Y:
        release += pair(block(.86,2.6,y-2.7,y+2.7,JOIN-.1,ROOF))
        additions += pair(snap(y))
    # Les doigts ne portent que sur les bords, à l'extérieur des pistes câblées.
    for y in (2.98,15.9,21.0):
        additions += pair(block(1.9,SIDE+.55,y-.66,y+.66,HOLD_Z,ROOF+.1))
    # Deux guides arrière centreront le couvercle pendant l'encliquetage.
    additions += pair(block(4.25,6.45,L-3.1,L-1.9,10.25,ROOF+.1))
    for x in BUTTON_X:
        release.append(block(x-2.14,x+2.14,2.35,12.75,ROOF-.1,H-.9))
        additions.append(disc(x,BUTTON_Y,1.08,BOARD_Z+BOARD_T+SWITCH_H+BUTTON_GAP,H-.8))
    cover = join(cover.cut(*release),additions)
    cuts = [cable_cut(),disc(LED_X,LED_Y,1,ROOF-.2,H+.1)]
    cuts += [tongue_slot(x) for x in BUTTON_X]
    cuts += [button_label("RST",4.1),button_label("BOOT",W-4.1)]
    cuts += mark_dk()
    for dx,dy in [(0,0),(-1,0),(1,0),(-.5,1),(.5,1),(-.5,-1),(.5,-1)]:
        points = [(MID+dx*3.3+1.32*cos(i*pi/3+pi/6),21.4+dy*2.86+1.32*sin(i*pi/3+pi/6))
                  for i in range(6)]
        cuts.append(cq.Workplane("XY",origin=(0,0,ROOF-.2)).polyline(points).close().extrude(2).val())
    return cover.cut(*cuts).clean()


def export():
    bottom, top = base(), lid()
    for part in (bottom,top):
        assert part.isValid() and len(part.Solids()) == 1
    assert bottom.intersect(top).Volume() < 1e-5
    model = cq.Assembly(name="Pellet-Level-DK")
    model.add(bottom,name="Socle",color=cq.Color(.16,.22,.30))
    model.add(top,name="Couvercle",color=cq.Color(.13,.53,.64))
    model.export(str(OUT/"Pellet-Level-DK.step"))
    flipped = top.rotate((0,0,0),(1,0,0),180).translate((0,L,H))
    for name,part in [("Socle",bottom),("Couvercle",flipped)]:
        part.exportStl(str(OUT/(name+"-DK.stl")),tolerance=.012,angularTolerance=.09,relative=False)
        print(name, round(part.Volume(),1), "mm3")


if __name__ == "__main__":
    export()
