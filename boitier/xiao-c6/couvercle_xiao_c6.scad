// =====================================================================
//  DomotiK • GranulO — couvercle pour Seeed Studio XIAO ESP32-C6
//  Se monte sur le MÊME socle que la version ESP32-C3 (../boitier.scad).
//  Même repère : USB-C en bas (Y = 0), vue côté couvercle.
//  Vue de ce côté : BOOT + LED utilisateur (sans trou) à gauche, RESET à droite.
//
//  [plan]  = cote lue dans le projet KiCad de Seeed (v1.0, 260114)
//  [photo] = cote estimée sur les photos officielles : À VÉRIFIER
// =====================================================================
include <../boitier.scad>
part = "aucun";        // neutralise l'affichage du modèle C3
vue  = "assemblage";   // [assemblage, dessus, eclate, dessous, couvercle, inscriptions, verif_socle, verif_descente, verif_carte, verif_inscriptions]

dz   = 2;              // hauteur du couvercle pour verif_descente

/* [Carte XIAO ESP32-C6] */
x_l      = 20.98; // [plan] longueur du PCB
x_w      = 17.8;  // [plan] largeur du PCB
x_r      = 1.905; // [plan] rayon des coins du PCB
x_t      = 1.2;   // [plan] épaisseur du PCB : note « 4 LAYER - 1.2MM » (empilage : 1,17 mm + vernis)
x_tape   = 0;     // épaisseur d'un éventuel double face sous la carte (0 = sans)
x_over   = 1.53;  // [plan] dépassement de l'embase USB-C
x_btn_dx = 6.58;  // [plan] boutons : distance à l'axe de la carte
x_btn_y  = 1.08;  // [plan] boutons : distance au bord USB
x_btn_h  = 0.53;  // [plan] hauteur des boutons (SKTAAAE010)
x_led_dx = 5.84;  // [plan] LED utilisateur GPIO15, côté BOOT
x_led_y  = 4.41;  // [plan]
x_shield = 1.6;   // [photo] hauteur du blindage métallique

/* [Couvercle] */
c_y0     = 2.0;   // bord USB du PCB : l'embase arrive à 0,47 mm de la façade
c_tip    = 1.5;   // diamètre du bout des tiges
c_fgap   = 2.2;   // bas des cloisons au-dessus du PCB (passe au-dessus du blindage)
c_fx     = 6.7;   // bord extérieur des cloisons, depuis l'axe
c_label  = 10.8;  // écart des lettres à l'axe : à l'extérieur, chacune à côté de son bouton
c_text   = 3.4;   // taille des lettres B (BOOT) et R (RESET)
c_text_y = 6.0;   // centre des lettres
c_hex_y  = 17.9;  // centre des 7 alvéoles (même motif que la C3)
c_stop_d = 3.5;   // épaisseur de la butée arrière
c_side_t = 1.0;   // épaisseur des cales latérales (laisse 1,55 mm de couloir aux fils)
c_side_y = 19.3;  // début des cales latérales : elles tiennent les 3,7 derniers mm de la carte
c_side_clr = 0.15;// jeu entre la carte et les cales

c_zp  = boss_top0 + solder_clear + x_tape;   // dessous du PCB
c_zt  = c_zp + x_t;                          // dessus du PCB
c_usb = c_zt + usb_h/2;                      // axe de l'embase
c_bz  = max(c_zp - 0.05, boss_top0 + solder_clear + 0.15); // bas du berceau, toujours au-dessus des rails
c_y1  = c_y0 + x_l;                          // bord arrière du PCB
c_btn = [[MX - x_btn_dx, c_y0 + x_btn_y], [MX + x_btn_dx, c_y0 + x_btn_y]]; // BOOT, RESET
c_ledp = [MX - x_led_dx, c_y0 + x_led_y];
c_hinge = c_btn[0][1] + tongue_len;          // charnière des bras, vers l'arrière

echo(str("Axe USB : carte ", c_usb, " ; matière sous la découpe ", c_usb - usb_h/2 - usb_clr - plug_z0));

// Bras inversé par rapport à la C3 : touche côté USB, charnière vers l'arrière
module c_arm(r) { circle(r = r); translate([-r, 0]) square([2*r, tongue_len]); }
module c_slot(p) translate([p[0], p[1], ZR - 1]) linear_extrude(roof + 2) difference() {
  c_arm(tongue_r + slot);
  union() { c_arm(tongue_r); translate([-tongue_r, 0]) square([2*tongue_r, tongue_len + 1]); }
}
module c_pocket(p) translate([p[0], p[1], ZR - 1]) linear_extrude(H - tongue_t - ZR + 1) offset(r = 0.3) c_arm(tongue_r + slot);

module c_vents() {
  h = hex_pitch*sqrt(3)/2;
  for (d = [[0, 0], [-hex_pitch, 0], [hex_pitch, 0], [-hex_pitch/2, h], [hex_pitch/2, h], [-hex_pitch/2, -h], [hex_pitch/2, -h]])
    translate([MX + d[0], c_hex_y + d[1], ZR - 1]) rotate(30) cylinder(r = hex_r, h = roof + 2, $fn = 6);
}

module c_marquages() {
  for (t = [["B", -c_label], ["R", c_label - 0.2]]) translate([MX + t[1], c_text_y])
    offset(r = label_bold) text(t[0], size = c_text, font = "Liberation Sans:style=Bold", halign = "center", valign = "center");
  translate(logo_c) scale(logo_scale) logo_dk();
}
module c_inscriptions() translate([0, 0, H - engrave]) linear_extrude(engrave) c_marquages();

module c_contour() translate([MX - x_w/2, c_y0]) rrect(x_w, x_l, x_r);

module c_couvercle() {
  fy = c_y1 + clr + c_stop_d;   // dos du berceau
  difference() {
    union() {
      difference() { shell_blank(ZR, H, 0, 0, chamf); for (p = c_btn) c_pocket(p); }
      // clips : identiques à la C3
      both_sides() for (y = clip_y) {
        box(wall + clr, wall + clr + clip_t, y - clip_len/2, y + clip_len/2, ZR - clip_h, ZR + eps);
        bead_y(wall + clr + eps, y - clip_len/2, clip_len, bead + clr, ZR - bead_dz, bead + clr + 0.6);
      }
      // tiges coniques des boutons
      for (p = c_btn) translate([p[0], p[1], c_zt + x_btn_h + btn_gap])
        cylinder(d1 = c_tip, d2 = stem_d, h = H - tongue_t - c_zt - x_btn_h - btn_gap + eps);
      // appui sur l'embase USB-C
      box(MX - 2, MX + 2, c_y0 + 1.0, c_y0 + 5.0, c_zt + usb_h + press, ZR + eps);
      // patins sur les deux coins arrière, hors antenne, connecteur U.FL et pastilles
      both_sides() box(MX - x_w/2 - 0.5, MX - 6.5, c_y1 - 1.6, c_y1 + 0.5, c_zt + press, ZR + eps);
      // berceau arrière : butée pleine + cales latérales, au contact des coins arrondis de la carte.
      // Il s'arrête au-dessus des rails du socle ; les fils, qui sortent par le dos, passent dessous.
      translate([0, 0, c_bz]) linear_extrude(ZR + eps - c_bz) difference() {
        translate([MX - x_w/2 - c_side_clr - c_side_t, c_side_y]) square([x_w + 2*(c_side_clr + c_side_t), fy - c_side_y]);
        offset(r = c_side_clr) c_contour();
      }
      // cloisons à fils, de la charnière des bras jusqu'au berceau
      both_sides() box(MX - c_fx, MX - c_fx + fence_t + 0.1, c_hinge + 0.5, c_y1 + 1, c_zt + c_fgap, ZR + eps);
      // façade USB et ergots qui passent derrière la paroi du socle
      box(MX - plug_w/2, MX + plug_w/2, 0, wall_f, plug_z0, ZR + eps);
      both_sides() {
        box(MX - plug_w/2, MX - usb_w/2 - 1.0, wall_f - eps, wall_f + clr + eps, plug_z0, ZR);
        hull() { // dessus en pente : s'imprime sans support
          box(MX - plug_w/2, MX - usb_w/2 - 1.0, wall_f + clr, wall_f + clr + 0.1, plug_z0, ZR);
          box(px0 + 0.4, MX - usb_w/2 - 1.0, wall_f + clr, c_y0 - 0.1, plug_z0, ZR - 1.7);
        }
      }
      // demi serre-gaine supérieur
      box(MX - 4.5, MX + 4.5, L - clamp_len, L, ZC + clr, ZR + eps);
    }
    translate([0, 0, c_usb - usb_cz]) usb_hole();   // la découpe suit la hauteur réelle de la carte
    for (p = c_btn) c_slot(p);
    c_vents();
    sheath_channel();
  }
}

module c_carte() {
  color("#222") translate([0, 0, c_zp]) linear_extrude(x_t) c_contour();
  color("silver") translate([0, c_y0 - x_over + usb_len, c_zt - zt]) rotate([90, 0, 0]) linear_extrude(usb_len) usb_stadium(usb_w, usb_h);
  color("#ccc") box(MX - 6.45, MX + 6.45, c_y0 + 6.7, c_y0 + 17.4, c_zt, c_zt + x_shield);
  for (p = c_btn) color("#eee") translate([p[0] - 1.3, p[1] - 0.8, c_zt]) cube([2.6, 1.6, x_btn_h]);
  color("#fd3") translate([c_ledp[0] - 0.3, c_ledp[1] - 0.5, c_zt]) cube([0.6, 1, 0.5]);
  color("#cc9") box(MX - 5.95, MX - 0.4, c_y1 - 2.3, c_y1 - 0.3, c_zt, c_zt + 1.1);  // antenne céramique
  color("gold") box(MX + 3.0, MX + 5.6, c_y1 - 2.85, c_y1 - 0.25, c_zt, c_zt + 1.25); // U.FL
  color("#c93") both_sides() for (i = [0:6]) translate([MX - 7.62, c_y0 + 2.92 + 2.54*i, c_zp - 0.01]) cylinder(r = 0.9, h = x_t + 0.02);
}

module c_noir() { color(C_COUV) c_couvercle(); }
module c_blanc() { color(C_INSC) translate([0, 0, 0.02]) c_inscriptions(); }
module c_flip() translate([0, L, H]) rotate([180, 0, 0]) children();

if (vue == "assemblage" || vue == "dessus") { color(C_SOCLE) socle(); c_noir(); c_blanc(); gaine(); }
else if (vue == "eclate") { color(C_SOCLE) socle(); aimants(); gaine(); translate([0, 0, 10]) c_carte(); translate([0, 0, 24]) { c_noir(); c_blanc(); } }
else if (vue == "dessous") { c_flip() c_noir(); translate([W + 10, 0, 0]) c_flip() { c_noir(); c_carte(); } }
else if (vue == "couvercle") c_flip() c_couvercle();
else if (vue == "inscriptions") c_flip() c_inscriptions();
else if (vue == "verif_socle") intersection() { socle(); c_couvercle(); }
else if (vue == "verif_descente") intersection() { socle(); translate([0, 0, dz]) { c_couvercle(); c_carte(); } }
else if (vue == "verif_carte") intersection() { c_carte(); union() { socle(); c_couvercle(); } }
else if (vue == "verif_inscriptions") intersection() { c_inscriptions(); union() { for (p = c_btn) { c_slot(p); c_pocket(p); } c_vents(); } }
else if (vue == "verif_alveoles") intersection() { // rien ne doit boucher une alvéole sous le toit
  union() for (dzv = [-6, -3]) translate([0, 0, dzv]) c_vents(); difference() { c_couvercle(); translate([-1, -1, ZR]) cube([60, 60, 9]); } }
