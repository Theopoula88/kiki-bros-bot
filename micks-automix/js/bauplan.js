// =====================================================================
//  Micks AutoMix – Bauplan: baut ein Auto aus lauter Einzelteilen
// ---------------------------------------------------------------------
//  Idee: Jede Karosserieform hat eine Seitenansicht (Silhouette).
//  Aus dieser Silhouette "schneiden" wir Motorhaube, Türen, Dach usw.
//  heraus – wie mit einer Schere – und machen sie dann 3D (extrudieren).
//  Motor, Räder, Sitze usw. setzen wir aus einfachen Formen zusammen.
//
//  Jedes Teil bekommt einen "Weg": die Richtung, in die es fliegt,
//  wenn man das Auto auseinandernimmt.
// =====================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------------------------------------------------------------------
//  Silhouetten der Karosserieformen
//  pts:  [u, h]  u = 0 vorne … 1 hinten,  h = Höhe als Anteil der Autohöhe
//  cowl  = Ende der Motorhaube / Anfang Frontscheibe
//  wsTop = Oberkante Frontscheibe,  roofEnd = Ende Dach,  rgEnd = Ende Heckscheibe
//  gurt  = Fensterunterkante (Gürtellinie)
//  vorne/hinten = Lage der Achsen,  gc = Bodenfreiheit,  rad = Reifenradius
// ---------------------------------------------------------------------
const PROFILE = {
  schraeg: { pts: [[0, .32], [.01, .45], [.04, .52], [.27, .60], [.44, .97], [.50, 1], [.80, .99], [.92, .90], [.97, .62], [1, .45], [1, .30]],
    cowl: .27, wsTop: .44, roofEnd: .80, rgEnd: .92, gurt: .60, heck: 'klappe', vorne: .17, hinten: .19, gc: .14, rad: .31 },
  limo: { pts: [[0, .33], [.01, .45], [.05, .53], [.30, .61], [.45, .96], [.52, 1], [.70, .98], [.83, .70], [.97, .68], [1, .55], [1, .33]],
    cowl: .30, wsTop: .45, roofEnd: .70, rgEnd: .83, gurt: .61, heck: 'deckel', vorne: .17, hinten: .22, gc: .14, rad: .32 },
  kombi: { pts: [[0, .33], [.01, .45], [.05, .53], [.29, .61], [.43, .96], [.50, 1], [.92, .98], [.98, .84], [1, .60], [1, .33]],
    cowl: .29, wsTop: .43, roofEnd: .92, rgEnd: .98, gurt: .61, heck: 'klappe', vorne: .17, hinten: .21, gc: .14, rad: .32 },
  suv: { pts: [[0, .38], [.01, .50], [.04, .58], [.27, .64], [.41, .96], [.48, 1], [.90, .99], [.97, .88], [1, .66], [1, .38]],
    cowl: .27, wsTop: .41, roofEnd: .90, rgEnd: .97, gurt: .64, heck: 'klappe', vorne: .17, hinten: .19, gc: .20, rad: .36 },
  coupe: { pts: [[0, .30], [.02, .42], [.06, .50], [.16, .60], [.32, .58], [.48, .95], [.55, 1], [.65, .97], [.85, .72], [.96, .66], [1, .55], [1, .32]],
    cowl: .32, wsTop: .48, roofEnd: .65, rgEnd: .85, gurt: .58, heck: 'deckel', vorne: .16, hinten: .20, gc: .11, rad: .33 },
  super: { pts: [[0, .30], [.02, .42], [.08, .56], [.20, .70], [.30, .60], [.43, .92], [.50, 1], [.60, .98], [.75, .80], [.82, .74], [.95, .70], [1, .60], [1, .30]],
    cowl: .30, wsTop: .43, roofEnd: .60, rgEnd: .75, gurt: .55, heck: 'deckel', vorne: .20, hinten: .22, gc: .10, rad: .35 },
};

// ---------------------------------------------------------------------
//  2D-Hilfen: Polygon zuschneiden (wie mit der Schere)
// ---------------------------------------------------------------------
function schnittpunkt(a, b, achse, wert) {
  const t = (wert - a[achse]) / (b[achse] - a[achse]);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
function bereinigen(poly) {
  const aus = [];
  for (const p of poly) {
    const q = aus[aus.length - 1];
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4) aus.push(p);
  }
  if (aus.length > 1 && Math.hypot(aus[0][0] - aus.at(-1)[0], aus[0][1] - aus.at(-1)[1]) < 1e-4) aus.pop();
  return aus;
}
// Schneidet ein Polygon auf das Rechteck x0..x1 / y0..y1 zu
function zuschneiden(poly, x0, x1, y0, y1) {
  const kanten = [
    [p => p[0] >= x0, (a, b) => schnittpunkt(a, b, 0, x0)],
    [p => p[0] <= x1, (a, b) => schnittpunkt(a, b, 0, x1)],
    [p => p[1] >= y0, (a, b) => schnittpunkt(a, b, 1, y0)],
    [p => p[1] <= y1, (a, b) => schnittpunkt(a, b, 1, y1)],
  ];
  let aus = poly;
  for (const [drin, schnitt] of kanten) {
    const ein = aus; aus = [];
    for (let i = 0; i < ein.length; i++) {
      const akt = ein[i], vor = ein[(i + ein.length - 1) % ein.length];
      if (drin(akt)) { if (!drin(vor)) aus.push(schnitt(vor, akt)); aus.push(akt); }
      else if (drin(vor)) aus.push(schnitt(vor, akt));
    }
    if (!aus.length) return [];
  }
  return bereinigen(aus);
}
// Verkleinert ein Polygon rundherum um ca. d Meter (für Fensterrahmen)
function einruecken(poly, d) {
  if (poly.length < 3) return [];
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const w = maxX - minX, h = maxY - minY;
  if (w < 3 * d || h < 3 * d) return [];
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, kx = (w - 2 * d) / w, ky = (h - 2 * d) / h;
  return poly.map(([x, y]) => [cx + (x - cx) * kx, cy + (y - cy) * ky]);
}
function flaeche(poly) {
  let a = 0;
  for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return Math.abs(a / 2);
}
// Macht aus einem 2D-Umriss ein 3D-Blechteil mit abgerundeten Kanten
function platte(poly, tiefe, fase = 0.012, loecher = []) {
  const shape = new THREE.Shape(poly.map(p => new THREE.Vector2(p[0], p[1])));
  loecher.forEach(l => shape.holes.push(new THREE.Path(l.map(p => new THREE.Vector2(p[0], p[1])))));
  const d = Math.max(0.002, tiefe - 2 * fase);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d, bevelEnabled: fase > 0, bevelThickness: fase, bevelSize: fase, bevelSegments: 2, curveSegments: 4,
  });
  geo.translate(0, 0, -d / 2);
  return geo;
}

// ---------------------------------------------------------------------
//  Kleine 3D-Bausteine
// ---------------------------------------------------------------------
function mesh(geo, m) { const me = new THREE.Mesh(geo, m); me.castShadow = me.receiveShadow = true; return me; }
function kiste(b, h, t, m, rund = 0) {
  const r = Math.min(rund, b / 2.2, h / 2.2, t / 2.2);
  return mesh(r > 0.002 ? new RoundedBoxGeometry(b, h, t, 2, r) : new THREE.BoxGeometry(b, h, t), m);
}
function rolle(r, laenge, m, seg = 24, achse = 'y') {
  const me = mesh(new THREE.CylinderGeometry(r, r, laenge, seg), m);
  if (achse === 'x') me.rotation.z = Math.PI / 2;
  if (achse === 'z') me.rotation.x = Math.PI / 2;
  return me;
}
function gruppe(...kinder) { const g = new THREE.Group(); kinder.forEach(k => g.add(k)); return g; }
function an(obj, x, y, z) { obj.position.set(x, y, z); return obj; }

// Spiralfeder als Röhre
class Spirale extends THREE.Curve {
  constructor(r, h, windungen) { super(); this.r = r; this.h = h; this.w = windungen; }
  getPoint(t, ziel = new THREE.Vector3()) {
    const a = t * Math.PI * 2 * this.w;
    return ziel.set(Math.cos(a) * this.r, t * this.h - this.h / 2, Math.sin(a) * this.r);
  }
}

// Reifen: Querschnitt wird um die Achse gedreht (Lathe)
function reifenGeo(r, ri, b) {
  const s = b / 2;
  const pts = [[ri, -s + 0.012], [r - 0.04, -s], [r - 0.012, -s + 0.012], [r, -s + 0.04], [r, s - 0.04], [r - 0.012, s - 0.012], [r - 0.04, s], [ri, s - 0.012]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 56);
  g.rotateX(Math.PI / 2);
  return g;
}

// =====================================================================
//  Das Auto bauen
// =====================================================================
export function baueAuto(auto, cfg, mat) {
  const P = PROFILE[auto.form];
  const L = auto.l, W = auto.b, H = auto.h, F = L / 2, R = -L / 2;
  const gc = P.gc, rad = P.rad;
  const X = u => F - u * L;          // Anteil (vorne->hinten) in x-Koordinate
  const k = L / 4.4;                 // Maßstab für die Explosionswege
  const pts = P.pts;

  const hoehe = u => {
    if (u <= pts[0][0]) return pts[0][1] * H;
    for (let i = 0; i < pts.length - 1; i++) {
      const [u0, f0] = pts[i], [u1, f1] = pts[i + 1];
      if (u >= u0 && u <= u1) return (f0 + (f1 - f0) * (u1 > u0 ? (u - u0) / (u1 - u0) : 0)) * H;
    }
    return pts.at(-1)[1] * H;
  };
  const uVon = x => (F - x) / L;
  // x-Position der Vorder- bzw. Hinterkante in einer bestimmten Höhe
  const vorderkante = y => {
    for (let i = 0; i < pts.length - 1; i++) {
      const ya = pts[i][1] * H, yb = pts[i + 1][1] * H;
      if (yb < ya) break;
      if (y >= ya && y <= yb) return X(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * ((y - ya) / (yb - ya || 1)));
    }
    return F;
  };
  const hinterkante = y => {
    for (let i = pts.length - 1; i > 0; i--) {
      const ya = pts[i][1] * H, yb = pts[i - 1][1] * H;
      if (yb < ya) break;
      if (y >= ya && y <= yb) return X(pts[i][0] + (pts[i - 1][0] - pts[i][0]) * ((y - ya) / (yb - ya || 1)));
    }
    return R;
  };

  const ra = rad + 0.045;                       // Radlauf-Radius
  const xVA = X(P.vorne), xHA = X(1 - P.hinten); // Vorder- und Hinterachse
  const gurt = P.gurt * H;
  const xCowl = X(P.cowl), xWs = X(P.wsTop), xDachEnde = X(P.roofEnd), xHs = X(P.rgEnd);
  const bl = 0.22;                              // Länge der Stoßfänger
  const klappe = P.heck === 'klappe';

  // ---- Silhouette: oben von vorne nach hinten, unten mit Radläufen zurück
  const S = pts.map(([u, f]) => [X(u), f * H]);
  S.push([R, gc + 0.07], [R + 0.1, gc]);
  for (const xa of [xHA, xVA]) {
    S.push([xa - ra, gc], [xa - ra, rad]);
    for (let i = 0; i <= 16; i++) { const a = Math.PI - (i / 16) * Math.PI; S.push([xa + Math.cos(a) * ra, rad + Math.sin(a) * ra]); }
    S.push([xa + ra, gc]);
  }
  S.push([F - 0.1, gc], [F, gc + 0.07]);
  const SIL = bereinigen(S);

  // Höhe der Motorhauben-Unterkante und des Heckdeckels
  let minV = Infinity; for (let i = 0; i <= 20; i++) minV = Math.min(minV, hoehe(bl / L + (P.cowl - bl / L) * i / 20));
  const haubeY = minV - 0.05;
  let minH = Infinity; for (let i = 0; i <= 20; i++) minH = Math.min(minH, hoehe(P.rgEnd + (1 - 0.4 * bl / L - P.rgEnd) * i / 20));
  const deckY = minH - 0.05;
  const xK = Math.max(xHs, R + 0.18);           // Vorderkante der Heckklappe
  const heckObenY = klappe ? 0.40 * H : deckY;  // Oberkante hinterer Stoßfänger

  // ---- Gruppen: Karosserie (kann tiefergelegt werden) + Fahrwerk
  const wurzel = new THREE.Group(), koerper = new THREE.Group(), fahrwerk = new THREE.Group();
  wurzel.add(koerper, fahrwerk);
  koerper.position.y = -(cfg.tiefer || 0) / 100;
  const teile = [];

  // Ein Teil registrieren: typ (für das Lexikon), Name, Explosionsweg, haupt = beschriften
  function teil(obj, eltern, typ, name, weg, haupt = true) {
    eltern.add(obj);
    obj.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    const t = { obj, typ, name, haupt, basis: obj.position.clone(), weg: new THREE.Vector3(weg[0] * k, weg[1] * k, weg[2] * k) };
    obj.userData.teil = t;
    teile.push(t);
    return t;
  }
  const SEITEN = [[-1, 'links'], [1, 'rechts']];
  const zAussen = s => s * (W / 2 - 0.035);

  const elektro = auto.energie === 'elektro';
  const vorneMotor = auto.lage === 'vorne';

  // ===================== KAROSSERIE =====================
  // Rohbau: Boden, Schweller, Spritzwand
  const tuerStart = Math.min(xCowl, xVA - ra - 0.03);
  const tuerEnde = Math.max(xDachEnde, xHA + ra + 0.03);
  const bodenY = gc + (elektro ? 0.16 : 0.05);
  {
    const g = new THREE.Group();
    g.add(an(kiste(L - 0.7, 0.05, W - 0.2, mat.rohbau), 0, bodenY, 0));
    for (const [s] of SEITEN) g.add(an(kiste(tuerStart - tuerEnde + 0.1, 0.14, 0.1, mat.lack, 0.02), (tuerStart + tuerEnde) / 2, gc + 0.07, s * (W / 2 - 0.06)));
    g.add(an(kiste(0.04, gurt - gc - 0.2, W - 0.22, mat.rohbau), xCowl - 0.06, (gurt + gc) / 2 - 0.02, 0));
    if (auto.lage === 'mitte' || auto.lage === 'hinten') {
      g.add(an(kiste(0.04, gurt - gc - 0.15, W - 0.22, mat.rohbau), xDachEnde + 0.05, (gurt + gc) / 2, 0));
    }
    teil(g, koerper, 'rohbau', 'Karosserie-Rohbau', [0, 0, 0]);
  }

  // Stoßfänger vorne / hinten
  teil(mesh(platte(zuschneiden(SIL, F - bl, F + 1, -1, haubeY), W * 0.97), mat.lack), koerper, 'stossfaenger', 'Stoßfänger vorne', [1.7, 0, 0]);
  teil(mesh(platte(zuschneiden(SIL, R - 1, R + bl, -1, heckObenY), W * 0.97), mat.lack), koerper, 'stossfaenger', 'Stoßfänger hinten', [-1.7, 0, 0]);

  // Motorhaube / Fronthaube
  const haubeName = vorneMotor ? 'Motorhaube' : elektro ? 'Fronthaube (Frunk)' : 'Fronthaube (Kofferraum)';
  teil(mesh(platte(zuschneiden(SIL, xCowl, F - bl, haubeY, 99), W - 0.1), mat.lack), koerper, 'haube', haubeName, [0.6, vorneMotor ? 2.6 : 1.8, 0]);

  // Kotflügel links/rechts
  for (const [s, seite] of SEITEN) {
    const m = mesh(platte(zuschneiden(SIL, tuerStart, F - bl, -1, haubeY), 0.07), mat.lack);
    m.position.z = zAussen(s);
    teil(m, koerper, 'kotfluegel', `Kotflügel vorne ${seite}`, [0.5, 0, s * 1.3], s < 0);
  }

  // Glashaus (Bereich über der Gürtellinie)
  const xGhEnde = klappe ? xK : xHs;
  const GH = zuschneiden(SIL, xGhEnde, xCowl, gurt - 0.005, 99);
  const tuerListe = auto.tueren === 4
    ? (() => { const bX = tuerStart - (tuerStart - tuerEnde) * 0.53; return [[tuerStart, bX, 'vorne'], [bX, tuerEnde, 'hinten']]; })()
    : [[tuerStart, tuerEnde, '']];

  for (const [s, seite] of SEITEN) {
    const fensterLoecher = [];
    const zGlas = s * (W / 2 - 0.11 + 0.024);
    for (const [x0, x1, wo] of tuerListe) {
      const name = wo ? `${wo} ${seite}` : seite;
      // Tür
      const tuer = mesh(platte(zuschneiden(SIL, x1, x0, gc + 0.04, gurt), 0.07), mat.lack);
      tuer.position.z = zAussen(s);
      teil(tuer, koerper, 'tuer', `Tür ${name}`, [0, 0.15, s * 1.55], s < 0 && wo !== 'hinten');
      // Fensterheber (im Hintergrund)
      const fh = new THREE.Group();
      const hoeheFH = gurt - gc - 0.2, mx = (x0 + x1) / 2;
      fh.add(an(kiste(0.025, hoeheFH, 0.015, mat.metall), mx - 0.14, gc + 0.1 + hoeheFH / 2, 0));
      fh.add(an(kiste(0.025, hoeheFH, 0.015, mat.metall), mx + 0.14, gc + 0.1 + hoeheFH / 2, 0));
      fh.add(an(kiste(0.32, 0.03, 0.02, mat.metall), mx, gc + 0.1 + hoeheFH * 0.7, 0));
      fh.add(an(rolle(0.045, 0.06, mat.kunststoff, 16, 'z'), mx, gc + 0.12 + hoeheFH * 0.3, 0));
      fh.position.z = s * (W / 2 - 0.13);
      teil(fh, koerper, 'fensterheber', `Fensterheber ${name}`, [0, 0.1, s * 0.9], false);
      // Seitenscheibe
      const fenster = einruecken(zuschneiden(GH, Math.max(x1, xGhEnde) + 0.01, x0 - 0.01, -9, 99), 0.045);
      if (fenster.length > 2 && flaeche(fenster) > 0.03) {
        fensterLoecher.push(fenster);
        const g = mesh(platte(fenster, 0.014, 0.004), mat.glas);
        g.position.z = zGlas; g.castShadow = false;
        teil(g, koerper, 'seitenscheibe', `Seitenscheibe ${name}`, [0, 0.4, s * 2.1], false);
      }
    }
    // festes Seitenfenster hinten (Kombi, SUV, Schrägheck)
    if (klappe) {
      const f = einruecken(zuschneiden(GH, xGhEnde + 0.06, tuerEnde - 0.02, -9, 99), 0.04);
      if (f.length > 2 && flaeche(f) > 0.02) {
        fensterLoecher.push(f);
        const g = mesh(platte(f, 0.014, 0.004), mat.glas);
        g.position.z = zGlas; g.castShadow = false;
        teil(g, koerper, 'seitenscheibe', `Seitenfenster hinten ${seite}`, [-0.2, 0.4, s * 1.9], false);
      }
    }
    // Dachrahmen mit Säulen (Fenster als Löcher ausgeschnitten)
    const rahmen = mesh(platte(GH, 0.035, 0.008, fensterLoecher), mat.lack);
    rahmen.position.z = s * (W / 2 - 0.11);
    teil(rahmen, koerper, 'saeulen', `Dachrahmen & Säulen ${seite}`, [0, 0.6, s * 0.7], s < 0);
    // Seitenteil hinten
    const st = mesh(platte(zuschneiden(SIL, R + bl, tuerEnde, -1, klappe ? gurt : deckY), 0.07), mat.lack);
    st.position.z = zAussen(s);
    teil(st, koerper, 'seitenteil', `Seitenteil hinten ${seite}`, [-0.5, 0, s * 1.3], s < 0);
  }

  // Dach
  teil(mesh(platte(zuschneiden(SIL, xDachEnde - 0.02, xWs + 0.02, H - 0.055, 99), W - 0.16), cfg.kontrastDach ? mat.dach : mat.lack),
    koerper, 'dach', 'Dach', [0, 2.1, 0]);

  // Scheiben zwischen zwei Punkten der Silhouette
  function glasPlatte(x1, y1, x2, y2, breite) {
    const lang = Math.hypot(x2 - x1, y2 - y1);
    const g = mesh(new THREE.BoxGeometry(lang, 0.012, breite), mat.glas);
    g.castShadow = false;
    g.position.set((x1 + x2) / 2, (y1 + y2) / 2 - 0.012, 0);
    g.rotation.z = Math.atan2(y2 - y1, x2 - x1);
    return g;
  }
  teil(glasPlatte(xCowl, hoehe(P.cowl), xWs, H - 0.01, W - 0.24), koerper, 'frontscheibe', 'Frontscheibe', [0.6, 1.6, 0]);
  teil(glasPlatte(xDachEnde, hoehe(P.roofEnd) - 0.01, xHs, hoehe(P.rgEnd), W - 0.3), koerper, 'heckscheibe', 'Heckscheibe', [-0.6, 1.55, 0], false);

  // Heckklappe bzw. Kofferraum-/Motordeckel
  if (klappe) {
    teil(mesh(platte(zuschneiden(SIL, R - 1, xK, heckObenY, 99), W - 0.12), mat.lack), koerper, 'heck', 'Heckklappe', [-1.2, 1.3, 0]);
  } else {
    const n = auto.lage === 'vorne' || elektro ? 'Kofferraumdeckel' : 'Motordeckel hinten';
    teil(mesh(platte(zuschneiden(SIL, R + bl * 0.4, xHs, deckY, 99), W - 0.12), mat.lack), koerper, 'heck', n, [-0.7, vorneMotor || elektro ? 1.8 : 2.6, 0]);
  }

  // Kühlergrill (nicht beim Elektroauto)
  if (!elektro) {
    const gy = (gc + haubeY) / 2 + 0.02;
    const g = new THREE.Group();
    g.add(an(kiste(0.04, Math.min(0.17, haubeY - gc - 0.1), W * 0.42, mat.grill, 0.015), 0, 0, 0));
    for (let i = -3; i <= 3; i++) g.add(an(kiste(0.045, 0.008, W * 0.4, mat.chrom), 0, i * 0.02, 0));
    g.position.set(vorderkante(gy) + 0.005, gy, 0);
    teil(g, koerper, 'grill', 'Kühlergrill', [2.3, 0, 0], false);
  }

  // Außenspiegel
  for (const [s, seite] of SEITEN) {
    const g = new THREE.Group();
    g.add(an(kiste(0.12, 0.1, 0.18, mat.lack, 0.035), 0, 0, 0));
    g.add(an(kiste(0.005, 0.08, 0.15, mat.chrom), -0.062, 0, 0));
    g.add(an(kiste(0.05, 0.03, 0.08, mat.kunststoff), 0.01, -0.02, -s * 0.11));
    g.position.set(xCowl - 0.1, gurt + 0.07, s * (W / 2 + 0.06));
    teil(g, koerper, 'spiegel', `Außenspiegel ${seite}`, [0, 0.35, s * 2.2], false);
  }

  // Scheibenwischer
  {
    const g = new THREE.Group();
    for (const z of [-0.25, 0.3]) {
      const w = an(kiste(0.03, 0.015, W * 0.33, mat.kunststoff), 0, 0, z);
      w.rotation.y = 0.15;
      g.add(w);
    }
    g.position.set(xCowl - 0.06, hoehe(P.cowl) + 0.03, 0);
    teil(g, koerper, 'wischer', 'Scheibenwischer', [0.9, 1.2, 0], false);
  }

  // ===================== LICHT =====================
  const lichtY = Math.min(haubeY - 0.05, gc + 0.45);
  for (const [s, seite] of SEITEN) {
    const g = new THREE.Group();
    g.add(an(kiste(0.14, 0.1, 0.34, mat.kunststoff, 0.02), 0, 0, 0));
    g.add(an(kiste(0.02, 0.1, 0.34, mat.lichtGlas, 0.01), 0.07, 0, 0));
    const birne = mesh(new THREE.SphereGeometry(0.035, 16, 12), mat.lichtV); birne.position.set(0.05, 0, s * 0.06); g.add(birne);
    g.add(an(kiste(0.012, 0.015, 0.3, mat.lichtV), 0.075, -0.035, 0));
    g.position.set(vorderkante(lichtY) - 0.03, lichtY, s * (W / 2 - 0.24));
    teil(g, koerper, 'scheinwerfer', `Scheinwerfer ${seite}`, [2.0, 0.2, s * 0.5], s < 0);
  }
  const rueckY = Math.min(heckObenY + 0.1, gurt - 0.05);
  for (const [s, seite] of SEITEN) {
    const g = new THREE.Group();
    g.add(an(kiste(0.1, 0.09, 0.38, mat.kunststoff, 0.02), 0, 0, 0));
    g.add(an(kiste(0.02, 0.085, 0.37, mat.lichtH, 0.01), -0.05, 0, 0));
    g.position.set(hinterkante(rueckY) + 0.035, rueckY, s * (W / 2 - 0.23));
    teil(g, koerper, 'rueckleuchte', `Rückleuchte ${seite}`, [-2.0, 0.2, s * 0.5], s < 0);
  }

  // ===================== INNENRAUM =====================
  const sitzX = xCowl - (auto.form === 'super' ? 0.8 : 0.95);
  const sitzY = bodenY + 0.1;
  function sitz(breite, mass) {
    const g = new THREE.Group();
    g.add(an(kiste(0.4, 0.1, breite * 0.8, mat.kunststoff), 0, -0.04, 0));
    g.add(an(kiste(0.5, 0.12, breite, mat.innen, 0.04), 0, 0.06, 0));
    g.add(an(kiste(0.505, 0.004, 0.006, mat.naht), 0, 0.122, breite * 0.22));
    g.add(an(kiste(0.505, 0.004, 0.006, mat.naht), 0, 0.122, -breite * 0.22));
    const lehne = new THREE.Group();
    lehne.add(an(kiste(0.12, 0.6, breite, mat.innen, 0.04), 0, 0.3, 0));
    if (breite < 0.6) {
      lehne.add(an(kiste(0.16, 0.48, 0.07, mat.innen, 0.03), 0.02, 0.27, breite / 2 - 0.02));
      lehne.add(an(kiste(0.16, 0.48, 0.07, mat.innen, 0.03), 0.02, 0.27, -breite / 2 + 0.02));
      lehne.add(an(kiste(0.1, 0.17, 0.27, mat.innen, 0.04), 0, 0.7, 0));
    } else {
      for (const z of [-breite * 0.33, 0, breite * 0.33]) lehne.add(an(kiste(0.1, 0.15, 0.25, mat.innen, 0.04), 0, 0.68, z));
    }
    for (const z of [-breite * 0.22, breite * 0.22]) lehne.add(an(kiste(0.006, 0.5, 0.006, mat.naht), 0.062, 0.3, z));
    lehne.position.set(-0.24, 0.06, 0);
    lehne.rotation.z = 0.22;
    g.add(lehne);
    g.scale.setScalar(mass);
    return g;
  }
  for (const [s, seite] of SEITEN) {
    const g = sitz(0.5, 1);
    g.position.set(sitzX, sitzY, s * W * 0.22);
    teil(g, koerper, 'sitz', s < 0 ? 'Fahrersitz' : 'Beifahrersitz', [0, 1.1, s * 0.55], s < 0);
  }
  if (auto.sitze === 5) {
    const g = sitz(W * 0.68, 1);
    g.position.set(sitzX - 0.85, sitzY + 0.02, 0);
    teil(g, koerper, 'rueckbank', 'Rückbank', [-0.3, 1.1, 0], false);
  } else if (auto.sitze === 4) {
    for (const [s, seite] of SEITEN) {
      const g = sitz(0.42, 0.78);
      g.position.set(sitzX - 0.75, sitzY + 0.02, s * W * 0.2);
      teil(g, koerper, 'rueckbank', `Notsitz hinten ${seite}`, [-0.3, 1.1, s * 0.4], false);
    }
  }
  // Lenkrad + Lenksäule (Linkslenker: Fahrer sitzt links = -z)
  const neigung = -0.4;
  const lrPos = new THREE.Vector3(sitzX + 0.5, gurt - 0.06, -W * 0.22);
  {
    const g = new THREE.Group();
    const ring = mesh(new THREE.TorusGeometry(0.175, 0.02, 12, 40), mat.innen);
    ring.rotation.y = Math.PI / 2; g.add(ring);
    for (const a of [0, Math.PI * 0.85, -Math.PI * 0.85]) {
      const sp = kiste(0.02, 0.16, 0.035, mat.kunststoff);
      sp.position.set(0, -Math.cos(a) * 0.08, Math.sin(a) * 0.08); sp.rotation.x = -a; g.add(sp);
    }
    g.add(an(rolle(0.065, 0.06, mat.kunststoff, 24, 'x'), 0.01, 0, 0));
    g.position.copy(lrPos); g.rotation.z = neigung;
    teil(g, koerper, 'lenkrad', 'Lenkrad mit Airbag', [-0.6, 0.9, 0]);
  }
  {
    const r = new THREE.Vector3(Math.cos(neigung), Math.sin(neigung), 0);
    const g = rolle(0.025, 0.5, mat.metall, 12);
    g.position.copy(lrPos).addScaledVector(r, 0.27);
    g.rotation.z = neigung - Math.PI / 2;
    teil(g, koerper, 'lenksaeule', 'Lenksäule', [-0.2, 0.55, 0], false);
  }
  // Armaturenbrett
  {
    const g = new THREE.Group();
    g.add(an(kiste(0.38, 0.24, W - 0.24, mat.innenDunkel, 0.05), 0, 0, 0));
    g.add(an(kiste(0.02, 0.04, W - 0.34, mat.dekor), -0.19, -0.03, 0));
    g.add(an(kiste(0.06, 0.1, 0.3, mat.kunststoff, 0.015), -0.17, 0.1, -W * 0.22));
    g.add(an(kiste(0.02, 0.12, 0.26, mat.bildschirm, 0.01), -0.2, 0.06, 0));
    g.position.set(xCowl - 0.21, gurt - 0.1, 0);
    teil(g, koerper, 'armaturen', 'Armaturenbrett', [0.35, 1.3, 0]);
  }
  // Mittelkonsole
  {
    const g = new THREE.Group();
    g.add(an(kiste(0.7, 0.18, 0.2, mat.innenDunkel, 0.03), 0, 0, 0));
    g.add(an(kiste(0.5, 0.01, 0.16, mat.dekor), 0.05, 0.091, 0));
    g.add(an(rolle(0.008, 0.12, mat.metall, 8), 0.15, 0.15, 0));
    g.add(an(new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), mat.innen), 0.15, 0.21, 0));
    g.position.set(xCowl - 0.62, bodenY + 0.12, 0);
    teil(g, koerper, 'mittelkonsole', 'Mittelkonsole', [0, 0.6, 0], false);
  }

  // ===================== MOTOR & ANTRIEB =====================
  const breiteMotorraum = W - 0.3;
  if (!elektro) {
    const m = auto.motor;
    const reihen = m.art === 'reihe' ? 1 : 2;
    const proReihe = Math.ceil(m.zyl / reihen);
    const ll = Math.min(0.1 * proReihe + 0.18, m.art === 'w' ? 0.8 : 1);
    const hb = m.art === 'boxer' ? 0.26 : 0.32;
    const wb = Math.min(m.art === 'reihe' ? 0.3 : m.art === 'boxer' ? 0.62 : m.art === 'w' ? 0.7 : 0.52, breiteMotorraum);
    const quer = !!auto.quer;
    const cx = auto.lage === 'vorne' ? (quer ? xVA - 0.08 : xVA - 0.22)
      : auto.lage === 'hinten' ? xHA - ll / 2 - 0.05 : xHA + ll / 2 + 0.05;
    const cy = gc + 0.13 + hb / 2;
    const ry = quer ? Math.PI / 2 : 0;
    // Motor-Koordinaten (lx = entlang Kurbelwelle) -> Auto-Koordinaten
    const pos = (lx, ly, lz) => quer ? new THREE.Vector3(cx + lz, cy + ly, -lx) : new THREE.Vector3(cx + lx, cy + ly, lz);
    const richt = (lx, ly, lz) => quer ? [lz, ly, -lx] : [lx, ly, lz];
    const motorTeil = (obj, lx, ly, lz, typ, name, weg, haupt = true) => {
      const g = obj.isGroup ? obj : gruppe(obj);
      g.position.copy(pos(lx, ly, lz)); g.rotation.y = ry;
      return teil(g, koerper, typ, name, weg, haupt);
    };

    // Motorblock
    motorTeil(kiste(ll, hb, wb, mat.motor, 0.03), 0, 0, 0, 'motorblock',
      `Motorblock (${m.zyl} Zylinder${m.art === 'boxer' ? ', Boxer' : m.art === 'v' ? ', V-Motor' : m.art === 'w' ? ', W-Motor' : ''})`, [0, 1.0, 0]);

    // Zylinderkopf/-köpfe und Ventildeckel mit Zündspulen
    const kopf = new THREE.Group(), deckel = new THREE.Group();
    const spulen = (g, x0, y, z) => {
      for (let i = 0; i < proReihe; i++) {
        g.add(an(rolle(0.017, 0.05, mat.spule, 10), x0 + (i + 0.5) * ((ll - 0.12) / proReihe), y, z));
      }
    };
    if (m.art === 'reihe') {
      kopf.add(an(kiste(ll * 0.98, 0.1, wb * 0.85, mat.motor, 0.02), 0, 0, 0));
      deckel.add(an(kiste(ll * 0.92, 0.06, wb * 0.7, mat.motorDeckel, 0.025), 0, 0, 0));
      spulen(deckel, -ll / 2 + 0.06, 0.045, 0);
      deckel.add(an(rolle(0.028, 0.03, mat.oeldeckel, 16), ll * 0.32, 0.04, wb * 0.18));
      motorTeil(kopf, 0, hb / 2 + 0.05, 0, 'zylinderkopf', 'Zylinderkopf', [0, 1.45, 0], false);
      motorTeil(deckel, 0, hb / 2 + 0.13, 0, 'ventildeckel', 'Ventildeckel mit Zündspulen', [0, 1.9, 0]);
    } else if (m.art === 'boxer') {
      for (const s of [-1, 1]) {
        kopf.add(an(kiste(ll * 0.95, hb * 0.8, 0.1, mat.motor, 0.02), 0, 0, s * (wb / 2 + 0.05)));
        deckel.add(an(kiste(ll * 0.9, hb * 0.7, 0.05, mat.motorDeckel, 0.02), 0, 0, s * (wb / 2 + 0.125)));
      }
      deckel.add(an(rolle(0.028, 0.03, mat.oeldeckel, 16), ll * 0.3, hb / 2 + 0.02, 0));
      motorTeil(kopf, 0, 0, 0, 'zylinderkopf', 'Zylinderköpfe (2 Stück)', [0, 1.45, 0], false);
      motorTeil(deckel, 0, 0, 0, 'ventildeckel', 'Ventildeckel', [0, 1.9, 0]);
    } else {
      for (const s of [-1, 1]) {
        const kk = an(kiste(ll * 0.98, 0.1, wb * 0.42, mat.motor, 0.02), 0, 0, s * wb * 0.27);
        kk.rotation.x = s * 0.45; kopf.add(kk);
        const dd = new THREE.Group();
        dd.add(kiste(ll * 0.92, 0.06, wb * 0.34, mat.motorDeckel, 0.025));
        spulen(dd, -ll / 2 + 0.06, 0.045, 0);
        dd.position.set(0, 0.08, s * wb * 0.3); dd.rotation.x = s * 0.45;
        deckel.add(dd);
      }
      deckel.add(an(rolle(0.028, 0.03, mat.oeldeckel, 16), ll * 0.35, 0.06, 0));
      motorTeil(kopf, 0, hb / 2 + 0.04, 0, 'zylinderkopf', 'Zylinderköpfe (2 Stück)', [0, 1.45, 0], false);
      motorTeil(deckel, 0, hb / 2 + 0.1, 0, 'ventildeckel', 'Ventildeckel mit Zündspulen', [0, 1.9, 0]);
    }

    // Ölwanne + Ölablassschraube (die "Mutter unter dem Motor")
    motorTeil(kiste(ll * 0.85, 0.1, wb * 0.72, mat.motorDunkel, 0.02), 0, -hb / 2 - 0.05, 0, 'oelwanne', 'Ölwanne', [0, -0.55, 0], false);
    motorTeil(rolle(0.017, 0.03, mat.chrom, 6), -ll * 0.3, -hb / 2 - 0.115, 0, 'oelablass', 'Ölablassschraube', [0, -1.0, 0]);
    // Ölfilter
    motorTeil(rolle(0.045, 0.11, mat.oelfilter, 20, 'z'), ll * 0.15, -hb * 0.15, wb / 2 + 0.055, 'oelfilter', 'Ölfilter', [...richt(0, 0.8, 0.6)].map((v, i) => i === 1 ? 0.8 : v));
    // Lichtmaschine
    motorTeil(rolle(0.06, 0.12, mat.metall, 20, 'x'), ll / 2 - 0.06, hb * 0.25, -wb / 2 - 0.07, 'lichtmaschine', 'Lichtmaschine', [...richt(0, 0.9, -0.6)].map((v, i) => i === 1 ? 0.9 : v));
    // Luftfilterkasten
    motorTeil(kiste(0.3, 0.12, 0.24, mat.kunststoff, 0.03), -ll * 0.1, hb / 2 - 0.04, -(wb / 2 + 0.17), 'luftfilter', 'Luftfilterkasten', [0, 1.6, quer ? 0 : -0.5]);
    // Getriebe
    const gx = auto.lage === 'hinten' ? ll / 2 + 0.26 : quer ? ll / 2 + 0.2 : -ll / 2 - 0.26;
    const gName = auto.energie === 'hybrid' ? 'Hybridgetriebe mit 2 E-Maschinen' : 'Getriebe';
    const gWeg = richt(Math.sign(gx) * 0.8, 0, 0); gWeg[1] = 0.25;
    motorTeil(kiste(0.46, hb * 0.85, Math.max(0.3, wb * 0.6), mat.motor, 0.05), gx, -0.03, 0, 'getriebe', gName, gWeg);
    // Abgaskrümmer
    const kr = new THREE.Group();
    kr.add(an(kiste(ll * 0.7, 0.05, 0.06, mat.auspuff, 0.02), 0, 0, 0));
    motorTeil(kr, 0, -hb * 0.15, -(wb / 2 + 0.05), 'kruemmer', 'Abgaskrümmer', [...richt(0, 0.4, -0.9)].map((v, i) => i === 1 ? 0.4 : v), false);

    // Auspuffanlage
    const auspuffY = gc + 0.03;
    if (vorneMotor) {
      const katX = xCowl - 0.2, msdX = (xCowl + xHA) / 2 - 0.25;
      const kat = rolle(0.065, 0.36, mat.auspuff, 18, 'x'); kat.position.set(katX, auspuffY, 0.14);
      teil(kat, koerper, 'kat', 'Katalysator', [0, -0.75, 0.3], false);
      const msd = new THREE.Group();
      msd.add(an(rolle(0.085, 0.45, mat.auspuff, 18, 'x'), 0, 0, 0));
      const rohrA = katX - 0.18, rohrB = R + 0.55;   // Rohr vom Kat bis zum Endschalldämpfer
      msd.add(an(rolle(0.025, rohrA - rohrB, mat.auspuff, 10, 'x'), (rohrA + rohrB) / 2 - msdX, 0, 0));
      msd.position.set(msdX, auspuffY, 0.14);
      teil(msd, koerper, 'schalldaempfer', 'Mittelschalldämpfer', [0, -0.95, 0.3], false);
    }
    const esd = new THREE.Group();
    esd.add(an(rolle(0.11, W * 0.38, mat.auspuff, 20, 'z'), 0, 0, 0));
    for (const z of [-0.12, 0.12]) esd.add(an(rolle(0.035, 0.22, mat.chrom, 14, 'x'), -0.16, -0.02, (W * 0.12) + z * 0.6));
    esd.position.set(R + 0.4, gc + 0.09, 0.1);
    teil(esd, koerper, 'schalldaempfer', 'Endschalldämpfer mit Endrohren', [-0.9, -0.6, 0]);

    // Tank
    const tank = kiste(0.42, 0.2, W * 0.5, mat.kunststoff, 0.05);
    tank.position.set(vorneMotor ? xHA + 0.45 : xVA - 0.05, gc + 0.14, 0);
    teil(tank, koerper, 'tank', 'Kraftstofftank', [0, -0.8, 0], false);

    // Kardanwelle + Differential (Frontmotor längs mit Hinterradantrieb)
    if (vorneMotor && !quer && auto.angetrieben !== 'vorne') {
      const x0 = cx - ll / 2 - 0.5, x1 = xHA + 0.15;
      const kw = rolle(0.035, x0 - x1, mat.metall, 12, 'x'); kw.position.set((x0 + x1) / 2, gc + 0.11, 0);
      teil(kw, koerper, 'kardanwelle', 'Kardanwelle', [0, -0.5, 0], false);
    }
    if (auto.angetrieben !== 'vorne' && vorneMotor) {
      const d = mesh(new THREE.SphereGeometry(0.12, 18, 14), mat.motorDunkel); d.scale.set(1, 0.85, 1.1);
      d.position.set(xHA, rad - 0.02, 0);
      teil(d, fahrwerk, 'differential', 'Differential hinten', [0, -0.5, 0], false);
    }
    // Hybrid-Batterie
    if (auto.energie === 'hybrid') {
      const hv = kiste(0.25, 0.3, W * 0.7, mat.hv, 0.03); hv.position.set(sitzX - 1.25, bodenY + 0.17, 0);
      teil(hv, koerper, 'hvbatterie', 'Hochvoltbatterie (Hybrid)', [-0.6, 1.2, 0]);
    }
  } else {
    // Elektroauto: Batterie im Boden, Motor an der Hinterachse
    const hv = kiste(xVA - xHA - 0.95, 0.11, W - 0.36, mat.hv, 0.02);
    hv.position.set((xVA + xHA) / 2, gc + 0.065, 0);
    teil(hv, koerper, 'hvbatterie', 'Hochvoltbatterie (Akku)', [0, -0.9, 0]);
    const em = rolle(0.14, 0.38, mat.motor, 28, 'z'); em.position.set(xHA, rad, 0.05);
    teil(em, fahrwerk, 'emotor', 'Elektromotor mit Getriebe', [0, 1.0, 0]);
    const le = kiste(0.3, 0.1, 0.36, mat.motorDeckel, 0.02); le.position.set(xHA + 0.05, rad + 0.2, 0);
    teil(le, fahrwerk, 'leistungselektronik', 'Leistungselektronik (Wechselrichter)', [0, 1.5, 0], false);
  }

  // Kühler + Lüfter (vorne, auch beim E-Auto für Batterie und Klima)
  const kx = F - bl - 0.05, khoehe = Math.min(0.36, haubeY - gc - 0.14);
  const kuehl = kiste(0.05, khoehe, W * 0.58, mat.kuehler, 0.01); kuehl.position.set(kx, gc + 0.08 + khoehe / 2, 0);
  teil(kuehl, koerper, 'kuehler', elektro ? 'Kühler (Batterie & Klima)' : 'Kühler', [1.15, 0.2, 0]);
  const lf = new THREE.Group();
  lf.add(rolle(0.15, 0.05, mat.kunststoff, 24, 'x'));
  for (let i = 0; i < 7; i++) { const b = kiste(0.01, 0.13, 0.04, mat.kunststoff); b.position.set(-0.01, Math.cos(i) * 0.07, Math.sin(i) * 0.07); b.rotation.x = -i; lf.add(b); }
  lf.position.set(kx - 0.07, gc + 0.08 + khoehe / 2, 0);
  teil(lf, koerper, 'luefter', 'Kühlerlüfter', [0.75, 0.2, 0], false);

  // 12-V-Batterie
  const bat = new THREE.Group();
  bat.add(kiste(0.25, 0.19, 0.17, mat.batterie, 0.01));
  bat.add(an(rolle(0.012, 0.03, mat.plus, 10), 0.08, 0.1, 0.05));
  bat.add(an(rolle(0.012, 0.03, mat.kunststoff, 10), -0.08, 0.1, 0.05));
  if (vorneMotor) bat.position.set(xVA + 0.02, gc + 0.38, -(W / 2 - 0.3));
  else bat.position.set(xVA + 0.12, gc + 0.3, 0.25);
  teil(bat, koerper, 'batterie', 'Starterbatterie 12 V', [0.3, 1.2, -0.4]);

  // ===================== FAHRWERK & RÄDER =====================
  const tw = auto.form === 'super' ? 0.3 : Math.min(0.28, Math.max(0.2, 0.2 + (W - 1.7) * 0.35));
  const zW = W / 2 - tw / 2 - 0.025;
  const rr = Math.min(cfg.zoll * 0.0254 / 2, rad - 0.06);    // Felgenradius aus Zoll
  const angetriebenVorne = auto.angetrieben !== 'hinten';
  const angetriebenHinten = auto.angetrieben !== 'vorne';

  function felge(s) {
    const g = new THREE.Group();
    const bett = mesh(new THREE.CylinderGeometry(rr, rr, tw * 0.88, 40, 1, true), mat.felge); bett.rotation.x = Math.PI / 2; g.add(bett);
    const horn = mesh(new THREE.TorusGeometry(rr, 0.012, 8, 48), mat.felge); horn.position.z = s * tw * 0.44; g.add(horn);
    const fz = s * tw * 0.38;
    g.add(an(rolle(0.07, 0.06, mat.felge, 24, 'z'), 0, 0, fz - s * 0.02));
    const design = cfg.felgeDesign;
    if (design === 'turbine') {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2, rm = (rr + 0.06) / 2;
        const b = kiste(rr - 0.06, 0.05, 0.012, mat.felge);
        b.position.set(Math.cos(a) * rm, Math.sin(a) * rm, fz);
        b.rotation.set(s * 0.6, 0, a, 'ZXY');
        g.add(b);
      }
    } else {
      const anzahl = design === 'viel' ? 10 : 5;
      const dicke = design === 'viel' ? 0.022 : 0.05;
      for (let i = 0; i < anzahl; i++) {
        const a = (i / anzahl) * Math.PI * 2, rm = (rr + 0.06) / 2;
        const sp = kiste(rr - 0.055, dicke, 0.035, mat.felge, 0.008);
        sp.position.set(Math.cos(a) * rm, Math.sin(a) * rm, fz);
        sp.rotation.z = a;
        g.add(sp);
        if (design === 'fuenf') {   // Doppelspeiche
          const sp2 = kiste(rr - 0.08, 0.02, 0.03, mat.felge, 0.006);
          const a2 = a + Math.PI / anzahl;
          sp2.position.set(Math.cos(a2) * (rm + 0.01), Math.sin(a2) * (rm + 0.01), fz);
          sp2.rotation.z = a2; g.add(sp2);
        }
      }
    }
    g.add(an(rolle(0.035, 0.015, mat.kunststoff, 20, 'z'), 0, 0, fz + s * 0.025));
    return g;
  }

  const achsen = [[xVA, 'vorne'], [xHA, 'hinten']];
  for (const [xa, achse] of achsen) {
    for (const [s, seite] of SEITEN) {
      const name = `${achse} ${seite}`;
      const haupt = achse === 'vorne' && s < 0;    // nur ein Rad wird beschriftet
      const zMitte = s * zW;
      // Reifen
      const rf = mesh(reifenGeo(rad, rr + 0.005, tw), mat.gummi);
      rf.position.set(xa, rad, zMitte);
      teil(rf, fahrwerk, 'reifen', `Reifen ${name}`, [0, 0, s * 2.7], haupt);
      // Felge
      const fg = felge(s); fg.position.set(xa, rad, zMitte);
      teil(fg, fahrwerk, 'felge', `Felge ${name} (${cfg.zoll} Zoll)`, [0, 0, s * 2.15], false);
      // Radschrauben
      const rs = new THREE.Group();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        rs.add(an(rolle(0.011, 0.03, mat.chrom, 6, 'z'), Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0));
      }
      rs.position.set(xa, rad, zMitte + s * (tw * 0.38 + 0.01));
      teil(rs, fahrwerk, 'radschrauben', `Radschrauben ${name}`, [0, 0, s * 3.1], haupt);
      // Bremsscheibe
      const rd = rr - 0.035;
      const bs = new THREE.Group();
      bs.add(rolle(rd, 0.028, mat.bremse, 40, 'z'));
      bs.add(an(rolle(0.085, 0.06, mat.motorDunkel, 24, 'z'), 0, 0, s * 0.02));
      bs.position.set(xa, rad, zMitte - s * tw * 0.12);
      teil(bs, fahrwerk, 'bremsscheibe', `Bremsscheibe ${name}`, [0, 0, s * 1.3], haupt);
      // Bremssattel
      const th = 2.2;
      const sa = kiste(0.065, Math.min(0.16, rd * 0.7), 0.085, mat.sattel, 0.015);
      sa.position.set(xa + Math.cos(th) * (rd - 0.025), rad + Math.sin(th) * (rd - 0.025), zMitte - s * tw * 0.12);
      sa.rotation.z = th;
      teil(sa, fahrwerk, 'bremssattel', `Bremssattel ${name}`, [0, 0.35, s * 1.65], haupt);
      // Federbein
      const fb = new THREE.Group();
      fb.add(mesh(new THREE.TubeGeometry(new Spirale(0.055, 0.3, 6), 120, 0.009, 6), mat.feder));
      fb.add(rolle(0.024, 0.46, mat.metall, 12));
      fb.add(an(rolle(0.07, 0.015, mat.metall, 20), 0, 0.17, 0));
      fb.position.set(xa, rad + 0.27, s * (zW - tw / 2 - 0.08));
      teil(fb, fahrwerk, 'federbein', `Federbein ${name}`, [0, 0.55, s * 0.85], haupt);
      // Querlenker
      const ql = kiste(0.08, 0.035, 0.36, mat.metall, 0.01);
      ql.position.set(xa, rad - 0.11, s * (zW - tw / 2 - 0.2));
      teil(ql, fahrwerk, 'querlenker', `Querlenker ${name}`, [0, -0.45, s * 0.5], haupt);
      // Antriebswelle
      if ((achse === 'vorne' && angetriebenVorne) || (achse === 'hinten' && angetriebenHinten)) {
        const laenge = zW - tw / 2 - 0.15;
        const aw = new THREE.Group();
        aw.add(rolle(0.022, laenge, mat.metall, 12, 'z'));
        aw.add(an(rolle(0.045, 0.08, mat.gummi, 14, 'z'), 0, 0, s * (laenge / 2 - 0.05)));
        aw.add(an(rolle(0.045, 0.08, mat.gummi, 14, 'z'), 0, 0, -s * (laenge / 2 - 0.05)));
        aw.position.set(xa, rad, s * (0.14 + laenge / 2));
        teil(aw, fahrwerk, 'antriebswelle', `Antriebswelle ${name}`, [0, -0.25, s * 1.0], haupt && achse === (angetriebenVorne ? 'vorne' : 'hinten'));
      }
    }
  }
  // Lenkgetriebe mit Spurstangen
  {
    const g = new THREE.Group();
    g.add(rolle(0.032, W * 0.5, mat.metall, 14, 'z'));
    for (const s of [-1, 1]) g.add(an(rolle(0.012, zW - W * 0.25 - tw / 2, mat.metall, 8, 'z'), 0, 0, s * (W * 0.25 + (zW - W * 0.25 - tw / 2) / 2)));
    g.position.set(xVA - 0.13, rad + 0.03, 0);
    teil(g, fahrwerk, 'lenkgetriebe', 'Lenkgetriebe mit Spurstangen', [0.35, -0.6, 0]);
  }

  // ===================== BODYKIT & SPOILER =====================
  if (cfg.splitter) {
    const sp = kiste(0.2, 0.022, W * 0.92, mat.kit, 0.008); sp.position.set(F - 0.04, gc - 0.005, 0);
    teil(sp, koerper, 'splitter', 'Frontsplitter', [1.9, -0.35, 0], false);
  }
  if (cfg.schweller) {
    for (const [s, seite] of SEITEN) {
      const sw = kiste(tuerStart - tuerEnde + 0.1, 0.07, 0.06, mat.kit, 0.015);
      sw.position.set((tuerStart + tuerEnde) / 2, gc + 0.035, s * (W / 2 + 0.005));
      teil(sw, koerper, 'schweller', `Seitenschweller ${seite}`, [0, -0.25, s * 1.05], false);
    }
  }
  if (cfg.diffusor) {
    const g = new THREE.Group();
    g.add(kiste(0.34, 0.02, W * 0.7, mat.kit));
    for (let i = -2; i <= 2; i++) g.add(an(kiste(0.34, 0.08, 0.012, mat.kit), 0, 0.04, i * W * 0.13));
    g.position.set(R + 0.14, gc + 0.02, 0);
    teil(g, koerper, 'diffusor', 'Heckdiffusor', [-1.95, -0.45, 0], false);
  }
  if (cfg.spoiler !== 'keiner') {
    const g = new THREE.Group();
    if (klappe) {
      // Dachspoiler über der Heckscheibe
      const y = hoehe(P.roofEnd);
      if (cfg.spoiler === 'lippe') g.add(an(kiste(0.24, 0.03, W - 0.25, mat.kit, 0.012), 0, 0, 0));
      else {
        g.add(an(kiste(0.3, 0.035, W - 0.2, mat.kit, 0.014), -0.05, 0.08, 0));
        for (const s of [-1, 1]) g.add(an(kiste(0.12, 0.09, 0.03, mat.kit), 0, 0.03, s * (W / 2 - 0.2)));
      }
      g.position.set(xDachEnde - 0.06, y + 0.01, 0);
    } else {
      const xS = R + bl * 0.4 + 0.12;
      const y = hoehe(uVon(xS));
      if (cfg.spoiler === 'lippe') {
        const l = kiste(0.12, 0.035, W - 0.3, mat.kit, 0.012); l.rotation.z = -0.25; g.add(l);
      } else {
        const fl = kiste(0.3, 0.032, W - 0.08, mat.kit, 0.014); fl.position.y = 0.24; fl.rotation.z = -0.12; g.add(fl);
        for (const s of [-1, 1]) {
          g.add(an(kiste(0.08, 0.22, 0.025, mat.kit), 0.02, 0.11, s * (W / 2 - 0.35)));
          g.add(an(kiste(0.34, 0.12, 0.012, mat.kit), 0, 0.24, s * (W / 2 - 0.045)));
        }
      }
      g.position.set(xS, y + 0.015, 0);
    }
    teil(g, koerper, 'spoiler', cfg.spoiler === 'lippe' ? 'Spoilerlippe' : 'Heckflügel', [-0.5, 2.45, 0], false);
  }

  // Mittelpunkt jedes Teils merken (für Beschriftungen)
  wurzel.updateMatrixWorld(true);
  const box = new THREE.Box3(), mitte = new THREE.Vector3();
  for (const t of teile) {
    box.setFromObject(t.obj).getCenter(mitte);
    t.mitte = t.obj.worldToLocal(mitte.clone());
  }

  return { wurzel, koerper, fahrwerk, teile, masse: { L, W, H } };
}
