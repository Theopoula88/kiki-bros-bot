// =====================================================================
//  Micks AutoMix – Bauplan: baut ein Auto aus lauter Einzelteilen
// ---------------------------------------------------------------------
//  So entsteht die Karosserie:
//   1. Jede Karosserieform (bzw. jedes Modell) hat eine Seitenansicht.
//      Diese Linie wird weich geglättet (Spline).
//   2. Aus der Seitenansicht "schneiden" wir Motorhaube, Türen, Dach …
//      heraus – wie mit einer Schere – und machen sie 3D (extrudieren).
//   3. Danach werden ALLE Blechteile gemeinsam "verformt":
//      runde Ecken, gewölbtes Dach, nach innen geneigte Fenster,
//      ausgestellte Radläufe. Weil alle Teile dieselbe Verformung
//      bekommen, passen sie weiterhin genau zusammen.
//   4. Modell-Merkmale (Grill, Scheinwerfer, Sideblade …) kommen dazu.
//
//  Jedes Teil bekommt einen "Weg": die Richtung, in die es fliegt,
//  wenn man das Auto auseinandernimmt.
// =====================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------------
//  Standard-Silhouetten der Karosserieformen
//  pts:  [u, h]  u = 0 vorne … 1 hinten,  h = Höhe als Anteil der Autohöhe
//  cowl  = Ende der Motorhaube / Anfang Frontscheibe
//  wsTop = Oberkante Frontscheibe,  roofEnd = Ende Dach,  rgEnd = Ende Heckscheibe
//  gurt  = Fensterunterkante (Gürtellinie)
//  vorne/hinten = Lage der Achsen,  gc = Bodenfreiheit,  rad = Reifenradius
//  (Einzelne Modelle können das in autos.js mit "profil" überschreiben.)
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
  coupe: { pts: [[0, .32], [.02, .42], [.07, .50], [.16, .60], [.25, .57], [.33, .58], [.49, .96], [.56, 1], [.66, .97], [.86, .72], [.95, .66], [1, .56], [1, .32]],
    cowl: .33, wsTop: .49, roofEnd: .66, rgEnd: .86, gurt: .58, heck: 'deckel', vorne: .16, hinten: .20, gc: .11, rad: .33 },
  super: { pts: [[0, .30], [.02, .42], [.08, .56], [.20, .70], [.30, .60], [.43, .92], [.50, 1], [.60, .98], [.75, .80], [.82, .74], [.95, .70], [1, .60], [1, .30]],
    cowl: .30, wsTop: .43, roofEnd: .60, rgEnd: .75, gurt: .55, heck: 'deckel', vorne: .20, hinten: .22, gc: .10, rad: .35 },
};

// Wie stark verformt wird (je Karosserieform)
const FORM = {
  schraeg: { endV: .6, rundV: .18, endH: .55, rundH: .16, th: .17, wolb: .05, flare: .025, bauch: .03 },
  limo: { endV: .65, rundV: .18, endH: .6, rundH: .17, th: .17, wolb: .05, flare: .025, bauch: .03 },
  kombi: { endV: .65, rundV: .18, endH: .5, rundH: .13, th: .16, wolb: .05, flare: .025, bauch: .03 },
  suv: { endV: .6, rundV: .16, endH: .5, rundH: .12, th: .12, wolb: .05, flare: .035, bauch: .025 },
  coupe: { endV: .85, rundV: .24, endH: .85, rundH: .26, th: .22, wolb: .07, flare: .05, bauch: .035 },
  super: { endV: .9, rundV: .22, endH: .7, rundH: .18, th: .26, wolb: .07, flare: .055, bauch: .035 },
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
const klemme = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const glatt = t => t * t * (3 - 2 * t);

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
// Flache Form (in der Ebene quer zum Auto) – z. B. für Kühlergrills
function frontForm(umriss, dicke, m, loecher = []) {
  const s = new THREE.Shape(umriss.map(p => new THREE.Vector2(p[0], p[1])));
  loecher.forEach(l => s.holes.push(new THREE.Path(l.map(p => new THREE.Vector2(p[0], p[1])))));
  const g = new THREE.ExtrudeGeometry(s, { depth: dicke, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1, curveSegments: 12 });
  g.translate(0, 0, -dicke / 2);
  g.rotateY(Math.PI / 2);         // Fläche zeigt jetzt nach vorne (+x)
  return mesh(g, m);
}
function bogenUmriss(cx, cy, rx, ry, a0, a1, n = 20) {
  const p = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return p;
}
function abgerundetesRechteck(b, h, r, n = 6) {
  const p = [];
  const ecken = [[b / 2 - r, h / 2 - r, 0], [-b / 2 + r, h / 2 - r, Math.PI / 2], [-b / 2 + r, -h / 2 + r, Math.PI], [b / 2 - r, -h / 2 + r, Math.PI * 1.5]];
  for (const [cx, cy, a0] of ecken) for (let i = 0; i <= n; i++) { const a = a0 + (Math.PI / 2) * i / n; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return p;
}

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
  const pts = [[ri, -s + 0.012], [r - 0.045, -s], [r - 0.014, -s + 0.012], [r, -s + 0.045], [r, s - 0.045], [r - 0.014, s - 0.012], [r - 0.045, s], [ri, s - 0.012]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 64);
  g.rotateX(Math.PI / 2);
  return g;
}

// =====================================================================
//  Das Auto bauen
// =====================================================================
export function baueAuto(auto, cfg, mat) {
  const P = { ...PROFILE[auto.form], ...(auto.profil || {}) };
  const V = { ...FORM[auto.form], ...(auto.verformung || {}) };
  const stil = { grill: 'quer', licht: 'rechteck', ruecklicht: 'rechteck', ...(auto.stil || {}) };
  const L = auto.l, W = auto.b, H = auto.h, F = L / 2, R = -L / 2, W2 = W / 2;
  const gc = P.gc, rad = P.rad;
  const X = u => F - u * L;          // Anteil (vorne->hinten) in x-Koordinate
  const k = L / 4.4;                 // Maßstab für die Explosionswege

  // ---- Seitenlinie weich glätten (Catmull-Rom-Spline)
  const kurve = new THREE.CatmullRomCurve3(P.pts.map(([u, f]) => new THREE.Vector3(X(u), f * H, 0)), false, 'centripetal');
  const OBEN = bereinigen(kurve.getPoints(160).map(v => [klemme(v.x, R, F), Math.min(v.y, H)]));

  // Höhe der Oberkante an einer Stelle u (höchster Treffer)
  const hoehe = u => {
    const x = X(u);
    let best = -Infinity;
    for (let i = 0; i < OBEN.length - 1; i++) {
      const [xa, ya] = OBEN[i], [xb, yb] = OBEN[i + 1];
      if ((x <= xa && x >= xb) || (x >= xa && x <= xb)) {
        const t = Math.abs(xb - xa) < 1e-6 ? 0 : (x - xa) / (xb - xa);
        best = Math.max(best, ya + (yb - ya) * t);
      }
    }
    return best === -Infinity ? OBEN[0][1] : best;
  };
  const uVon = x => (F - x) / L;
  // x-Position der Vorder- bzw. Hinterkante in einer bestimmten Höhe
  const vorderkante = y => {
    for (let i = 0; i < OBEN.length - 1; i++) {
      const [xa, ya] = OBEN[i], [xb, yb] = OBEN[i + 1];
      if (y >= Math.min(ya, yb) && y <= Math.max(ya, yb)) return xa + (xb - xa) * ((y - ya) / ((yb - ya) || 1));
    }
    return F;
  };
  const hinterkante = y => {
    for (let i = OBEN.length - 1; i > 0; i--) {
      const [xa, ya] = OBEN[i], [xb, yb] = OBEN[i - 1];
      if (y >= Math.min(ya, yb) && y <= Math.max(ya, yb)) return xa + (xb - xa) * ((y - ya) / ((yb - ya) || 1));
    }
    return R;
  };

  const ra = rad + 0.045;                       // Radlauf-Radius
  const xVA = X(P.vorne), xHA = X(1 - P.hinten); // Vorder- und Hinterachse
  const gurt = P.gurt * H;
  const xCowl = X(P.cowl), xDachEnde = X(P.roofEnd), xHs = X(P.rgEnd);
  const bl = 0.22;                              // Länge der Stoßfänger
  const klappe = P.heck === 'klappe';

  // ---- Silhouette: oben von vorne nach hinten, unten mit Radläufen zurück
  const S = [...OBEN];
  S.push([R, gc + 0.08], [R + 0.12, gc]);
  for (const xa of [xHA, xVA]) {
    S.push([xa - ra, gc], [xa - ra, rad]);
    for (let i = 0; i <= 20; i++) { const a = Math.PI - (i / 20) * Math.PI; S.push([xa + Math.cos(a) * ra, rad + Math.sin(a) * ra]); }
    S.push([xa + ra, gc]);
  }
  S.push([F - 0.12, gc], [F, gc + 0.08]);
  const SIL = bereinigen(S);

  // Höhe der Motorhauben-Unterkante und des Heckdeckels
  let minV = Infinity; for (let i = 0; i <= 30; i++) minV = Math.min(minV, hoehe(bl / L + (P.cowl - bl / L) * i / 30));
  const haubeY = minV - 0.05;
  let minH = Infinity; for (let i = 0; i <= 30; i++) minH = Math.min(minH, hoehe(P.rgEnd + (1 - 0.4 * bl / L - P.rgEnd) * i / 30));
  const deckY = minH - 0.05;
  const xK = Math.max(xHs, R + 0.18);           // Vorderkante der Heckklappe
  const heckObenY = klappe ? 0.40 * H : deckY;  // Oberkante hinterer Stoßfänger

  // -------------------------------------------------------------------
  //  Die gemeinsame Verformung aller Blechteile
  // -------------------------------------------------------------------
  function verformPunkt(x, y, z) {
    const ax = Math.min(1.15, Math.abs(z) / W2);
    let zz = z, yy = y;
    // 1) runde Ecken vorne und hinten (Draufsicht)
    const tV = klemme((x - (F - V.endV)) / V.endV), tH = klemme(((R + V.endH) - x) / V.endH);
    zz *= 1 - (V.rundV * tV * tV + V.rundH * tH * tH) * ax * ax;
    // 2) Fenster und Dach neigen sich nach innen (Tumblehome)
    if (y > gurt) zz *= 1 - V.th * Math.pow(klemme((y - gurt) / (H - gurt)), 1.25);
    // 3) Seiten leicht nach außen gewölbt ("Bauch"), unten eingezogen
    zz *= 1 + V.bauch * Math.sin(Math.PI * klemme((y - gc) / (gurt - gc)));
    zz *= 1 - 0.05 * glatt(klemme((gc + 0.22 - y) / 0.22));
    // 4) ausgestellte Radläufe
    if (ax > 0.6) {
      for (const xa of [xVA, xHA]) {
        const d = Math.hypot(x - xa, y - rad);
        if (y > rad - 0.12 && d < ra + 0.2) zz *= 1 + V.flare * glatt(klemme(1 - Math.max(0, d - ra) / 0.2)) * glatt(klemme((ax - 0.6) / 0.3));
      }
    }
    // 5) Haube, Dach und Deckel leicht gewölbt
    yy -= V.wolb * ax * ax * glatt(klemme((y - (haubeY - 0.14)) / 0.16));
    return [x, yy, zz];
  }
  const vp = (x, y, z) => new THREE.Vector3(...verformPunkt(x, y, z));
  function fertig(geo) {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = verformPunkt(p.getX(i), p.getY(i), p.getZ(i));
      p.setXYZ(i, x, y, z);
    }
    const g = toCreasedNormals(geo, Math.PI / 5);   // weiche Flächen, scharfe Kanten bleiben
    if (g !== geo) geo.dispose();
    return g;
  }
  // Blechteil aus einem 2D-Umriss: zMitte = Lage quer, tiefe = Dicke/Breite
  // Ohne Fensterlöcher wird das Teil in waagrechte Streifen zerlegt –
  // so bekommt auch die Mitte einer Tür Punkte und kann sich wölben.
  function blech(poly, tiefe, zMitte, m, { fase = 0.012, loecher = [] } = {}) {
    if (!loecher.length && poly.length > 2) {
      const ys = poly.map(p => p[1]);
      const y0 = Math.min(...ys), y1 = Math.max(...ys);
      const n = Math.max(1, Math.round((y1 - y0) / 0.05));
      // senkrechte Schnitte im Bereich der Radläufe, damit diese offen bleiben
      const xSchnitte = [-99, 99];
      for (const xa of [xVA, xHA]) for (let j = 0; j <= 14; j++) xSchnitte.push(xa - ra - 0.01 + (2 * ra + 0.02) * j / 14);
      xSchnitte.sort((a, b) => a - b);
      const stuecke = [];
      for (let i = 0; i < n; i++) {
        const yu = y0 + (y1 - y0) * i / n, yo = y0 + (y1 - y0) * (i + 1) / n;
        const imRadlauf = yu < rad + ra + 0.01;
        const spalten = imRadlauf ? xSchnitte : [-99, 99];
        for (let j = 0; j < spalten.length - 1; j++) {
          const streifen = zuschneiden(poly, spalten[j], spalten[j + 1], yu, yo);
          if (streifen.length < 3 || flaeche(streifen) < 1e-6) continue;
          const sh = new THREE.Shape(streifen.map(p => new THREE.Vector2(p[0], p[1])));
          const g = new THREE.ExtrudeGeometry(sh, { depth: tiefe, steps: Math.max(1, Math.ceil(tiefe / 0.1)), bevelEnabled: false, curveSegments: 4 });
          g.translate(0, 0, zMitte - tiefe / 2);
          stuecke.push(g);
        }
      }
      if (stuecke.length) {
        const ganz = mergeGeometries(stuecke);
        stuecke.forEach(g => g.dispose());
        return mesh(fertig(ganz), m);
      }
    }
    const shape = new THREE.Shape(poly.map(p => new THREE.Vector2(p[0], p[1])));
    loecher.forEach(l => shape.holes.push(new THREE.Path(l.map(p => new THREE.Vector2(p[0], p[1])))));
    const d = Math.max(0.002, tiefe - 2 * fase);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: d, steps: Math.max(1, Math.ceil(d / 0.1)), bevelEnabled: fase > 0,
      bevelThickness: fase, bevelSize: fase, bevelSegments: 2, curveSegments: 4,
    });
    geo.translate(0, 0, zMitte - d / 2);
    return mesh(fertig(geo), m);
  }
  // Streifen, der genau der Oberkante folgt (Scheiben, Dach)
  function profilStreifen(u0, u1, dicke, breite, m, absenken = 0) {
    const xa = X(u0), xb = X(u1);
    const oben = [[xa, hoehe(u0)], ...OBEN.filter(p => p[0] < xa - 1e-3 && p[0] > xb + 1e-3), [xb, hoehe(u1)]]
      .map(([x, y]) => [x, y - absenken]);
    const unten = oben.map(([x, y]) => [x, y - dicke]).reverse();
    return blech(bereinigen([...oben, ...unten]), breite, 0, m, { fase: 0.004 });
  }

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
  const zAussen = s => s * (W2 - 0.035);

  const elektro = auto.energie === 'elektro';
  const vorneMotor = auto.lage === 'vorne';

  // ===================== KAROSSERIE =====================
  const tuerStart = Math.min(xCowl, xVA - ra - 0.03);
  const tuerEnde = Math.max(xDachEnde, xHA + ra + 0.03);
  const bodenY = gc + (elektro ? 0.16 : 0.05);

  // Rohbau: Boden, Schweller, Spritzwand
  {
    const g = new THREE.Group();
    g.add(an(kiste(L - 0.7, 0.05, W - 0.2, mat.rohbau), 0, bodenY, 0));
    for (const [s] of SEITEN) g.add(an(kiste(tuerStart - tuerEnde + 0.1, 0.14, 0.1, mat.kunststoff, 0.02), (tuerStart + tuerEnde) / 2, gc + 0.07, s * (W2 - 0.1)));
    g.add(an(kiste(0.04, gurt - gc - 0.2, W - 0.22, mat.rohbau), xCowl - 0.06, (gurt + gc) / 2 - 0.02, 0));
    if (!vorneMotor && !elektro) g.add(an(kiste(0.04, gurt - gc - 0.15, W - 0.22, mat.rohbau), xDachEnde + 0.05, (gurt + gc) / 2, 0));
    // Radhausschalen (schwarz), damit man nicht ins Auto schaut
    for (const xa of [xVA, xHA]) for (const [s] of SEITEN) {
      const rh = mesh(new THREE.CylinderGeometry(ra - 0.004, ra - 0.004, 0.42, 28, 1, true, -Math.PI / 2, Math.PI), mat.radhaus);
      rh.rotation.x = Math.PI / 2;
      rh.rotation.y = Math.PI / 2;
      const rhG = gruppe(rh); rhG.position.set(xa, rad, s * (W2 - 0.24));
      g.add(rhG);
    }
    teil(g, koerper, 'rohbau', 'Karosserie-Rohbau', [0, 0, 0]);
  }

  // Stoßfänger vorne / hinten
  teil(blech(zuschneiden(SIL, F - bl, F + 1, -1, haubeY), W * 0.98, 0, mat.lack), koerper, 'stossfaenger', 'Stoßfänger vorne', [1.7, 0, 0]);
  teil(blech(zuschneiden(SIL, R - 1, R + bl, -1, heckObenY), W * 0.98, 0, mat.lack), koerper, 'stossfaenger', 'Stoßfänger hinten', [-1.7, 0, 0]);

  // Motorhaube / Fronthaube
  const haubeName = vorneMotor ? 'Motorhaube' : elektro ? 'Fronthaube (Frunk)' : 'Fronthaube (Kofferraum)';
  teil(blech(zuschneiden(SIL, xCowl, F - bl, haubeY, 99), W - 0.06, 0, mat.lack), koerper, 'haube', haubeName, [0.6, vorneMotor ? 2.6 : 1.8, 0]);

  // Kotflügel links/rechts
  for (const [s, seite] of SEITEN) {
    teil(blech(zuschneiden(SIL, tuerStart, F - bl, -1, haubeY), 0.07, zAussen(s), mat.lack), koerper, 'kotfluegel', `Kotflügel vorne ${seite}`, [0.5, 0, s * 1.3], s < 0);
  }

  // Glashaus (Bereich über der Gürtellinie)
  const xGhEnde = klappe ? xK : xHs;
  const GH = zuschneiden(SIL, xGhEnde, xCowl, gurt - 0.005, 99);
  const tuerListe = auto.tueren === 4
    ? (() => { const bX = tuerStart - (tuerStart - tuerEnde) * 0.53; return [[tuerStart, bX, 'vorne'], [bX, tuerEnde, 'hinten']]; })()
    : [[tuerStart, tuerEnde, '']];

  for (const [s, seite] of SEITEN) {
    const fensterLoecher = [];
    const zGlas = s * (W2 - 0.1 + 0.022);
    for (const [x0, x1, wo] of tuerListe) {
      const name = wo ? `${wo} ${seite}` : seite;
      // Tür mit Türgriff
      const tuer = new THREE.Group();
      tuer.add(blech(zuschneiden(SIL, x1, x0, gc + 0.04, gurt), 0.07, zAussen(s), mat.lack));
      const griff = kiste(0.13, 0.025, 0.025, mat.griff, 0.01);
      griff.position.copy(vp(x1 + 0.17, gurt - 0.08, s * (W2 + 0.005)));
      tuer.add(griff);
      teil(tuer, koerper, 'tuer', `Tür ${name}`, [0, 0.15, s * 1.55], s < 0 && wo !== 'hinten');
      // Fensterheber (im Hintergrund)
      const fh = new THREE.Group();
      const hoeheFH = gurt - gc - 0.2, mx = (x0 + x1) / 2;
      fh.add(an(kiste(0.025, hoeheFH, 0.015, mat.metall), mx - 0.14, gc + 0.1 + hoeheFH / 2, 0));
      fh.add(an(kiste(0.025, hoeheFH, 0.015, mat.metall), mx + 0.14, gc + 0.1 + hoeheFH / 2, 0));
      fh.add(an(kiste(0.32, 0.03, 0.02, mat.metall), mx, gc + 0.1 + hoeheFH * 0.7, 0));
      fh.add(an(rolle(0.045, 0.06, mat.kunststoff, 16, 'z'), mx, gc + 0.12 + hoeheFH * 0.3, 0));
      fh.position.z = s * (W2 - 0.15);
      teil(fh, koerper, 'fensterheber', `Fensterheber ${name}`, [0, 0.1, s * 0.9], false);
      // Seitenscheibe
      const fenster = einruecken(zuschneiden(GH, Math.max(x1, xGhEnde) + 0.01, x0 - 0.01, -9, 99), 0.04);
      if (fenster.length > 2 && flaeche(fenster) > 0.03) {
        fensterLoecher.push(fenster);
        const g = blech(fenster, 0.012, zGlas, mat.glas, { fase: 0.003 });
        g.castShadow = false;
        teil(g, koerper, 'seitenscheibe', `Seitenscheibe ${name}`, [0, 0.4, s * 2.1], false);
      }
    }
    // festes Seitenfenster hinten (Kombi, SUV, Schrägheck)
    if (klappe) {
      const f = einruecken(zuschneiden(GH, xGhEnde + 0.06, tuerEnde - 0.02, -9, 99), 0.035);
      if (f.length > 2 && flaeche(f) > 0.02) {
        fensterLoecher.push(f);
        const g = blech(f, 0.012, zGlas, mat.glas, { fase: 0.003 });
        g.castShadow = false;
        teil(g, koerper, 'seitenscheibe', `Seitenfenster hinten ${seite}`, [-0.2, 0.4, s * 1.9], false);
      }
    }
    // Dachrahmen mit Säulen (Fenster als Löcher ausgeschnitten)
    teil(blech(GH, 0.035, s * (W2 - 0.1), stil.schwarzeSaeulen ? mat.schwarzGlanz : mat.lack, { fase: 0.008, loecher: fensterLoecher }),
      koerper, 'saeulen', `Dachrahmen & Säulen ${seite}`, [0, 0.6, s * 0.7], s < 0);
    // Seitenteil hinten
    teil(blech(zuschneiden(SIL, R + bl, tuerEnde, -1, klappe ? gurt : deckY), 0.07, zAussen(s), mat.lack),
      koerper, 'seitenteil', `Seitenteil hinten ${seite}`, [-0.5, 0, s * 1.3], s < 0);
  }

  // Dach (folgt genau der Linie) + Scheiben
  teil(profilStreifen(P.wsTop, P.roofEnd, 0.045, W - 0.14, cfg.kontrastDach ? mat.dach : mat.lack), koerper, 'dach', 'Dach', [0, 2.1, 0]);
  {
    const g = profilStreifen(P.cowl, P.wsTop, 0.012, W - 0.2, mat.glas, 0.004); g.castShadow = false;
    teil(g, koerper, 'frontscheibe', 'Frontscheibe', [0.6, 1.6, 0]);
  }
  if (!(stil.motorGlas && !vorneMotor)) {
    const g = profilStreifen(P.roofEnd, P.rgEnd, 0.012, W - 0.26, mat.glas, 0.004); g.castShadow = false;
    teil(g, koerper, 'heckscheibe', 'Heckscheibe', [-0.6, 1.55, 0], false);
  }

  // Heckklappe bzw. Kofferraum-/Motordeckel
  if (klappe) {
    teil(blech(zuschneiden(SIL, R - 1, xK, heckObenY, 99), W - 0.1, 0, mat.lack), koerper, 'heck', 'Heckklappe', [-1.2, 1.3, 0]);
  } else if (stil.motorGlas && !vorneMotor) {
    // Gläserne Motorabdeckung (z. B. Audi R8): man sieht den Motor
    const g = new THREE.Group();
    g.add(profilStreifen(P.roofEnd, P.rgEnd, 0.012, W - 0.34, mat.glasKlar, 0.004));
    g.add(blech(zuschneiden(SIL, R + bl * 0.4, xHs, deckY, 99), W - 0.1, 0, mat.lack));
    teil(g, koerper, 'heck', 'Motorabdeckung mit Glasfenster', [-0.7, 2.6, 0]);
  } else {
    const n = vorneMotor || elektro ? 'Kofferraumdeckel' : 'Motordeckel hinten';
    teil(blech(zuschneiden(SIL, R + bl * 0.4, xHs, deckY, 99), W - 0.1, 0, mat.lack), koerper, 'heck', n, [-0.7, vorneMotor || elektro ? 1.8 : 2.6, 0]);
  }

  // ===================== FRONT: GRILL & LUFTEINLÄSSE =====================
  {
    const g = new THREE.Group();
    const unten = gc + 0.1, oben = haubeY - 0.03, gh = oben - unten, my = (unten + oben) / 2;
    const xf = y => vorderkante(y) + 0.008;
    const rahmen = (umriss, innen, dicke = 0.03) => {
      g.add(frontForm(umriss, dicke, mat.chrom, [innen]));
      g.add(frontForm(innen, dicke * 0.5, mat.grill));
    };
    switch (stil.grill) {
      case 'niere': {   // BMW: zwei nebeneinanderliegende "Nieren"
        for (const s of [-1, 1]) {
          const aussen = abgerundetesRechteck(0.2, Math.min(0.17, gh), 0.045).map(([a, b]) => [a + s * 0.12, b]);
          const innen = abgerundetesRechteck(0.17, Math.min(0.17, gh) - 0.03, 0.035).map(([a, b]) => [a + s * 0.12, b]);
          rahmen(aussen, innen);
          for (let i = -3; i <= 3; i++) g.add(an(kiste(0.02, Math.min(0.17, gh) - 0.04, 0.006, mat.chrom), 0, 0, s * 0.12 + i * 0.022));
        }
        g.position.set(xf(oben - 0.06), oben - 0.07, 0);
        break;
      }
      case 'singleframe': {   // Audi: großer sechseckiger Grill
        const h = Math.min(0.34, gh + 0.12), bo = 0.5, bu = 0.6;
        const aussen = [[bo / 2, h / 2], [-bo / 2, h / 2], [-bu / 2 - 0.02, 0], [-bu / 2 + 0.04, -h / 2], [bu / 2 - 0.04, -h / 2], [bu / 2 + 0.02, 0]];
        const innen = einruecken(aussen, 0.02);
        rahmen(aussen, innen);
        for (let i = -3; i <= 3; i++) g.add(an(kiste(0.02, 0.006, bu * 0.85, mat.chrom), 0, i * h / 8, 0));
        g.position.set(xf(my), my - 0.03, 0);
        break;
      }
      case 'lamellen': {   // breiter Grill mit zwei Querlamellen
        const aussen = abgerundetesRechteck(W * 0.42, Math.min(0.2, gh), 0.03);
        rahmen(aussen, einruecken(aussen, 0.015));
        for (const y of [-0.035, 0.035]) g.add(an(kiste(0.03, 0.018, W * 0.38, mat.chrom, 0.006), 0, y, 0));
        g.position.set(xf(my), my, 0);
        break;
      }
      case 'hufeisen': {   // Bugatti: Hufeisen-Form
        const b = 0.3, h = Math.min(0.3, gh + 0.1);
        const aussen = [[b / 2, -h / 2], ...bogenUmriss(0, 0, b / 2, h / 2, 0, Math.PI, 24).map(([a, c]) => [a, c + 0.0]), [-b / 2, -h / 2]];
        const innen = einruecken(aussen, 0.022);
        rahmen(aussen, innen, 0.04);
        for (let i = -4; i <= 4; i++) g.add(an(kiste(0.015, h * 0.8, 0.005, mat.chrom), -0.005, -0.02, i * 0.028));
        g.position.set(xf(my), my - 0.02, 0);
        // große seitliche Lufteinlässe
        for (const s of [-1, 1]) g.add(an(kiste(0.04, 0.12, 0.38, mat.grill, 0.02), -0.04, -0.08, s * (W2 - 0.38)));
        break;
      }
      case 'einlaesse': {   // z. B. Porsche 911: drei Lufteinlässe unten
        g.add(an(kiste(0.04, 0.08, 0.45, mat.grill, 0.02), 0, 0, 0));
        for (const s of [-1, 1]) g.add(an(kiste(0.04, 0.1, 0.3, mat.grill, 0.02), -0.02, 0.01, s * (W2 - 0.34)));
        g.position.set(xf(gc + 0.18), gc + 0.18, 0);
        break;
      }
      case 'keiner': {   // Elektroauto: nur ein schmaler Schlitz unten
        g.add(an(kiste(0.03, 0.05, W * 0.4, mat.grill, 0.02), 0, 0, 0));
        g.position.set(xf(gc + 0.16), gc + 0.16, 0);
        break;
      }
      default: {   // 'quer': klassischer Quergrill
        const aussen = abgerundetesRechteck(W * 0.44, Math.min(0.15, gh), 0.025);
        rahmen(aussen, einruecken(aussen, 0.012));
        for (let i = -2; i <= 2; i++) g.add(an(kiste(0.02, 0.008, W * 0.4, mat.chrom), 0, i * 0.024, 0));
        g.position.set(xf(oben - 0.07), oben - 0.08, 0);
        g.add(an(kiste(0.04, 0.07, W * 0.5, mat.grill, 0.02), -0.02, -(oben - 0.08) + gc + 0.17, 0));   // unterer Einlass
      }
    }
    teil(g, koerper, 'grill', stil.grill === 'keiner' ? 'Lufteinlass vorne' : 'Kühlergrill', [2.3, 0, 0], false);
  }

  // Außenspiegel
  for (const [s, seite] of SEITEN) {
    const g = new THREE.Group();
    g.add(an(kiste(0.12, 0.1, 0.19, mat.lack, 0.04), 0, 0, 0));
    g.add(an(kiste(0.005, 0.08, 0.16, mat.chrom), -0.062, 0, 0));
    g.add(an(kiste(0.06, 0.03, 0.09, mat.kunststoff, 0.01), 0.01, -0.03, -s * 0.11));
    g.position.copy(vp(xCowl - 0.12, gurt + 0.08, s * (W2 + 0.04)));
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
    g.position.set(xCowl - 0.06, hoehe(P.cowl) + 0.02, 0);
    teil(g, koerper, 'wischer', 'Scheibenwischer', [0.9, 1.2, 0], false);
  }

  // ===================== LICHT =====================
  for (const [s, seite] of SEITEN) {
    const g = new THREE.Group();
    if (stil.licht === 'rund') {
      // Porsche-Stil: ovale Scheinwerfer oben auf den Kotflügeln
      const ring = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 32, 1, true), mat.chrom);
      ring.material = mat.chrom; ring.scale.set(1, 1, 0.78); g.add(ring);
      const glas = mesh(new THREE.SphereGeometry(0.098, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat.lichtGlas); glas.scale.set(1, 0.35, 0.78); glas.position.y = 0.03; g.add(glas);
      const birne = mesh(new THREE.SphereGeometry(0.035, 16, 12), mat.lichtV); birne.position.set(0.02, 0.02, 0); g.add(birne);
      const drl = mesh(new THREE.TorusGeometry(0.075, 0.006, 6, 32), mat.lichtV); drl.rotation.x = Math.PI / 2; drl.scale.set(1, 0.78, 1); drl.position.y = 0.03; g.add(drl);
      const x = F - 0.3;
      g.position.copy(vp(x, hoehe(uVon(x)) - 0.03, s * (W2 - 0.3)));
      g.rotation.z = -0.95;
    } else if (stil.licht === 'schmal') {
      // flache LED-Scheinwerfer (Supersportwagen)
      g.add(an(kiste(0.2, 0.06, 0.42, mat.kunststoff, 0.025), 0, 0, 0));
      g.add(an(kiste(0.02, 0.055, 0.4, mat.lichtGlas, 0.01), 0.1, 0, 0));
      for (let i = 0; i < 4; i++) g.add(an(mesh(new THREE.SphereGeometry(0.018, 12, 8), mat.lichtV), 0.09, 0.005, s * (-0.1 + i * 0.07)));
      g.add(an(kiste(0.012, 0.01, 0.38, mat.lichtV), 0.105, -0.022, 0));
      const y = haubeY - 0.02;
      g.position.copy(vp(vorderkante(y) - 0.06, y, s * (W2 - 0.3)));
      g.rotation.z = -0.35;
    } else {
      g.add(an(kiste(0.14, 0.1, 0.34, mat.kunststoff, 0.025), 0, 0, 0));
      g.add(an(kiste(0.02, 0.1, 0.34, mat.lichtGlas, 0.012), 0.07, 0, 0));
      const birne = mesh(new THREE.SphereGeometry(0.035, 16, 12), mat.lichtV); birne.position.set(0.05, 0, s * 0.06); g.add(birne);
      const birne2 = mesh(new THREE.SphereGeometry(0.03, 16, 12), mat.lichtV); birne2.position.set(0.05, 0, -s * 0.07); g.add(birne2);
      g.add(an(kiste(0.012, 0.012, 0.3, mat.lichtV), 0.075, -0.038, 0));
      const y = Math.min(haubeY - 0.06, gc + 0.46);
      g.position.copy(vp(vorderkante(y) - 0.03, y, s * (W2 - 0.24)));
    }
    teil(g, koerper, 'scheinwerfer', `Scheinwerfer ${seite}`, [2.0, 0.25, s * 0.5], s < 0);
  }
  // Rückleuchten
  const rueckY = Math.min(heckObenY + 0.09, gurt - 0.05);
  for (const [s, seite] of SEITEN) {
    const g = new THREE.Group();
    const schmal = stil.ruecklicht === 'schmal' || stil.ruecklicht === 'leiste';
    g.add(an(kiste(0.1, schmal ? 0.05 : 0.09, 0.38, mat.kunststoff, 0.02), 0, 0, 0));
    g.add(an(kiste(0.02, schmal ? 0.045 : 0.085, 0.37, mat.lichtH, 0.01), -0.05, 0, 0));
    g.position.copy(vp(hinterkante(rueckY) + 0.035, rueckY, s * (W2 - 0.25)));
    teil(g, koerper, 'rueckleuchte', `Rückleuchte ${seite}`, [-2.0, 0.2, s * 0.5], s < 0);
  }
  if (stil.ruecklicht === 'leiste') {
    const leiste = kiste(0.02, 0.018, W - 0.5, mat.lichtH, 0.006);
    leiste.position.set(hinterkante(rueckY + 0.03) + 0.0, rueckY + 0.03, 0);
    teil(leiste, koerper, 'rueckleuchte', 'Leuchtband hinten', [-2.1, 0.35, 0], false);
  }

  // ===================== MODELL-MERKMALE =====================
  // Sideblade (Audi R8): farbiges Seitenteil hinter der Tür
  if (stil.sideblade) {
    for (const [s, seite] of SEITEN) {
      const x0 = tuerEnde + 0.02, x1 = tuerEnde - 0.34;
      const umriss = [[x0, gc + 0.12], [x0 + 0.02, gurt - 0.02], [x1 + 0.08, gurt + 0.02], [x1, gc + 0.14]];
      teil(blech(umriss, 0.03, s * (W2 + 0.012), mat.akzent, { fase: 0.008 }), koerper, 'sideblade', `Sideblade ${seite}`, [-0.2, 0.3, s * 1.8], false);
    }
  }
  // C-Linie (Bugatti Chiron): geschwungene Leiste an der Seite
  if (stil.cLinie) {
    for (const [s, seite] of SEITEN) {
      const xa = tuerEnde + 0.1;
      const punkte = [[xCowl - 0.15, gurt + 0.14], [xa + 0.2, gurt + 0.04], [xa - 0.06, (gurt + gc) / 2 + 0.05], [xa + 0.1, gc + 0.14], [xCowl - 0.35, gc + 0.12]]
        .map(([x, y]) => vp(x, y, s * (W2 + 0.01)));
      const g = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkte), 60, 0.022, 8), mat.akzent);
      teil(g, koerper, 'clinie', `C-Linie ${seite}`, [0, 0.3, s * 2.0], false);
    }
  }
  // Lufthutzen auf dem Dach (Bugatti)
  if (stil.lufthutzen) {
    const g = new THREE.Group();
    for (const s of [-1, 1]) {
      g.add(an(kiste(0.42, 0.11, 0.2, mat.lack, 0.05), 0, 0, s * 0.24));
      g.add(an(kiste(0.02, 0.07, 0.15, mat.grill, 0.01), 0.2, 0.005, s * 0.24));
    }
    const x = xDachEnde - 0.12;
    g.position.set(x, hoehe(uVon(x)) + 0.03, 0);
    teil(g, koerper, 'lufthutze', 'Lufthutzen', [-0.3, 2.4, 0], false);
  }

  // ===================== INNENRAUM =====================
  const sitzX = xCowl - (auto.form === 'super' ? 0.8 : 0.95);
  const sitzY = bodenY + 0.1;
  // Sitz: Form (komfort | sport | schale) aus den Einstellungen,
  // Sitzmitte kann eine zweite Farbe haben (mat.innen2)
  function sitz(breite, mass, form = cfg.sitzForm) {
    const g = new THREE.Group();
    const bank = breite >= 0.6;
    if (bank) form = 'komfort';
    const wange = form === 'komfort' ? 0.05 : form === 'sport' ? 0.09 : 0.12;   // Seitenwangen
    // Sitzfläche
    g.add(an(kiste(0.4, 0.1, breite * 0.8, mat.kunststoff), 0, -0.04, 0));
    g.add(an(kiste(0.5, 0.12, breite, mat.innen, 0.04), 0, 0.06, 0));
    g.add(an(kiste(0.42, 0.012, breite - 2 * wange - 0.04, mat.innen2, 0.005), 0.02, 0.122, 0));
    for (const s of [-1, 1]) {
      g.add(an(kiste(0.505, 0.004, 0.006, mat.naht), 0, 0.13, s * (breite / 2 - wange - 0.015)));
      if (!bank && form !== 'komfort') g.add(an(kiste(0.46, 0.1, wange, mat.innen, 0.035), 0.01, 0.13, s * (breite / 2 - wange / 2)));
    }
    // Lehne
    const lehne = new THREE.Group();
    const lh = form === 'schale' ? 0.82 : 0.6;
    if (form === 'schale') lehne.add(an(kiste(0.06, lh + 0.02, breite + 0.04, mat.schale, 0.025), -0.07, lh / 2, 0));   // Sitzschale hinten
    lehne.add(an(kiste(0.12, lh, breite, mat.innen, 0.04), 0, lh / 2, 0));
    lehne.add(an(kiste(0.012, lh * 0.7, breite - 2 * wange - 0.04, mat.innen2, 0.005), 0.062, lh * 0.42, 0));
    for (const s of [-1, 1]) {
      lehne.add(an(kiste(0.006, lh * 0.75, 0.006, mat.naht), 0.07, lh * 0.42, s * (breite / 2 - wange - 0.015)));
      if (!bank) lehne.add(an(kiste(0.12 + wange, lh * 0.8, wange, mat.innen, 0.03), 0.03, lh * 0.45, s * (breite / 2 - wange / 2 + 0.01)));
    }
    if (bank) {
      for (const z of [-breite * 0.33, 0, breite * 0.33]) lehne.add(an(kiste(0.1, 0.15, 0.25, mat.innen, 0.04), 0, 0.68, z));
    } else if (form === 'schale') {
      for (const s of [-1, 1]) lehne.add(an(kiste(0.13, 0.06, 0.07, mat.kunststoff, 0.025), 0.01, lh - 0.17, s * 0.1));   // Gurtschlitze
    } else {
      lehne.add(an(kiste(0.1, 0.17, 0.27, mat.innen, 0.04), 0, lh + 0.1, 0));   // Kopfstütze
    }
    lehne.position.set(-0.24, 0.06, 0);
    lehne.rotation.z = form === 'schale' ? 0.18 : 0.22;
    g.add(lehne);
    g.scale.setScalar(mass);
    return g;
  }
  for (const [s] of SEITEN) {
    const g = sitz(0.5, 1);
    g.position.set(sitzX, sitzY, s * W * 0.22);
    teil(g, koerper, 'sitz', s < 0 ? 'Fahrersitz' : 'Beifahrersitz', [0, 1.1, s * 0.55], s < 0);
  }
  if (auto.sitze === 5) {
    const g = sitz(W * 0.66, 1);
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
    // Kranz-Form: rund, Sport (unten abgeflacht) oder Rennsport (eckig)
    const kranz = [];
    if (cfg.lenkradForm === 'rennsport') {
      for (const [x, y] of abgerundetesRechteck(0.34, 0.25, 0.07, 6)) kranz.push(new THREE.Vector3(x, y, 0));
    } else {
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        let y = Math.sin(a) * 0.175;
        if (cfg.lenkradForm === 'sport') y = Math.max(y, -0.13);
        kranz.push(new THREE.Vector3(Math.cos(a) * 0.175, y, 0));
      }
    }
    const ring = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(kranz, true), 96, 0.021, 10, true), mat.lenkrad);
    ring.rotation.y = Math.PI / 2; g.add(ring);
    if (cfg.lenkradForm !== 'rund') g.add(an(kiste(0.03, 0.03, 0.045, mat.naht, 0.01), 0, cfg.lenkradForm === 'rennsport' ? 0.125 : 0.175, 0));   // 12-Uhr-Markierung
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
    g.add(an(kiste(0.38, 0.24, W - 0.3, mat.innenDunkel, 0.05), 0, 0, 0));
    g.add(an(kiste(0.02, 0.04, W - 0.4, mat.dekor), -0.19, -0.03, 0));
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
    g.add(an(mesh(new THREE.SphereGeometry(0.03, 12, 10), mat.innen), 0.15, 0.21, 0));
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

    motorTeil(kiste(ll, hb, wb, mat.motor, 0.03), 0, 0, 0, 'motorblock',
      `Motorblock (${m.zyl} Zylinder${m.art === 'boxer' ? ', Boxer' : m.art === 'v' ? ', V-Motor' : m.art === 'w' ? ', W-Motor' : ''})`, [0, 1.0, 0]);

    const kopf = new THREE.Group(), deckel = new THREE.Group();
    const spulen = (g, x0, y, z) => {
      for (let i = 0; i < proReihe; i++) g.add(an(rolle(0.017, 0.05, mat.spule, 10), x0 + (i + 0.5) * ((ll - 0.12) / proReihe), y, z));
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
    const seitlich = (a, b, c) => { const r = richt(a, b, c); r[1] = b; return r; };
    motorTeil(rolle(0.045, 0.11, mat.oelfilter, 20, 'z'), ll * 0.15, -hb * 0.15, wb / 2 + 0.055, 'oelfilter', 'Ölfilter', seitlich(0, 0.8, 0.6));
    motorTeil(rolle(0.06, 0.12, mat.metall, 20, 'x'), ll / 2 - 0.06, hb * 0.25, -wb / 2 - 0.07, 'lichtmaschine', 'Lichtmaschine', seitlich(0, 0.9, -0.6));
    motorTeil(kiste(0.3, 0.12, 0.24, mat.kunststoff, 0.03), -ll * 0.1, hb / 2 - 0.04, -(wb / 2 + 0.17), 'luftfilter', 'Luftfilterkasten', seitlich(0, 1.6, -0.5));
    const gx = auto.lage === 'hinten' ? ll / 2 + 0.26 : quer ? ll / 2 + 0.2 : -ll / 2 - 0.26;
    const gName = auto.energie === 'hybrid' ? 'Hybridgetriebe mit 2 E-Maschinen' : 'Getriebe';
    const gWeg = richt(Math.sign(gx) * 0.8, 0, 0); gWeg[1] = 0.25;
    motorTeil(kiste(0.46, hb * 0.85, Math.max(0.3, wb * 0.6), mat.motor, 0.05), gx, -0.03, 0, 'getriebe', gName, gWeg);
    motorTeil(kiste(ll * 0.7, 0.05, 0.06, mat.auspuff, 0.02), 0, -hb * 0.15, -(wb / 2 + 0.05), 'kruemmer', 'Abgaskrümmer', seitlich(0, 0.4, -0.9), false);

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

    const tank = kiste(0.42, 0.2, W * 0.5, mat.kunststoff, 0.05);
    tank.position.set(vorneMotor ? xHA + 0.45 : xVA - 0.05, gc + 0.14, 0);
    teil(tank, koerper, 'tank', 'Kraftstofftank', [0, -0.8, 0], false);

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
    if (auto.energie === 'hybrid') {
      const hv = kiste(0.25, 0.3, W * 0.7, mat.hv, 0.03); hv.position.set(sitzX - 1.25, bodenY + 0.17, 0);
      teil(hv, koerper, 'hvbatterie', 'Hochvoltbatterie (Hybrid)', [-0.6, 1.2, 0]);
    }
  } else {
    const hv = kiste(xVA - xHA - 0.95, 0.11, W - 0.36, mat.hv, 0.02);
    hv.position.set((xVA + xHA) / 2, gc + 0.065, 0);
    teil(hv, koerper, 'hvbatterie', 'Hochvoltbatterie (Akku)', [0, -0.9, 0]);
    const em = rolle(0.14, 0.38, mat.motor, 28, 'z'); em.position.set(xHA, rad, 0.05);
    teil(em, fahrwerk, 'emotor', 'Elektromotor mit Getriebe', [0, 1.0, 0]);
    const le = kiste(0.3, 0.1, 0.36, mat.motorDeckel, 0.02); le.position.set(xHA + 0.05, rad + 0.2, 0);
    teil(le, fahrwerk, 'leistungselektronik', 'Leistungselektronik (Wechselrichter)', [0, 1.5, 0], false);
  }

  // Kühler + Lüfter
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
  if (vorneMotor) bat.position.set(xVA + 0.02, gc + 0.38, -(W2 - 0.3));
  else bat.position.set(xVA + 0.12, gc + 0.16, 0.25);
  teil(bat, koerper, 'batterie', 'Starterbatterie 12 V', [0.3, 1.2, -0.4]);

  // ===================== FAHRWERK & RÄDER =====================
  const tw = auto.form === 'super' ? 0.3 : Math.min(0.28, Math.max(0.2, 0.2 + (W - 1.7) * 0.35));
  const zW = W2 - tw / 2 - 0.02;
  const rr = Math.min(cfg.zoll * 0.0254 / 2, rad - 0.06);    // Felgenradius aus Zoll
  const angetriebenVorne = auto.angetrieben !== 'hinten';
  const angetriebenHinten = auto.angetrieben !== 'vorne';

  function felge(s) {
    const g = new THREE.Group();
    const bett = mesh(new THREE.CylinderGeometry(rr, rr, tw * 0.88, 48, 1, true), mat.felge); bett.rotation.x = Math.PI / 2; g.add(bett);
    const innenBett = mesh(new THREE.CylinderGeometry(rr - 0.02, rr - 0.02, tw * 0.7, 32, 1, true), mat.felgeInnen); innenBett.rotation.x = Math.PI / 2; g.add(innenBett);
    const horn = mesh(new THREE.TorusGeometry(rr, 0.013, 8, 56), mat.felge); horn.position.z = s * tw * 0.44; g.add(horn);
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
        if (design === 'fuenf') {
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
      const haupt = achse === 'vorne' && s < 0;
      const zMitte = s * zW;
      const rf = mesh(reifenGeo(rad, rr + 0.005, tw), mat.gummi);
      rf.position.set(xa, rad, zMitte);
      teil(rf, fahrwerk, 'reifen', `Reifen ${name}`, [0, 0, s * 2.7], haupt);
      const fg = felge(s); fg.position.set(xa, rad, zMitte);
      teil(fg, fahrwerk, 'felge', `Felge ${name} (${cfg.zoll} Zoll)`, [0, 0, s * 2.15], false);
      const rs = new THREE.Group();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        rs.add(an(rolle(0.011, 0.03, mat.chrom, 6, 'z'), Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0));
      }
      rs.position.set(xa, rad, zMitte + s * (tw * 0.38 + 0.01));
      teil(rs, fahrwerk, 'radschrauben', `Radschrauben ${name}`, [0, 0, s * 3.1], haupt);
      const rd = rr - 0.035;
      const bs = new THREE.Group();
      bs.add(rolle(rd, 0.028, mat.bremse, 40, 'z'));
      bs.add(an(rolle(0.085, 0.06, mat.motorDunkel, 24, 'z'), 0, 0, s * 0.02));
      bs.position.set(xa, rad, zMitte - s * tw * 0.12);
      teil(bs, fahrwerk, 'bremsscheibe', `Bremsscheibe ${name}`, [0, 0, s * 1.3], haupt);
      const th = 2.2;
      const sa = kiste(0.065, Math.min(0.16, rd * 0.7), 0.085, mat.sattel, 0.015);
      sa.position.set(xa + Math.cos(th) * (rd - 0.025), rad + Math.sin(th) * (rd - 0.025), zMitte - s * tw * 0.12);
      sa.rotation.z = th;
      teil(sa, fahrwerk, 'bremssattel', `Bremssattel ${name}`, [0, 0.35, s * 1.65], haupt);
      const fb = new THREE.Group();
      fb.add(mesh(new THREE.TubeGeometry(new Spirale(0.055, 0.3, 6), 120, 0.009, 6), mat.feder));
      fb.add(rolle(0.024, 0.46, mat.metall, 12));
      fb.add(an(rolle(0.07, 0.015, mat.metall, 20), 0, 0.17, 0));
      // Federbein-Oberkante muss unter der Haube bzw. dem Deckel bleiben
      fb.position.set(xa, Math.min(rad + 0.27, (achse === 'vorne' ? haubeY : deckY) - 0.27), s * (zW - tw / 2 - 0.08));
      teil(fb, fahrwerk, 'federbein', `Federbein ${name}`, [0, 0.55, s * 0.85], haupt);
      const ql = kiste(0.08, 0.035, 0.36, mat.metall, 0.01);
      ql.position.set(xa, rad - 0.11, s * (zW - tw / 2 - 0.2));
      teil(ql, fahrwerk, 'querlenker', `Querlenker ${name}`, [0, -0.45, s * 0.5], haupt);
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
  {
    const g = new THREE.Group();
    g.add(rolle(0.032, W * 0.5, mat.metall, 14, 'z'));
    for (const s of [-1, 1]) g.add(an(rolle(0.012, zW - W * 0.25 - tw / 2, mat.metall, 8, 'z'), 0, 0, s * (W * 0.25 + (zW - W * 0.25 - tw / 2) / 2)));
    g.position.set(xVA - 0.13, rad + 0.03, 0);
    teil(g, fahrwerk, 'lenkgetriebe', 'Lenkgetriebe mit Spurstangen', [0.35, -0.6, 0]);
  }

  // ===================== BODYKIT & SPOILER =====================
  if (cfg.splitter) {
    const sp = kiste(0.2, 0.022, W * 0.88, mat.kit, 0.008); sp.position.set(F - 0.04, gc - 0.005, 0);
    teil(sp, koerper, 'splitter', 'Frontsplitter', [1.9, -0.35, 0], false);
  }
  if (cfg.schweller) {
    for (const [s, seite] of SEITEN) {
      const sw = kiste(tuerStart - tuerEnde + 0.1, 0.07, 0.06, mat.kit, 0.015);
      sw.position.copy(vp((tuerStart + tuerEnde) / 2, gc + 0.035, s * (W2 + 0.01)));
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
      const y = hoehe(P.roofEnd);
      if (cfg.spoiler === 'lippe') g.add(an(kiste(0.24, 0.03, W * 0.72, mat.kit, 0.012), 0, 0, 0));
      else {
        g.add(an(kiste(0.3, 0.035, W * 0.78, mat.kit, 0.014), -0.05, 0.08, 0));
        for (const s of [-1, 1]) g.add(an(kiste(0.12, 0.09, 0.03, mat.kit), 0, 0.03, s * (W * 0.3)));
      }
      g.position.set(xDachEnde - 0.06, y + 0.005, 0);
    } else {
      const xS = R + bl * 0.4 + 0.12;
      const y = hoehe(uVon(xS));
      if (cfg.spoiler === 'lippe') {
        const l = kiste(0.12, 0.035, W * 0.8, mat.kit, 0.012); l.rotation.z = -0.25; g.add(l);
      } else {
        const fl = kiste(0.3, 0.032, W - 0.12, mat.kit, 0.014); fl.position.y = 0.24; fl.rotation.z = -0.12; g.add(fl);
        for (const s of [-1, 1]) {
          g.add(an(kiste(0.08, 0.22, 0.025, mat.kit), 0.02, 0.11, s * (W2 - 0.38)));
          g.add(an(kiste(0.34, 0.12, 0.012, mat.kit), 0, 0.24, s * (W2 - 0.065)));
        }
      }
      g.position.set(xS, y + 0.01, 0);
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
