// =====================================================================
//  DomotiK • Pellet Level — boîtier « Compact » pour ESP32-C3 Super Mini
//  Modèle paramétrique OpenSCAD (version Nightly conseillée, moteur Manifold)
//
//  Unités : mm.  Repère (vu côté couvercle, USB-C en bas) :
//    X : gauche -> droite   Y : face USB-C (Y = 0) -> sortie du câble
//    Z : dos aimanté (Z = 0, contre la tôle) -> dessus du couvercle
//  Les cotes marquées HYPOTHÈSE sont à vérifier sur la carte réelle.
// =====================================================================
include <logo_dk.scad>

/* [Affichage / export] */
part = "assemblage"; // [assemblage, eclate, interieur, couvercle_carte, coupe, socle, couvercle, inscriptions, test_usb, plateau, verif_socle_couvercle, verif_carte, verif_inscriptions]

/* [Carte : mesures fournies] */
pcb_l = 23.1;     // longueur du PCB, bord USB -> bord antenne
pcb_w = 18.2;     // largeur du PCB

/* [Carte : HYPOTHÈSES] */
pcb_t    = 1.2;   // épaisseur du PCB
usb_w    = 8.94;  // largeur de l'embase USB-C
usb_h    = 3.26;  // hauteur de l'embase au-dessus du PCB
usb_len  = 7.35;  // longueur de l'embase
usb_over = 0.6;   // dépassement de l'embase au-delà du bord du PCB
usb_clr  = 0.25;  // jeu autour de l'embase dans la découpe, par côté
solder_clear = 1.6; // place sous le PCB pour les soudures et bouts de fils, au-dessus des plots d'aimants
btn_x    = [6.0, 12.3]; // centres RST / BOOT depuis le bord gauche du PCB
btn_y    = 8.8;   // centre des boutons depuis le bord USB du PCB
btn_h    = 2.0;   // hauteur des touches au-dessus du PCB
led_x    = 3.95;  // LED bleue IO8 depuis le bord gauche du PCB
led_y    = 11.9;  // LED bleue IO8 depuis le bord USB du PCB
rear_pad_x = 3.0; // patins arrière du couvercle : distance au bord latéral du PCB
rear_pads  = true;// mettre false si un composant occupe le bord arrière du PCB
rear_hook  = false;// bras souple du couvercle qui clipse le bord arrière du PCB (cassait à l'enfoncement de la fiche USB-C)
hook_w     = 4;   // largeur du bras
hook_t     = 1.0; // épaisseur du bras
rear_stop  = true;// butée rigide du couvercle contre le bord arrière du PCB (à la place du bras)
stop_w     = 10;  // largeur de la butée
stop_d     = 2.85;// épaisseur de la butée (suivant Y)
hook_lip   = 0.5; // recouvrement du bras sous le PCB
usb_prongs = false;// 2 pattes contre l'embase USB : désactivées, elles tombent dans l'évidement sous les bras RST/BOOT et ne tiennent à rien
usb_snap   = 0.3; // ergot des 2 pattes qui clipsent l'embase USB (0 = simples guides)
prong_t    = 0.8; // épaisseur des pattes de l'embase
plug_w     = 14;  // largeur de la façade USB rapportée sur le couvercle
plug_bot   = 1.4; // matière sous la découpe USB dans cette façade

/* [Câble] */
sheath_d  = 5.0;  // gaine thermorétractable rouge (fournie)
sheath_clr = 0.2; // jeu de la gaine dans le serre-gaine (rayon)
rib       = 0.3;  // saillie de chaque nervure du serre-gaine (rayon) : serrage net = rib - sheath_clr
clamp_len = 8;    // longueur du serre-gaine
loop      = 16;   // zone de rangement du rab de fils entre le PCB et le serre-gaine

/* [Boîtier] */
wall      = 1.6;  // parois
floor_t   = 1.6;  // fond courant
roof      = 1.6;  // toit du couvercle
r_out     = 3;    // rayon des angles extérieurs
chamf     = 0.5;  // chanfrein du dos et du dessus
lane      = 2.5;  // couloir des fils de chaque côté du PCB
front_gap = 0.2;  // jeu PCB / paroi USB
wall_f    = 1.2;  // paroi avant amincie : la fiche USB-C doit s'enfoncer à fond
side_clr  = 0.15; // jeu latéral du PCB
head      = 0.8;  // espace entre le dessus de l'embase USB et le toit (fils, appui)
z_extra   = 0;    // surélévation volontaire de la carte (antenne plus loin de la tôle)
press     = 0.0;  // jeu des appuis du couvercle sur la carte (négatif = serrage)
clr       = 0.15; // jeu général d'emboîtement

/* [Aimants 6 x 2,6] */
mag_d    = 6;
mag_h    = 2.6;
mag_skin = 0.6;   // PETG continu entre l'aimant et la tôle
mag_clr  = 0.4;   // jeu diamétral du logement

/* [Clips] */
clip_front = 14;  // centre des languettes avant (depuis la face USB)
clip_mid   = 13;  // centre des languettes du milieu (depuis la face arrière)
clip_rear  = 6;   // centre des languettes arrière, au droit du serre-gaine (depuis la face arrière)
clip_len = 6;
clip_t   = 1.0;   // épaisseur de la languette
clip_h   = 3.2;   // hauteur sous le plan de joint
bead_dz  = 2.0;   // centre du bourrelet sous le plan de joint
bead     = 0.4;   // saillie du bourrelet

/* [Couloirs à fils (sous le couvercle)] */
fence      = true;// cloisons qui gardent les fils sur les bords, loin des boutons et de l'antenne
fence_in   = 2.3; // bord extérieur de la cloison, depuis le bord du PCB
fence_t    = 0.7; // épaisseur de la cloison
fence_gap  = 0.6; // jeu entre la cloison et le dessus du PCB (plus fin qu'un fil)

/* [Boutons, LED, aération] */
tongue_len = 8.25; // longueur du bras flexible
tongue_r   = 1.55; // demi-largeur du bras
slot       = 0.55; // largeur de la fente en U
tongue_t   = 0.9;  // épaisseur du bras
stem_d     = 2.2;  // diamètre de la tige
btn_gap    = 0.35; // jeu tige / touche au repos
led_hole   = 1.8;
led_pipe_gap = 1.6;// bas du conduit de LED au-dessus du PCB
hex_r      = 1.75; // alvéoles : rayon du cercle circonscrit (1,3 sortait rond à l'impression)
hex_pitch  = 3.9;  // entraxe des alvéoles (paroi de 0,87 entre deux alvéoles)
engrave    = 1.0;  // épaisseur des incrustations blanches (le blanc doit être opaque sur le noir)
inlay_pocket = false; // false : couvercle plein, le blanc est une partie superposée (le trancheur lui donne la priorité)
label_size = 3.6;  // taille du texte RST / BOOT
label_bold = 0.08; // épaississement des traits du texte, par côté
logo_scale = 1.5;  // échelle du monogramme DK (12 x 6,8 mm à 1)

$fn = 48;
eps = 0.01;

// ----------------------------- cotes dérivées -----------------------------
W   = pcb_w + 2*lane + 2*wall;            // 26,4
px0 = wall + lane;                        // bord gauche du PCB
py0 = wall_f + front_gap;                   // bord USB du PCB
py1 = py0 + pcb_l;                        // bord arrière du PCB
L   = py1 + loop + clamp_len;             // 48,5
MX  = W/2;
boss_top0 = mag_skin + mag_h + 0.2;          // sommet des plots d'aimants
z_pcb = boss_top0 + solder_clear + z_extra; // dessous du PCB
zt  = z_pcb + pcb_t;                      // dessus du PCB
usb_cz = zt + usb_h/2;                    // axe de l'embase
ZR  = zt + usb_h + head;                  // sous-face du toit = plan de joint
H   = ZR + roof;                          // 11,86
ZC  = floor_t + 1.4 + sheath_d/2;         // axe de la gaine
mag_x = wall + 3.6;
mag_yf = wall + 4.0;
mag_pos = [[mag_x, mag_yf], [W-mag_x, mag_yf], [mag_x, L-mag_yf], [W-mag_x, L-mag_yf]];
boss_top = mag_skin + mag_h + 0.2;
stem_bot = zt + btn_h + btn_gap;
btn_pos  = [for (x = btn_x) [px0 + x, py0 + btn_y]];
led_pos  = [px0 + led_x, py0 + led_y];
clip_y   = [clip_front, L - clip_mid, L - clip_rear];
plug_z0  = usb_cz - usb_h/2 - usb_clr - plug_bot; // bas de la façade USB du couvercle
hex_c    = [px0 + pcb_w/2, py0 + 17.5];
logo_c   = [MX, L - 9.5];

echo(str("Enveloppe : ", W, " x ", L, " x ", H, " mm ; plan de joint Z = ", ZR));

// ------------------------------- outils -----------------------------------
module rrect(w, l, r) { offset(r) offset(-r) square([w, l]); }

module shell_blank(z0, z1, inset = 0, ch_bot = 0, ch_top = 0) {
  // bloc arrondi entre z0 et z1, chanfreins optionnels en bas / en haut
  w = W - 2*inset; l = L - 2*inset; r = max(r_out - inset, 0.5);
  hull() {
    translate([inset + ch_bot, inset + ch_bot, z0]) linear_extrude(eps) rrect(w - 2*ch_bot, l - 2*ch_bot, r - ch_bot);
    translate([inset, inset, z0 + ch_bot]) linear_extrude(z1 - z0 - ch_bot - ch_top) rrect(w, l, r);
    translate([inset + ch_top, inset + ch_top, z1 - eps]) linear_extrude(eps) rrect(w - 2*ch_top, l - 2*ch_top, r - ch_top);
  }
}

module box(x0, x1, y0, y1, z0, z1) { translate([x0, y0, z0]) cube([x1-x0, y1-y0, z1-z0]); }
module both_sides() { children(); translate([W, 0, 0]) mirror([1, 0, 0]) children(); }

// Profil du bourrelet / de la rainure (section XZ, côté gauche), extrudé suivant Y
module bead_profile(depth, zc, half) {
  // triangle à 45° : pointe vers -X, hauteur 2*half
  polygon([[0, zc - half], [-depth, zc], [0, zc + half]]);
}
module bead_y(x, y0, len, depth, zc, half) {
  translate([x, y0 + len, 0]) rotate([90, 0, 0]) linear_extrude(len) bead_profile(depth, zc, half);
}

// Demi-gaine avec nervures (axe suivant Y, à X = MX, Z = ZC)
module sheath_channel() {
  r = sheath_d/2;
  y0 = L - clamp_len;
  difference() {
    union() {
      translate([MX, y0 - eps, ZC]) rotate([-90, 0, 0]) cylinder(r = r + sheath_clr, h = clamp_len + 1);
      // entrée évasée côté intérieur
      translate([MX, y0 - 0.01, ZC]) rotate([-90, 0, 0]) cylinder(r1 = r + 0.8, r2 = r + sheath_clr, h = 1.2);
    }
    for (k = [0 : 2]) translate([MX, y0 + 2.2 + k*2.2, ZC]) rotate([-90, 0, 0])
      difference() { cylinder(r = r + 1, h = 0.8); translate([0, 0, -1]) cylinder(r = r + sheath_clr - rib, h = 3); }
  }
}

// Profil de l'embase USB-C (oblong), dans le plan XZ
module usb_stadium(w, h) {
  translate([MX, usb_cz]) hull() for (s = [-1, 1]) translate([s*(w - h)/2, 0]) circle(d = h);
}
// Découpe à la forme du port, avec un chanfrein de 0,4 mm côté extérieur pour guider la fiche
module usb_hole() {
  translate([0, wall_f + 1, 0]) rotate([90, 0, 0]) linear_extrude(wall_f + 2) usb_stadium(usb_w + 2*usb_clr, usb_h + 2*usb_clr);
  hull() {
    translate([0, eps, 0]) rotate([90, 0, 0]) linear_extrude(1) usb_stadium(usb_w + 2*usb_clr + 0.8, usb_h + 2*usb_clr + 0.8);
    translate([0, 0.4, 0]) rotate([90, 0, 0]) linear_extrude(eps) usb_stadium(usb_w + 2*usb_clr, usb_h + 2*usb_clr);
  }
}

// ------------------------------- socle ------------------------------------
module socle() {
  sy = L - clamp_len;
  difference() {
    union() {
      difference() {
        shell_blank(0, ZR, 0, chamf, 0);
        shell_blank(floor_t, ZR + 1, wall);
      }
      // plots d'aimants, raccordés aux parois
      for (p = mag_pos) {
        translate([p[0], p[1], floor_t - eps]) cylinder(d = mag_d + mag_clr + 2, h = boss_top - floor_t + eps);
        box(p[0] < MX ? wall - eps : p[0], p[0] < MX ? p[0] : W - wall + eps, p[1] - 1.5, p[1] + 1.5, floor_t - eps, boss_top);
      }
      // deux rails d'appui sous le PCB, entre les rangées de soudures
      // (ils commencent derrière l'embase USB, dont les pattes traversent le PCB)
      for (dx = [-3.5, 3.5]) box(MX + dx - 0.8, MX + dx + 0.8, py0 + usb_len - usb_over + 0.4, py1 - 1.0, floor_t - eps, z_pcb);
      // cale centrale sous l'avant du PCB, entre les pattes de l'embase
      box(MX - 3.2, MX + 3.2, py0, py0 + 5.5, floor_t - eps, z_pcb);
      // (la carte est portée par le couvercle : plus de guides latéraux ni de crochet ici,
      //  les couloirs à fils restent entièrement libres)
      // demi serre-gaine inférieur, d'une seule pièce avec la paroi arrière
      box(MX - 4.5, MX + 4.5, sy, L - eps, floor_t - eps, ZC);
    }
    // logements d'aimants borgnes, ouverts vers l'intérieur
    for (p = mag_pos) translate([p[0], p[1], mag_skin]) cylinder(d = mag_d + mag_clr, h = boss_top);
    // échancrure de la paroi avant : la façade du couvercle, percée pour l'USB-C, vient s'y loger
    box(MX - plug_w/2 - clr, MX + plug_w/2 + clr, -1, wall_f + eps, plug_z0, ZR + 1);
    // paroi avant amincie à wall_f entre les coins arrondis
    box(wall + 1.6, W - wall - 1.6, wall_f, wall + eps, floor_t, ZR + 1);
    // passage de la gaine : encoche ouverte vers le haut dans la paroi arrière
    box(MX - 4.5 - clr, MX + 4.5 + clr, L - wall - 1, L + 1, ZC, ZR + 1);
    sheath_channel();
    // rainures des clips (V à 45°)
    both_sides() for (y = clip_y) bead_y(wall + eps, y - clip_len/2 - 0.3, clip_len + 0.6, bead + 0.1, ZR - bead_dz, bead + 0.1 + 0.6);
    // encoches à ongle pour l'ouverture, au milieu de chaque flanc
    both_sides() box(-1, 0.8, L/2 - 4, L/2 + 4, ZR - 1.2, ZR + 1);
  }
}

// ------------------------------ couvercle ---------------------------------
module tongue_cut(p) {
  // fente en U traversante, ouverte vers l'USB (charnière côté USB)
  translate([p[0], p[1], ZR - 1]) linear_extrude(roof + 2) difference() {
    union() { circle(r = tongue_r + slot); translate([-tongue_r - slot, -tongue_len]) square([2*(tongue_r + slot), tongue_len]); }
    union() { circle(r = tongue_r);        translate([-tongue_r, -tongue_len - 1]) square([2*tongue_r, tongue_len + 1]); }
  }
}

module hex_cells() {
  q = hex_pitch; h = hex_pitch * sqrt(3)/2;
  for (d = [[0,0], [-q,0], [q,0], [-q/2,h], [q/2,h], [-q/2,-h], [q/2,-h]])
    translate([hex_c[0] + d[0], hex_c[1] + d[1], ZR - 1]) rotate([0, 0, 30]) cylinder(r = hex_r, h = roof + 2, $fn = 6);
}

// Logo et inscriptions en 2D (vus de dessus, USB en bas)
module marquages_2d() {
  for (t = [["RST", btn_pos[0][0] - 4.7], ["BOOT", btn_pos[1][0] + 4.9]])
    translate([t[1], py0 + 6.8]) rotate(90)
      offset(r = label_bold) text(t[0], size = label_size, font = "Liberation Sans:style=Bold", halign = "center", valign = "center");
  translate(logo_c) scale(logo_scale) logo_dk();
}
// Incrustations de 2e couleur : affleurent le dessus du couvercle
module inscriptions() { translate([0, 0, H - engrave]) linear_extrude(engrave) marquages_2d(); }

module couvercle() {
  sy = L - clamp_len;
  difference() {
    union() {
      difference() {
        shell_blank(ZR, H, 0, 0, chamf);
        // allègement sous les bras flexibles (bras de 0,9 mm)
        for (p = btn_pos) translate([p[0], p[1], ZR - 1]) linear_extrude(H - tongue_t - ZR + 1)
          offset(r = 0.3) hull() { circle(r = tongue_r + slot); translate([-tongue_r - slot, -tongue_len]) square([2*(tongue_r + slot), 0.1]); }
      }
      // languettes de clip avec bourrelet
      both_sides() for (y = clip_y) {
        box(wall + clr, wall + clr + clip_t, y - clip_len/2, y + clip_len/2, ZR - clip_h, ZR + eps);
        bead_y(wall + clr + eps, y - clip_len/2, clip_len, bead + clr, ZR - bead_dz, bead + clr + 0.6);
      }
      // tiges des boutons
      for (p = btn_pos) translate([p[0], p[1], stem_bot]) cylinder(d = stem_d, h = H - tongue_t - stem_bot + eps);
      // appui sur l'embase USB-C (entre les deux bras)
      box(MX - 0.7, MX + 0.7, py0 + 1.2, py0 + 5.8, zt + usb_h + press, ZR + eps);
      // patins sur le bord arrière du PCB
      if (rear_pads) for (x = [px0 + rear_pad_x, px0 + pcb_w - rear_pad_x])
        box(x - 1, x + 1, py1 - 1.2, py1 + 0.6, zt + press, ZR + eps);
      // bras souple arrière : clipse le dessous du bord arrière du PCB (rampe côté carte)
      if (rear_hook) {
        box(MX - hook_w/2, MX + hook_w/2, py1 + clr, py1 + clr + hook_t, z_pcb - 0.9, ZR + eps);
        hull() {
          box(MX - hook_w/2, MX + hook_w/2, py1 + clr - hook_lip - clr, py1 + clr + eps, z_pcb - 0.35, z_pcb - 0.05);
          box(MX - hook_w/2, MX + hook_w/2, py1 + clr - eps, py1 + clr + eps, z_pcb - 0.9, z_pcb - 0.05);
        }
      }
      // butée rigide : reprend l'effort de la fiche USB-C au bord arrière du PCB.
      // Pas de clip : la carte est tenue au dos par un adhésif double face.
      if (rear_stop && !rear_hook) box(MX - stop_w/2, MX + stop_w/2, py1 + clr, py1 + clr + stop_d, z_pcb - 0.5, ZR + eps);
      // deux pattes de part et d'autre de l'embase USB-C, avec un ergot sous son équateur
      if (usb_prongs) both_sides() {
        xi = MX - usb_w/2 - 0.05;          // face intérieure de la patte
        zb = usb_cz - 1.0;                 // pointe de l'ergot, sous l'équateur de l'embase
        z0 = zt + 0.25;                    // bout de la patte, au-dessus du PCB
        box(xi - prong_t, xi, py0 + 1.2, py0 + 5.4, z0, ZR + eps);
        if (usb_snap > 0) translate([0, py0 + 5.4, 0]) rotate([90, 0, 0]) linear_extrude(4.2)
          polygon([[xi - eps, z0], [xi + usb_snap, zb], [xi - eps, usb_cz - 0.1]]);
      }
      // couloirs à fils : une cloison de chaque côté au-dessus du PCB, reliée par une
      // cloison arrière derrière l'antenne. Les fils restent entre la cloison et la paroi.
      if (fence) {
        fy1 = py1 + clr + 1.2 + 0.4;   // derrière le bord arrière du PCB
        // les cloisons latérales partent de la paroi avant : elles rejoignent les ergots de centrage
        both_sides() box(px0 + fence_in, px0 + fence_in + fence_t, wall_f + clr, fy1 + fence_t, zt + fence_gap, ZR + eps);
        box(px0 + fence_in, px0 + pcb_w - fence_in, fy1, fy1 + fence_t, zt + 0.9 + clr, ZR + eps);
      }
      // ergots de centrage contre la paroi avant
      both_sides() box(px0 + 0.4, MX - usb_w/2 - 1.0, wall_f + clr, wall_f + clr + 0.9, zt + 1.0, ZR + eps);
      // façade USB : remplit l'échancrure du socle ; reliée aux ergots, qui passent derrière la paroi
      box(MX - plug_w/2, MX + plug_w/2, 0, wall_f, plug_z0, ZR + eps);
      both_sides() box(MX - plug_w/2, MX - usb_w/2 - 1.0, wall_f - eps, wall_f + clr + eps, zt + 1.0, ZR + eps);
      // conduit de lumière de la LED
      translate([led_pos[0], led_pos[1], zt + led_pipe_gap]) cylinder(d = led_hole + 1.6, h = ZR - zt - led_pipe_gap + eps);
      // demi serre-gaine supérieur (remplit l'encoche de la paroi arrière)
      box(MX - 4.5, MX + 4.5, sy, L, ZC + clr, ZR + eps);
    }
    usb_hole();
    for (p = btn_pos) tongue_cut(p);
    translate([led_pos[0], led_pos[1], 0]) cylinder(d = led_hole, h = H + 1);
    hex_cells();
    sheath_channel();
    if (inlay_pocket) translate([0, 0, H - engrave]) linear_extrude(engrave + 1) marquages_2d();
  }
}

// --------------------------- corps témoins --------------------------------
module carte() {
  color("#1f7a4d") box(px0, px0 + pcb_w, py0, py1, z_pcb, zt);
  color("silver") translate([0, py0 - usb_over + usb_len, 0]) rotate([90, 0, 0]) linear_extrude(usb_len) usb_stadium(usb_w, usb_h);
  color("#222") translate([MX - 2.5, py0 + 12, zt]) cube([5, 5, 0.9]);
  for (p = btn_pos) { color("#ddd") translate([p[0] - 1.5, p[1] - 2, zt]) cube([3, 4, btn_h - 0.5]);
                      color("#333") translate([p[0], p[1], zt]) cylinder(d = 1.4, h = btn_h); }
  color("#39f") translate([led_pos[0] - 0.4, led_pos[1] - 0.3, zt]) cube([0.8, 0.6, 0.5]);
}
module aimants() { color("#999") for (p = mag_pos) translate([p[0], p[1], mag_skin]) cylinder(d = mag_d, h = mag_h); }
module gaine() {
  color("#c22") translate([MX, L - clamp_len - 3, ZC]) rotate([-90, 0, 0]) cylinder(d = sheath_d, h = clamp_len + 18);
  color("#111") translate([MX, L + 12, ZC]) rotate([-90, 0, 0]) cylinder(d = sheath_d + 0.6, h = 20);
}
module fils() {
  cols = ["black", "red", "blue", "yellow", "green"];
  for (i = [0 : 4]) {
    left = i < 2;
    x = left ? px0 - 1.2 - 0.0*i : px0 + pcb_w + 1.2;
    z = zt + 0.6 + (left ? i : i - 2) * 1.1;
    y0 = py0 + 4 + (left ? i : i - 2) * 2.54;
    color(cols[i]) hull() { translate([x, y0, z]) sphere(d = 1.1, $fn = 12); translate([x, py1 + 2, z]) sphere(d = 1.1, $fn = 12); }
    color(cols[i]) hull() { translate([x, py1 + 2, z]) sphere(d = 1.1, $fn = 12);
                            translate([MX + (i - 2)*0.6, L - clamp_len - 2, ZC + 0.6*(i % 2)]) sphere(d = 1.1, $fn = 12); }
  }
}
module temoins() { carte(); aimants(); gaine(); fils(); }

C_SOCLE = "#202020"; C_COUV = "#2a2a2a"; C_INSC = "#f4f4f4";

// --------------------------------- vues -----------------------------------
if (part == "assemblage" || part == "dessus") { color(C_SOCLE) socle(); color(C_COUV) couvercle(); color(C_INSC) inscriptions(); gaine(); }
else if (part == "eclate" || part == "facade_usb") { color(C_SOCLE) socle(); temoins(); translate([0, 0, 14]) { color(C_COUV) couvercle(); color(C_INSC) inscriptions(); } }
else if (part == "interieur") {
  color(C_SOCLE) socle(); temoins();
  translate([W + 12, L, H]) rotate([180, 0, 0]) color(C_COUV) couvercle();
}
else if (part == "couvercle_carte") {
  // couvercle retourné, carte clipsée dedans, prêt à être posé dans le socle
  translate([0, L, H]) rotate([180, 0, 0]) { color(C_COUV) couvercle(); carte(); fils(); }
}
else if (part == "coupe") {
  difference() { union() { color(C_SOCLE) socle(); color(C_COUV) couvercle(); color(C_INSC) inscriptions(); temoins(); }
                 translate([btn_pos[1][0], -5, -5]) cube([50, 60, 40]); }
}
else if (part == "socle") socle();
else if (part == "couvercle") translate([0, L, H]) rotate([180, 0, 0]) couvercle(); // face gravée sur le plateau
else if (part == "inscriptions") translate([0, L, H]) rotate([180, 0, 0]) inscriptions(); // même repère que le couvercle
else if (part == "test_usb") {
  // avant du socle + avant du couvercle (façade USB, pattes de l'embase), côte à côte
  intersection() { socle(); box(-1, W + 1, -1, 12, -1, ZR + 1); }
  translate([W + 6, 12, H]) rotate([180, 0, 0]) intersection() { couvercle(); box(-1, W + 1, -1, 12, -1, H + 1); }
}
else if (part == "plateau") { socle(); translate([W + 8, 0, 0]) translate([0, L, H]) rotate([180, 0, 0]) couvercle(); }
else if (part == "verif_socle_couvercle") intersection() { socle(); couvercle(); }
else if (part == "verif_inscriptions") intersection() { couvercle(); inscriptions(); } // nul seulement si inlay_pocket = true
else if (part == "verif_carte") intersection() { carte(); union() { socle(); couvercle(); } }
