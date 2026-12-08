// =====================================================================
//  Micks AutoMix – Hauptprogramm
// ---------------------------------------------------------------------
//  1. 3D-Bühne einrichten (Kamera, Licht, Boden)
//  2. Materialien (Lack, Leder, Chrom …) anlegen
//  3. Auto bauen und Einzelteile verwalten
//  4. Kassette: zerlegen / zusammenbauen
//  5. Konfigurator-Menü und Teile-Infos mit Bild
// =====================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AUTOS } from './autos.js';
import { LEXIKON, KATEGORIEN } from './lexikon.js';
import { baueAuto } from './bauplan.js';
import { erstelleKassette } from './kassette.js';
import * as TX from './texturen.js';

const $ = sel => document.querySelector(sel);

// ---------------------------------------------------------------------
//  Einstellungen – werden im Browser gespeichert (localStorage)
// ---------------------------------------------------------------------
const ZOOM = 0.95;   // so weit fährt die Kamera beim Zerlegen zurück
const STANDARD = {
  autoId: 'golf5', lack: '#1d4ed8', finish: 'metallic', kontrastDach: false, dachFarbe: '#0d0d0f',
  felgeDesign: 'fuenf', zoll: 18, felgeFarbe: 'silber', sattel: '#c1121f',
  innenMaterial: 'leder', innenFarbe: '#1c1c1e', innenFarbe2: '#1c1c1e', naht: '#c1121f', dekor: 'carbon',
  sitzForm: 'sport', lenkradForm: 'sport', lenkradMaterial: 'wie', akzent: 'silber',
  licht: 'led', ruecklicht: 'rot', lichtAn: true, toenung: 'leicht',
  spoiler: 'keiner', splitter: false, schweller: false, diffusor: false, kitFarbe: 'carbon', tiefer: 0,
};
let cfg = { ...STANDARD };
try { Object.assign(cfg, JSON.parse(localStorage.getItem('micks-automix') || '{}')); } catch { /* egal */ }
if (!AUTOS.find(a => a.id === cfg.autoId)) cfg.autoId = STANDARD.autoId;
const speichern = () => localStorage.setItem('micks-automix', JSON.stringify(cfg));

// Diese Einstellungen verändern die Form -> Auto muss neu gebaut werden
const NEU_BAUEN = ['autoId', 'sitzForm', 'lenkradForm', 'felgeDesign', 'zoll', 'spoiler', 'splitter', 'schweller', 'diffusor', 'kontrastDach'];

// ---------------------------------------------------------------------
//  1. Bühne
// ---------------------------------------------------------------------
const buehne = $('#buehne');
// Auf Handys weniger Rechenarbeit, damit der Speicher reicht
const HANDY = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 700;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, HANDY ? 1.5 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
buehne.appendChild(renderer.domElement);

// Ebenen für Beschriftungen: Linien (SVG) und Schrift (HTML)
const linienSchicht = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
linienSchicht.classList.add('linien');
buehne.appendChild(linienSchicht);
const labelSchicht = document.createElement('div');
labelSchicht.className = 'beschriftungen';
buehne.appendChild(labelSchicht);

// Carbon-Hintergrund: ein Lichtschein folgt der Maus
buehne.addEventListener('pointermove', ev => {
  const r = buehne.getBoundingClientRect();
  buehne.style.setProperty('--mx', ((ev.clientX - r.left) / r.width * 100).toFixed(1) + '%');
  buehne.style.setProperty('--my', ((ev.clientY - r.top) / r.height * 100).toFixed(1) + '%');
});

const szene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);

// Fotostudio für die Spiegelungen im Lack: dunkler Raum mit langen
// Lichtleisten an der Decke und großen Lichtwänden (Softboxen) an den Seiten.
// Genau diese hellen Streifen im Lack lassen ein Auto "echt" wirken.
function studioUmgebung() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.MeshBasicMaterial({ color: 0x2a2e35, side: THREE.BackSide })));
  const bodenScheibe = new THREE.Mesh(new THREE.CircleGeometry(40, 32), new THREE.MeshBasicMaterial({ color: 0x0b0c0f }));
  bodenScheibe.rotation.x = -Math.PI / 2; bodenScheibe.position.y = -0.5;
  s.add(bodenScheibe);
  const feld = (b, h, x, y, z, hell) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(hell), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 1, 0); s.add(m);
  };
  for (const z of [-3.2, 0, 3.2]) feld(16, 1.4, 0, 12, z, 9);   // Lichtleisten an der Decke
  feld(16, 5, 0, 4.5, 14, 4);    // Lichtwand rechts
  feld(16, 5, 0, 4.5, -14, 4);   // Lichtwand links
  feld(5, 5, 18, 5, 0, 1.8);       // vorne
  feld(5, 5, -18, 5, 0, 1.3);      // hinten
  feld(30, 0.8, 0, 1.0, 18, 3);  // flache Leisten: Lichtkante an der Seite
  feld(30, 0.8, 0, 1.0, -18, 3);
  const t = pmrem.fromScene(s, 0.02).texture;
  s.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return t;
}
const umgebung = studioUmgebung();
szene.environment = umgebung;

const kamera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
const steuerung = new OrbitControls(kamera, renderer.domElement);
steuerung.enableDamping = true;
steuerung.minDistance = 2;
steuerung.maxDistance = 30;
steuerung.maxPolarAngle = Math.PI * 0.495;

const sonne = new THREE.DirectionalLight(0xffffff, 1.6);
sonne.position.set(4, 9, 5);
sonne.castShadow = true;
sonne.shadow.mapSize.setScalar(HANDY ? 1024 : 2048);
Object.assign(sonne.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
sonne.shadow.bias = -0.0005;
szene.add(sonne, new THREE.HemisphereLight(0xdde6ff, 0x20242c, 0.5));

// Boden: rund, mit weichem Schatten und dezentem Raster
const boden = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.ShadowMaterial({ opacity: 0.35 }));
boden.rotation.x = -Math.PI / 2; boden.receiveShadow = true;
szene.add(boden);
const raster = new THREE.PolarGridHelper(9, 16, 6, 64, 0x3a4150, 0x262b35);
raster.position.y = 0.001;
raster.material.transparent = true; raster.material.opacity = 0.45;   // dezenter
szene.add(raster);

// Weicher Kontaktschatten direkt unter dem Auto: dort, wo kaum Licht
// hinkommt, wird es dunkel – das "stellt" das Auto auf den Boden.
const kontaktTextur = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const v = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  v.addColorStop(0, 'rgba(0,0,0,0.9)'); v.addColorStop(0.55, 'rgba(0,0,0,0.6)'); v.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = v; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();
const kontaktSchatten = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
  new THREE.MeshBasicMaterial({ map: kontaktTextur, transparent: true, depthWrite: false }));
kontaktSchatten.rotation.x = -Math.PI / 2; kontaktSchatten.position.y = 0.004; kontaktSchatten.renderOrder = 1;
szene.add(kontaktSchatten);

// ---------------------------------------------------------------------
//  2. Materialien
// ---------------------------------------------------------------------
const tex = { leder: TX.leder(), stoff: TX.stoff(), alcantara: TX.alcantara(), carbon: TX.carbon(), holz: TX.holz(), alu: TX.alu() };
const std = o => new THREE.MeshStandardMaterial(o);
const phy = o => new THREE.MeshPhysicalMaterial(o);
const mat = {
  lack: phy({ color: cfg.lack }),
  dach: phy({ color: cfg.dachFarbe }),
  rohbau: std({ color: 0x7d838c, metalness: 0.4, roughness: 0.55 }),
  glas: phy({ color: 0x0c1620, metalness: 0.1, roughness: 0.04, transparent: true, opacity: 0.4, side: THREE.DoubleSide }),
  gummi: std({ color: 0x141414, roughness: 0.92, side: THREE.DoubleSide }),
  felge: phy({ color: 0xc9ccd1, metalness: 1, roughness: 0.25, side: THREE.DoubleSide }),
  sattel: phy({ color: cfg.sattel, roughness: 0.35, clearcoat: 0.6 }),
  bremse: std({ color: 0x8d9096, metalness: 0.9, roughness: 0.45 }),
  metall: std({ color: 0x5b6068, metalness: 0.85, roughness: 0.4 }),
  feder: std({ color: 0xd4a017, metalness: 0.5, roughness: 0.35 }),
  chrom: std({ color: 0xffffff, metalness: 1, roughness: 0.06 }),
  kunststoff: std({ color: 0x141518, roughness: 0.55 }),
  grill: std({ color: 0x0b0b0c, roughness: 0.4, metalness: 0.3 }),
  innen: phy({ color: cfg.innenFarbe, roughness: 0.55 }),
  innenDunkel: std({ color: 0x1d1e21, roughness: 0.75 }),
  naht: std({ color: cfg.naht, roughness: 0.6 }),
  dekor: phy({ color: 0xffffff }),
  bildschirm: std({ color: 0x0a0f18, emissive: 0x1d4ed8, emissiveIntensity: 0.35, roughness: 0.2 }),
  motor: std({ color: 0x8a9098, metalness: 0.75, roughness: 0.42 }),
  motorDeckel: std({ color: 0x1b1c1f, metalness: 0.3, roughness: 0.45 }),
  motorDunkel: std({ color: 0x3a3d42, metalness: 0.6, roughness: 0.5 }),
  spule: std({ color: 0xb3121b, roughness: 0.5 }),
  oeldeckel: std({ color: 0xf2c200, roughness: 0.5 }),
  oelfilter: std({ color: 0x1f4fa8, roughness: 0.4, metalness: 0.3 }),
  auspuff: std({ color: 0x8f857a, metalness: 0.8, roughness: 0.45 }),
  kuehler: std({ color: 0x2b2e33, metalness: 0.6, roughness: 0.5 }),
  batterie: std({ color: 0x23262b, roughness: 0.6 }),
  plus: std({ color: 0xc1121f, roughness: 0.5 }),
  hv: std({ color: 0x2f3338, metalness: 0.5, roughness: 0.5, emissive: 0xff6a00, emissiveIntensity: 0.06 }),
  lichtGlas: phy({ color: 0xffffff, transparent: true, opacity: 0.25, roughness: 0.02 }),
  lichtV: std({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2 }),
  lichtH: std({ color: 0x6a0000, emissive: 0xff1a1a, emissiveIntensity: 2 }),
  kit: phy({ color: 0xffffff }),
  // neu: für die runde Karosserie und die Modell-Merkmale
  innen2: phy({ color: cfg.innenFarbe2, roughness: 0.55 }),   // Sitzmitte
  lenkrad: phy({ color: cfg.innenFarbe, roughness: 0.55 }),
  schale: phy({ color: 0xffffff, roughness: 0.3, clearcoat: 1 }), // Rückseite Schalensitz
  akzent: phy({ color: 0xc9ccd1, metalness: 1, roughness: 0.25 }),  // Sideblade / C-Linie
  radhaus: std({ color: 0x0a0a0b, roughness: 0.95, side: THREE.DoubleSide }),
  griff: std({ color: 0xc4c8ce, metalness: 1, roughness: 0.3 }),
  schwarzGlanz: phy({ color: 0x050505, roughness: 0.15, clearcoat: 1 }),
  glasKlar: phy({ color: 0x9fb4c4, metalness: 0.1, roughness: 0.03, transparent: true, opacity: 0.22, side: THREE.DoubleSide }),
  felgeInnen: std({ color: 0x2a2c30, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide }),
};

// Innenraum-Material (Stoff, Leder …) auf ein Material übertragen
function innenStoff(m, art, farbe) {
  m.map = tex[art === 'nappa' ? 'leder' : art];
  m.roughness = { leder: 0.5, nappa: 0.38, stoff: 0.95, alcantara: 1, carbon: 0.3 }[art];
  m.metalness = art === 'carbon' ? 0.2 : 0;
  m.clearcoat = art === 'carbon' ? 1 : 0;
  m.sheen = art === 'alcantara' || art === 'stoff' ? 0.6 : 0;
  m.sheenColor.set(0xffffff);
  m.color.set(art === 'carbon' ? '#ffffff' : farbe);
  m.needsUpdate = true;
}
const AKZENTE = {
  silber: { name: 'Silber', color: '#c9ccd1', metalness: 1, roughness: 0.25 },
  carbon: { name: 'Carbon', color: '#ffffff', metalness: 0.2, roughness: 0.3 },
  schwarz: { name: 'Schwarz glanz', color: '#0a0a0a', metalness: 0.1, roughness: 0.2 },
  rot: { name: 'Rot', color: '#b3121b', metalness: 0.5, roughness: 0.3 },
  lack: { name: 'Wagenfarbe', color: null, metalness: 0.6, roughness: 0.3 },
};

const FINISH = {
  uni: { metalness: 0.0, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 0 },
  metallic: { metalness: 0.65, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04, iridescence: 0 },
  perl: { metalness: 0.45, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 1 },
  matt: { metalness: 0.3, roughness: 0.68, clearcoat: 0, clearcoatRoughness: 0, iridescence: 0 },
  chrom: { metalness: 1, roughness: 0.07, clearcoat: 0, clearcoatRoughness: 0, iridescence: 0 },
};
const FELGEN_FARBEN = {
  silber: { color: '#c9ccd1', metalness: 1, roughness: 0.25, name: 'Silber' },
  schwarz: { color: '#141414', metalness: 0.5, roughness: 0.2, name: 'Schwarz glanz' },
  gunmetal: { color: '#4a4f57', metalness: 1, roughness: 0.35, name: 'Gunmetal' },
  gold: { color: '#c9a227', metalness: 1, roughness: 0.28, name: 'Gold' },
  chrom: { color: '#ffffff', metalness: 1, roughness: 0.04, name: 'Chrom' },
};
const LICHTFARBEN = { halogen: '#ffd59a', xenon: '#dfe9ff', led: '#ffffff', laser: '#b9d4ff' };

function materialienAktualisieren() {
  Object.assign(mat.lack, FINISH[cfg.finish]); mat.lack.color.set(cfg.lack);
  mat.lack.iridescenceThicknessRange = [250, 600];
  Object.assign(mat.dach, FINISH[cfg.finish === 'chrom' ? 'uni' : cfg.finish]); mat.dach.color.set(cfg.dachFarbe);
  const ff = FELGEN_FARBEN[cfg.felgeFarbe];
  mat.felge.color.set(ff.color); mat.felge.metalness = ff.metalness; mat.felge.roughness = ff.roughness;
  mat.sattel.color.set(cfg.sattel);
  // Innenraum-Material
  innenStoff(mat.innen, cfg.innenMaterial, cfg.innenFarbe);
  innenStoff(mat.innen2, cfg.innenMaterial, cfg.innenFarbe2);
  innenStoff(mat.lenkrad, cfg.lenkradMaterial === 'wie' ? cfg.innenMaterial : cfg.lenkradMaterial, cfg.innenFarbe);
  mat.naht.color.set(cfg.naht);
  // Schalensitz-Rückseite in Carbon
  mat.schale.map = tex.carbon; mat.schale.needsUpdate = true;
  // Akzent (Sideblade, C-Linie)
  const ak = AKZENTE[cfg.akzent] || AKZENTE.silber;
  mat.akzent.map = cfg.akzent === 'carbon' ? tex.carbon : null;
  mat.akzent.color.set(ak.color || cfg.lack);
  mat.akzent.metalness = ak.metalness; mat.akzent.roughness = ak.roughness;
  mat.akzent.clearcoat = 1;
  mat.akzent.needsUpdate = true;
  // Dekor
  const d = cfg.dekor;
  mat.dekor.map = d === 'klavierlack' ? null : tex[d];
  mat.dekor.color.set(d === 'klavierlack' ? '#050505' : '#ffffff');
  mat.dekor.metalness = d === 'alu' ? 0.9 : 0.1;
  mat.dekor.roughness = d === 'alu' ? 0.35 : d === 'holz' ? 0.4 : 0.2;
  mat.dekor.clearcoat = d === 'alu' ? 0 : 1;
  mat.dekor.needsUpdate = true;
  // Bodykit
  if (cfg.kitFarbe === 'carbon') { mat.kit.map = tex.carbon; mat.kit.color.set('#ffffff'); Object.assign(mat.kit, { metalness: 0.2, roughness: 0.3, clearcoat: 1 }); }
  else if (cfg.kitFarbe === 'schwarz') { mat.kit.map = null; mat.kit.color.set('#0a0a0a'); Object.assign(mat.kit, { metalness: 0.1, roughness: 0.25, clearcoat: 1 }); }
  else { mat.kit.map = null; mat.kit.color.set(cfg.lack); Object.assign(mat.kit, FINISH[cfg.finish]); }
  mat.kit.needsUpdate = true;
  // Licht
  mat.lichtV.emissive.set(LICHTFARBEN[cfg.licht]);
  mat.lichtV.emissiveIntensity = cfg.lichtAn ? 2.4 : 0.05;
  mat.lichtH.color.set(cfg.ruecklicht === 'smoke' ? '#1a0404' : '#6a0000');
  mat.lichtH.emissiveIntensity = cfg.lichtAn ? (cfg.ruecklicht === 'smoke' ? 1.2 : 2.2) : 0.05;
  mat.glas.opacity = { keine: 0.22, leicht: 0.45, stark: 0.82 }[cfg.toenung];
}

// ---------------------------------------------------------------------
//  3. Auto bauen
// ---------------------------------------------------------------------
let auto = null;        // Ergebnis von baueAuto
let explosion = 0;      // aktueller Zustand 0 = komplett, 1 = alle Teile
let ziel = 0;           // wohin die Explosion gerade läuft
let ausgewaehlt = null; // angeklicktes Teil
let labelModus = 'wichtig';  // wichtig | alle | aus

function autoBauen() {
  if (auto) {
    szene.remove(auto.wurzel);
    auto.teile.forEach(t => t.label && t.label.remove());
    auto.wurzel.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
  }
  ausgewaehlt = null;
  $('#teilInfo').hidden = true;
  const daten = AUTOS.find(a => a.id === cfg.autoId);
  auto = baueAuto(daten, cfg, mat);
  auto.daten = daten;
  szene.add(auto.wurzel);
  kontaktSchatten.scale.set(auto.masse.L * 1.2, auto.masse.W * 1.45, 1);
  // Beschriftungen anlegen
  for (const t of auto.teile) {
    const lex = LEXIKON[t.typ] || {};
    t.lex = lex;
    const div = document.createElement('div');
    div.className = 'label' + (lex.wichtig ? ' wichtig' : '');
    div.textContent = t.name;
    div.hidden = true;
    div.addEventListener('pointerdown', ev => { ev.stopPropagation(); auswaehlen(t); });
    div.addEventListener('pointerenter', () => { hover = t; hervorheben(t, true); });
    div.addEventListener('pointerleave', () => { if (t !== ausgewaehlt) hervorheben(t, false); hover = null; });
    labelSchicht.appendChild(div);
    t.label = div;
  }
  modellInfoZeigen(daten);
  teileListeZeigen();
  explosionAnwenden(explosion);
}

function modellInfoZeigen(d) {
  $('#modellInfo').innerHTML = `
    <div class="mi-marke">${d.marke}</div>
    <div class="mi-modell">${d.modell}</div>
    <div class="mi-zeilen">
      <span>Baujahre</span><b>${d.jahre}</b>
      <span>Maße (L×B×H)</span><b>${d.l.toFixed(2)} × ${d.b.toFixed(2)} × ${d.h.toFixed(2)} m</b>
      <span>Motor</span><b>${d.motorText}</b>
      <span>Antrieb</span><b>${d.antriebText}</b>
      <span>Sitze</span><b>${d.sitze}</b>
    </div>
    <div class="mi-teile">${auto.teile.length} Einzelteile</div>`;
}

// Explosion: jedes Teil fliegt entlang seines Weges nach außen
const glatt = t => t * t * (3 - 2 * t);
function explosionAnwenden(e) {
  if (!auto) return;
  const g = glatt(e);
  for (const t of auto.teile) {
    t.obj.position.copy(t.basis).addScaledVector(t.weg, g);
  }
  auto.wurzel.position.y = g * 1.0 * (auto.masse.L / 4.4);   // beim Zerlegen schwebt alles etwas hoch
  kontaktSchatten.material.opacity = 1 - g;                   // schwebt das Auto, verschwindet der Kontaktschatten
  $('#modellInfo').classList.toggle('klein', e > 0.3);          // Infokarte beim Zerlegen verkleinern
  // Beschriftungen ein-/ausblenden
  for (const t of auto.teile) {
    const zeigen = t === ausgewaehlt ||
      (e > 0.35 && (labelModus === 'alle' || (labelModus === 'wichtig' && t.lex.wichtig && t.haupt)));
    t.zeigen = zeigen;
    t.label.hidden = !zeigen;
    t.label.classList.toggle('aktiv', t === ausgewaehlt);
  }
}

// ---------------------------------------------------------------------
//  Beschriftungen mit Linien: Schrift steht ordentlich in zwei Spalten
//  links und rechts vom Auto, eine Linie zeigt genau auf das Teil.
// ---------------------------------------------------------------------
const ZEILE = 23;   // Abstand zwischen zwei Beschriftungen (Pixel)
function beschriftungenZeichnen() {
  if (!auto) return;
  const w = buehne.clientWidth, h = buehne.clientHeight;
  const liste = [];
  const v = new THREE.Vector3();
  for (const t of auto.teile) {
    if (!t.zeigen) continue;
    v.copy(t.mitte); t.obj.localToWorld(v); v.project(kamera);
    if (v.z > 1) { t.label.hidden = true; continue; }
    liste.push({ t, x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h });
  }
  if (!liste.length) { linienSchicht.innerHTML = ''; return; }
  // Mitte des Autos auf dem Bildschirm
  v.set(0, auto.masse.H / 2, 0); auto.wurzel.localToWorld(v); v.project(kamera);
  const mx = (v.x + 1) / 2 * w;
  // Freien Platz bestimmen: Schrift soll nicht über Infokarte, Knöpfe oder Kassette laufen
  const bRect = buehne.getBoundingClientRect();
  const unterkante = sel => { const r = $(sel).getBoundingClientRect(); return r.height ? r.bottom - bRect.top : 0; };
  const oberkante = sel => { const r = $(sel).getBoundingClientRect(); return r.height ? r.top - bRect.top : h; };
  const oben = Math.max(24, unterkante('#modellInfo') + 16);
  let svg = '';
  for (const seite of [-1, 1]) {
    const unten = Math.min(h - 16, oberkante(seite < 0 ? '.werkzeuge' : '.kassetten-deck') - 14);
    let spalte = liste.filter(i => (seite < 0 ? i.x < mx : i.x >= mx));
    // Passen nicht alle hin? Dann zuerst ausgewähltes und wichtige Teile, der Rest bleibt verborgen
    const platz = Math.max(1, Math.floor((unten - oben) / ZEILE) + 1);
    if (spalte.length > platz) {
      const rang = i => (i.t === ausgewaehlt ? 0 : i.t.lex.wichtig ? 1 : 2);
      spalte.sort((a, b) => rang(a) - rang(b));
      for (const i of spalte.slice(platz)) i.t.label.hidden = true;
      spalte = spalte.slice(0, platz);
    }
    spalte.sort((a, b) => a.y - b.y);
    if (!spalte.length) continue;
    // senkrecht verteilen, ohne Überlappung
    let y = oben;
    for (const i of spalte) { i.ly = Math.max(i.y, y); y = i.ly + ZEILE; }
    let max = unten;
    for (let j = spalte.length - 1; j >= 0; j--) { spalte[j].ly = Math.min(spalte[j].ly, max); max = spalte[j].ly - ZEILE; }
    // Spalte etwas neben dem äußersten Teil
    const rand = seite < 0 ? Math.min(...spalte.map(i => i.x)) - 60 : Math.max(...spalte.map(i => i.x)) + 60;
    for (const i of spalte) i.t.label.hidden = false;
    const breit = Math.max(...spalte.map(i => i.t.label.offsetWidth)) + 8;   // längste Beschriftung
    const lx = seite < 0 ? Math.max(breit, rand) : Math.min(w - breit, rand);
    for (const i of spalte) {
      const el = i.t.label;
      el.style.left = lx + 'px';
      el.style.top = i.ly + 'px';
      el.style.transform = seite < 0 ? 'translate(-100%, -50%)' : 'translate(0, -50%)';
      const knick = lx + (seite < 0 ? 14 : -14);
      const farbe = i.t === ausgewaehlt ? '#ff7a1a' : i.t.lex.wichtig ? 'rgba(255,122,26,.75)' : 'rgba(200,210,225,.6)';
      svg += `<polyline points="${i.x.toFixed(1)},${i.y.toFixed(1)} ${knick.toFixed(1)},${i.ly.toFixed(1)} ${lx.toFixed(1)},${i.ly.toFixed(1)}" stroke="${farbe}" />`;
      svg += `<circle cx="${i.x.toFixed(1)}" cy="${i.y.toFixed(1)}" r="3" fill="${farbe}" />`;
    }
  }
  linienSchicht.innerHTML = svg;
}

// ---------------------------------------------------------------------
//  Kamera: Startansicht schräg von vorne links
// ---------------------------------------------------------------------
let nutzerAbstand = 9;
function ansichtZuruecksetzen() {
  const L = auto ? auto.masse.L : 4.4;
  // Schmaler Bildschirm (Handy hochkant): weiter weg, damit das ganze Auto ins Bild passt
  const schmal = Math.max(1, 1.25 / (kamera.aspect || 1.25));
  nutzerAbstand = L * 2.05 * Math.pow(schmal, 0.85);
  steuerung.target.set(0, 0.75, 0);
  kamera.position.copy(steuerung.target).add(new THREE.Vector3(1, 0.42, -1.05).normalize().multiplyScalar(nutzerAbstand));
}
// Beim Zerlegen fährt die Kamera automatisch etwas zurück
steuerung.addEventListener('end', () => {
  nutzerAbstand = kamera.position.distanceTo(steuerung.target) / (1 + ZOOM * glatt(explosion));
});

// ---------------------------------------------------------------------
//  Teil anklicken / Maus darüber
// ---------------------------------------------------------------------
const strahl = new THREE.Raycaster();
const maus = new THREE.Vector2();
const tooltip = $('#tooltip');
let hover = null;

function teilUnterMaus(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  maus.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  strahl.setFromCamera(maus, kamera);
  const treffer = strahl.intersectObject(auto.wurzel, true);
  for (const tr of treffer) {
    let o = tr.object;
    while (o && !o.userData.teil) o = o.parent;
    if (o) return o.userData.teil;
  }
  return null;
}

function hervorheben(t, an) {
  if (!t) return;
  t.obj.traverse(o => {
    if (!o.isMesh) return;
    if (an && !o.userData.orig) {
      o.userData.orig = o.material;
      o.material = o.material.clone();
      if (o.material.emissive) { o.material.emissive.set(0xff7a1a); o.material.emissiveIntensity = 0.45; }
    } else if (!an && o.userData.orig) {
      o.material.dispose();
      o.material = o.userData.orig;
      delete o.userData.orig;
    }
  });
}

renderer.domElement.addEventListener('pointermove', ev => {
  if (!auto) return;
  const t = teilUnterMaus(ev);
  if (t !== hover) {
    if (hover && hover !== ausgewaehlt) hervorheben(hover, false);
    hover = t;
    if (hover && hover !== ausgewaehlt) hervorheben(hover, true);
  }
  if (t) {
    tooltip.hidden = false;
    tooltip.textContent = t.name;
    const r = buehne.getBoundingClientRect();
    tooltip.style.left = (ev.clientX - r.left + 14) + 'px';
    tooltip.style.top = (ev.clientY - r.top + 14) + 'px';
    renderer.domElement.style.cursor = 'pointer';
  } else {
    tooltip.hidden = true;
    renderer.domElement.style.cursor = '';
  }
});
renderer.domElement.addEventListener('pointerleave', () => { tooltip.hidden = true; });

let klickStart = null;
renderer.domElement.addEventListener('pointerdown', ev => { klickStart = [ev.clientX, ev.clientY]; });
renderer.domElement.addEventListener('pointerup', ev => {
  if (!klickStart || Math.hypot(ev.clientX - klickStart[0], ev.clientY - klickStart[1]) > 5) return;  // war Drehen, kein Klick
  const t = teilUnterMaus(ev);
  if (t) auswaehlen(t); else abwaehlen();
});

function abwaehlen() {
  if (ausgewaehlt) hervorheben(ausgewaehlt, false);
  ausgewaehlt = null;
  $('#teilInfo').hidden = true;
  document.querySelectorAll('.teil-eintrag.aktiv').forEach(e => e.classList.remove('aktiv'));
  explosionAnwenden(explosion);
}

function auswaehlen(t) {
  if (ausgewaehlt && ausgewaehlt !== t) hervorheben(ausgewaehlt, false);
  ausgewaehlt = t;
  hervorheben(t, true);
  const lex = t.lex;
  $('#tiBild').src = teilFoto(t);
  $('#tiKat').textContent = lex.kat || '';
  $('#tiName').textContent = t.name;
  $('#tiWas').textContent = lex.was || '';
  $('#tiTipp').textContent = lex.tipp || '';
  $('#tiWichtig').hidden = !lex.wichtig;
  $('#teilInfo').hidden = false;
  document.querySelectorAll('.teil-eintrag').forEach(e => e.classList.toggle('aktiv', e._teil === t));
  explosionAnwenden(explosion);
}
$('#tiZu').addEventListener('click', abwaehlen);

// ---------------------------------------------------------------------
//  Teil-Foto: das Teil wird einzeln in einem kleinen Fotostudio gerendert
// ---------------------------------------------------------------------
const fotoRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
fotoRenderer.setSize(320, 200);
fotoRenderer.toneMapping = THREE.ACESFilmicToneMapping;
const fotoSzene = new THREE.Scene();
fotoSzene.environment = new THREE.PMREMGenerator(fotoRenderer).fromScene(new RoomEnvironment(), 0.04).texture;
fotoSzene.add(new THREE.DirectionalLight(0xffffff, 1.4).translateX(2).translateY(3).translateZ(-2));
const fotoKamera = new THREE.PerspectiveCamera(30, 320 / 200, 0.01, 50);

function teilFoto(t) {
  // Kopie ohne Hervorhebung und ohne Zusatzdaten (die verweisen auf sich selbst)
  const warMarkiert = t === ausgewaehlt || t === hover;
  hervorheben(t, false);
  const gemerkt = [];
  t.obj.traverse(o => { gemerkt.push([o, o.userData]); o.userData = {}; });
  const kopie = t.obj.clone(true);
  gemerkt.forEach(([o, u]) => { o.userData = u; });
  if (warMarkiert) hervorheben(t, true);
  kopie.position.set(0, 0, 0);
  const box = new THREE.Box3().setFromObject(kopie);
  const kugel = box.getBoundingSphere(new THREE.Sphere());
  kopie.position.sub(kugel.center);
  fotoSzene.add(kopie);
  const abstand = Math.max(kugel.radius, 0.03) / Math.sin(THREE.MathUtils.degToRad(15)) * 1.05;
  fotoKamera.position.set(0.9, 0.55, -1).normalize().multiplyScalar(abstand);
  fotoKamera.lookAt(0, 0, 0);
  fotoRenderer.render(fotoSzene, fotoKamera);
  fotoSzene.remove(kopie);
  return fotoRenderer.domElement.toDataURL('image/png');
}

// ---------------------------------------------------------------------
//  Teile-Liste im Menü
// ---------------------------------------------------------------------
function teileListeZeigen() {
  const box = $('#teileListe');
  box.innerHTML = '';
  for (const kat of KATEGORIEN) {
    const liste = auto.teile.filter(t => (t.lex.kat || 'Karosserie') === kat);
    if (!liste.length) continue;
    const h = document.createElement('h4');
    h.textContent = `${kat} (${liste.length})`;
    box.appendChild(h);
    for (const t of liste) {
      const b = document.createElement('button');
      b.className = 'teil-eintrag';
      b._teil = t;
      b.innerHTML = `${t.lex.wichtig ? '<span class="punkt" title="Werkstatt-relevant"></span>' : ''}${t.name}`;
      b.addEventListener('click', () => {
        if (ziel < 0.5) setzeZiel(1);   // zum Ansehen erst zerlegen
        auswaehlen(t);
      });
      box.appendChild(b);
    }
  }
}

// ---------------------------------------------------------------------
//  4. Kassette
// ---------------------------------------------------------------------
const kassette = erstelleKassette($('#kassetteBox'), v => { ziel = v; laeuft = null; });
let laeuft = null;     // null | 'vor' | 'zurueck'
function setzeZiel(v) { ziel = v; kassette.setzeSoll(v); }
$('#kZurueck').addEventListener('click', () => { laeuft = 'zurueck'; });
$('#kStopp').addEventListener('click', () => { laeuft = null; setzeZiel(explosion); });
$('#kVor').addEventListener('click', () => { laeuft = 'vor'; });

// ---------------------------------------------------------------------
//  5. Konfigurator-Menü
// ---------------------------------------------------------------------
function aendern(schluessel, wert) {
  cfg[schluessel] = wert;
  speichern();
  if (NEU_BAUEN.includes(schluessel)) { materialienAktualisieren(); autoBauen(); }
  else if (schluessel === 'tiefer') { auto.koerper.position.y = -wert / 100; }
  else materialienAktualisieren();
  if (schluessel === 'autoId') {
    // Neues Auto erscheint immer komplett zusammengebaut
    laeuft = null; explosion = 0; setzeZiel(0);
    kassette.zeichne(0); explosionAnwenden(0);
    ansichtZuruecksetzen();
  }
  menueAktualisieren();
}

// Farbfelder erzeugen
function farbfelder(id, schluessel, farben) {
  const box = $(id);
  for (const [name, hex] of farben) {
    const b = document.createElement('button');
    b.className = 'farbfeld'; b.title = name; b.style.background = hex; b.dataset.wert = hex;
    b.addEventListener('click', () => aendern(schluessel, hex));
    box.appendChild(b);
  }
  if (schluessel !== 'dachFarbe') {
    const eigene = document.createElement('input');
    eigene.type = 'color'; eigene.title = 'Eigene Farbe'; eigene.className = 'farbwahl';
    eigene.addEventListener('input', () => aendern(schluessel, eigene.value));
    box.appendChild(eigene);
  }
}
// Auswahl-Knöpfe ("Chips") erzeugen
function chips(id, schluessel, optionen) {
  const box = $(id);
  for (const [wert, name] of optionen) {
    const b = document.createElement('button');
    b.className = 'chip'; b.textContent = name; b.dataset.wert = String(wert);
    b.addEventListener('click', () => aendern(schluessel, wert));
    box.appendChild(b);
  }
}
function schalter(id, schluessel) {
  const e = $(id);
  e.addEventListener('change', () => aendern(schluessel, e.checked));
}

// Modell-Auswahl nach Marke gruppiert
{
  const sel = $('#modellWahl');
  const marken = [...new Set(AUTOS.map(a => a.marke))].sort();
  for (const m of marken) {
    const og = document.createElement('optgroup'); og.label = m;
    for (const a of AUTOS.filter(x => x.marke === m)) {
      const o = document.createElement('option'); o.value = a.id; o.textContent = `${a.marke} ${a.modell} (${a.jahre})`;
      og.appendChild(o);
    }
    sel.appendChild(og);
  }
  sel.addEventListener('change', () => aendern('autoId', sel.value));
}

farbfelder('#lackFarben', 'lack', [
  ['Gletscherweiß', '#f2f2f2'], ['Tiefschwarz', '#0d0d0f'], ['Silber', '#b7bcc2'], ['Graphit', '#4f545c'],
  ['Rennrot', '#b3121b'], ['Royalblau', '#1d4ed8'], ['Nachtblau', '#14213d'], ['British Green', '#1f4d36'],
  ['Signalgelb', '#f2c200'], ['Lava-Orange', '#e8590c'], ['Violett', '#5b2a86'], ['Champagner', '#c8b08a'],
]);
chips('#lackFinish', 'finish', [['uni', 'Uni-Glanz'], ['metallic', 'Metallic'], ['perl', 'Perleffekt'], ['matt', 'Matt'], ['chrom', 'Chrom-Folie']]);
schalter('#kontrastDach', 'kontrastDach');
farbfelder('#dachFarben', 'dachFarbe', [['Schwarz', '#0d0d0f'], ['Weiß', '#f2f2f2'], ['Carbon-Grau', '#2a2d33'], ['Rot', '#b3121b']]);

chips('#felgeDesign', 'felgeDesign', [['fuenf', '5-Doppelspeiche'], ['viel', 'Vielspeiche'], ['turbine', 'Turbine']]);
chips('#felgeZoll', 'zoll', [[16, '16″'], [17, '17″'], [18, '18″'], [19, '19″'], [20, '20″'], [21, '21″']]);
chips('#felgeFarbe', 'felgeFarbe', Object.entries(FELGEN_FARBEN).map(([k, v]) => [k, v.name]));
farbfelder('#sattelFarben', 'sattel', [['Rot', '#c1121f'], ['Gelb', '#f2c200'], ['Blau', '#1d4ed8'], ['Grün', '#2f9e44'], ['Orange', '#e8590c'], ['Schwarz', '#151515']]);

chips('#innenMaterial', 'innenMaterial', [['stoff', 'Stoff'], ['leder', 'Leder'], ['nappa', 'Nappaleder'], ['alcantara', 'Alcantara']]);
const INNEN_FARBEN = [['Schwarz', '#1c1c1e'], ['Grau', '#6b6f76'], ['Beige', '#d8c3a0'], ['Cognac', '#8a4b22'], ['Bordeaux', '#6b1424'],
  ['Elfenbein', '#efe7d6'], ['Marineblau', '#1f2c4d'], ['Rot', '#a3121b'], ['Orange', '#d9620f']];
farbfelder('#innenFarben', 'innenFarbe', INNEN_FARBEN);
farbfelder('#innenFarben2', 'innenFarbe2', INNEN_FARBEN);
chips('#sitzForm', 'sitzForm', [['komfort', 'Komfort'], ['sport', 'Sportsitz'], ['schale', 'Schalensitz']]);
chips('#lenkradForm', 'lenkradForm', [['rund', 'Rund'], ['sport', 'Sport (unten flach)'], ['rennsport', 'Rennsport']]);
chips('#lenkradMaterial', 'lenkradMaterial', [['wie', 'Wie die Sitze'], ['leder', 'Leder'], ['alcantara', 'Alcantara'], ['carbon', 'Carbon']]);
farbfelder('#nahtFarben', 'naht', [['Rot', '#c1121f'], ['Weiß', '#f2f2f2'], ['Gelb', '#f2c200'], ['Blau', '#3b82f6'], ['Orange', '#ff7a1a'], ['Schwarz', '#151515']]);
chips('#dekor', 'dekor', [['klavierlack', 'Klavierlack'], ['holz', 'Holz'], ['carbon', 'Carbon'], ['alu', 'Aluminium']]);

chips('#lichtArt', 'licht', [['halogen', 'Halogen'], ['xenon', 'Xenon'], ['led', 'LED'], ['laser', 'Laser']]);
chips('#ruecklicht', 'ruecklicht', [['rot', 'Klarglas rot'], ['smoke', 'Smoke getönt']]);
schalter('#lichtAn', 'lichtAn');
chips('#toenung', 'toenung', [['keine', 'Keine'], ['leicht', 'Leicht'], ['stark', 'Stark']]);

chips('#spoiler', 'spoiler', [['keiner', 'Kein Spoiler'], ['lippe', 'Spoilerlippe'], ['fluegel', 'Heckflügel']]);
schalter('#splitter', 'splitter');
schalter('#schweller', 'schweller');
schalter('#diffusor', 'diffusor');
chips('#kitFarbe', 'kitFarbe', [['carbon', 'Carbon'], ['schwarz', 'Schwarz glanz'], ['lack', 'Wagenfarbe']]);
chips('#akzent', 'akzent', Object.entries(AKZENTE).map(([k, v]) => [k, v.name]));
$('#tiefer').addEventListener('input', ev => { aendern('tiefer', Number(ev.target.value)); $('#tieferWert').textContent = ev.target.value + ' cm'; });

// Markiert im Menü, was gerade gewählt ist
function menueAktualisieren() {
  $('#modellWahl').value = cfg.autoId;
  document.querySelectorAll('[data-wert]').forEach(b => {
    const box = b.closest('[data-schluessel]');
    if (!box) return;
    b.classList.toggle('aktiv', String(cfg[box.dataset.schluessel]).toLowerCase() === b.dataset.wert.toLowerCase());
  });
  for (const k of ['kontrastDach', 'lichtAn', 'splitter', 'schweller', 'diffusor']) $('#' + k).checked = !!cfg[k];
  $('#dachFarbenZeile').hidden = !cfg.kontrastDach;
  $('#tiefer').value = cfg.tiefer; $('#tieferWert').textContent = cfg.tiefer + ' cm';
}

// Tabs
document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('aktiv', t === tab));
  document.querySelectorAll('.tabinhalt').forEach(s => { s.hidden = s.id !== tab.dataset.ziel; });
}));

// Werkzeug-Knöpfe
$('#btnDrehen').addEventListener('click', ev => {
  steuerung.autoRotate = !steuerung.autoRotate;
  ev.currentTarget.classList.toggle('aktiv', steuerung.autoRotate);
});
$('#btnLabels').addEventListener('click', ev => {
  labelModus = { wichtig: 'alle', alle: 'aus', aus: 'wichtig' }[labelModus];
  ev.currentTarget.textContent = { wichtig: '🏷️ Wichtige Teile', alle: '🏷️ Alle Teile', aus: '🏷️ Keine' }[labelModus];
  explosionAnwenden(explosion);
});
$('#btnAnsicht').addEventListener('click', ansichtZuruecksetzen);
$('#btnFoto').addEventListener('click', () => {
  renderer.render(szene, kamera);
  const a = document.createElement('a');
  a.href = renderer.domElement.toDataURL('image/png');
  a.download = `micks-automix-${cfg.autoId}.png`;
  a.click();
});
$('#btnReset').addEventListener('click', () => {
  const id = cfg.autoId;
  cfg = { ...STANDARD, autoId: id };
  speichern(); materialienAktualisieren(); autoBauen(); menueAktualisieren();
});

// ---------------------------------------------------------------------
//  Größe anpassen + Animationsschleife
// ---------------------------------------------------------------------
function groesse() {
  const w = buehne.clientWidth, h = buehne.clientHeight;
  renderer.setSize(w, h);
  kamera.aspect = w / h;
  kamera.updateProjectionMatrix();
}
window.addEventListener('resize', groesse);

const uhr = new THREE.Clock();
function schleife() {
  requestAnimationFrame(schleife);
  window.micksGestartet = true;   // läuft: kein Lade-Hinweis nötig
  const dt = Math.min(uhr.getDelta(), 0.05);
  // Vorspulen / Zurückspulen per Taste
  if (laeuft === 'vor') { ziel = Math.min(1, ziel + dt * 0.45); kassette.setzeSoll(ziel); if (ziel >= 1) laeuft = null; }
  if (laeuft === 'zurueck') { ziel = Math.max(0, ziel - dt * 0.45); kassette.setzeSoll(ziel); if (ziel <= 0) laeuft = null; }
  // weich hinterherlaufen
  const vorher = explosion;
  explosion += (ziel - explosion) * Math.min(1, dt * 8);
  if (Math.abs(ziel - explosion) < 0.0005) explosion = ziel;
  if (explosion !== vorher) {
    explosionAnwenden(explosion);
    kassette.zeichne(explosion);
    // Kamera fährt mit
    const richtung = kamera.position.clone().sub(steuerung.target).normalize();
    kamera.position.copy(steuerung.target).addScaledVector(richtung, nutzerAbstand * (1 + ZOOM * glatt(explosion)));
  }
  steuerung.update();
  renderer.render(szene, kamera);
  beschriftungenZeichnen();
}

// Start
materialienAktualisieren();
groesse();
autoBauen();
ansichtZuruecksetzen();
menueAktualisieren();
schleife();

// Test-Modus (nur mit ?debug in der Adresse): Kamera und Zerlegen von außen steuern
if (location.search.includes('debug')) window.micksDebug = {
  kamera, steuerung, setzeZiel, aendern, ansichtZuruecksetzen,
  sofort(e) { explosion = ziel = e; kassette.setzeSoll(e); explosionAnwenden(e); },
  zeichne() { steuerung.update(); renderer.render(szene, kamera); beschriftungenZeichnen(); },
};
