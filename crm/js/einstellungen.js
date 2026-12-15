/* Kleines CRM – Einstellungen: Name, Logo und Farbe des Betriebs
   Ablauf beim Kunden: Visitenkarte oder Logo hochladen → das CRM zeigt das Logo
   oben links und übernimmt automatisch die Farbe daraus. Fertig.
   Alles wird in "daten.einstellungen" gespeichert (und kommt mit in die Sicherung).
*/

const STANDARD_FARBE = '#2f6f8f';

// ---------- Farben umrechnen ----------
const hexZuRgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const rgbZuHex = rgb => '#' + rgb.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');

// Helligkeit nach WCAG (für "Ist weiße Schrift darauf gut lesbar?")
function leuchtkraft([r, g, b]) {
  const k = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * k(r) + 0.7152 * k(g) + 0.0722 * k(b);
}

// Dunkelt eine Farbe so weit ab, bis weiße Schrift gut lesbar ist (Kontrast mind. 4,5 : 1)
function lesbarMachen(hex) {
  let rgb = hexZuRgb(hex);
  for (let i = 0; i < 30 && 1.05 / (leuchtkraft(rgb) + 0.05) < 4.5; i++) rgb = rgb.map(c => c * 0.92);
  return rgbZuHex(rgb);
}

// Sehr helle Variante für Hintergründe (12 % Farbe, 88 % Weiß)
const hellVariante = hex => rgbZuHex(hexZuRgb(hex).map(c => c * 0.12 + 255 * 0.88));

// ---------- Farben aus einem Bild holen ----------
// Zählt die Pixel nach Farbgruppen. Weiß, Schwarz und Grau werden übersprungen,
// weil sie bei Visitenkarten fast immer nur Hintergrund oder Schrift sind.
function farbenAusBild(bild) {
  const groesse = 120;
  const faktor = Math.min(1, groesse / Math.max(bild.width, bild.height));
  const leinwand = document.createElement('canvas');
  leinwand.width = Math.max(1, Math.round(bild.width * faktor));
  leinwand.height = Math.max(1, Math.round(bild.height * faktor));
  const stift = leinwand.getContext('2d');
  stift.drawImage(bild, 0, 0, leinwand.width, leinwand.height);
  const px = stift.getImageData(0, 0, leinwand.width, leinwand.height).data;

  const gruppen = new Map();
  for (let i = 0; i < px.length; i += 4) {
    const [r, g, b, a] = [px[i], px[i + 1], px[i + 2], px[i + 3]];
    if (a < 128) continue;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const hell = (max + min) / 510;
    const saettigung = max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255));
    if (saettigung < 0.25 || hell > 0.92 || hell < 0.1) continue;
    const schluessel = `${r >> 5},${g >> 5},${b >> 5}`;
    const gr = gruppen.get(schluessel) || { n: 0, r: 0, g: 0, b: 0 };
    gr.n++; gr.r += r; gr.g += g; gr.b += b;
    gruppen.set(schluessel, gr);
  }

  const farben = [];
  [...gruppen.values()].sort((x, y) => y.n - x.n).forEach(gr => {
    const rgb = [gr.r / gr.n, gr.g / gr.n, gr.b / gr.n];
    const zuAehnlich = farben.some(f => Math.hypot(...f.map((c, i) => c - rgb[i])) < 70);
    if (!zuAehnlich && farben.length < 5) farben.push(rgb);
  });
  return farben.map(rgbZuHex);
}

// Bild verkleinern, damit es wenig Speicher braucht (max. 400 Pixel breit)
function bildVerkleinern(bild, typ) {
  const faktor = Math.min(1, 400 / bild.width);
  const leinwand = document.createElement('canvas');
  leinwand.width = Math.round(bild.width * faktor);
  leinwand.height = Math.round(bild.height * faktor);
  leinwand.getContext('2d').drawImage(bild, 0, 0, leinwand.width, leinwand.height);
  return typ === 'image/png' ? leinwand.toDataURL('image/png') : leinwand.toDataURL('image/jpeg', 0.85);
}

function bildLaden(datei) {
  return new Promise((ok, fehler) => {
    const bild = new Image();
    bild.onload = () => { URL.revokeObjectURL(bild.src); ok(bild); };
    bild.onerror = fehler;
    bild.src = URL.createObjectURL(datei);
  });
}

// ---------- Einstellungen auf die Seite anwenden ----------
function einstellungenAnwenden() {
  const e = daten.einstellungen || {};
  const name = e.name || CRM_NAME;
  document.getElementById('crm-name').textContent = name;
  document.title = name;

  const logo = document.getElementById('crm-logo');
  logo.hidden = !e.logo;
  if (e.logo) logo.src = e.logo;

  const wurzel = document.documentElement.style;
  if (e.farbe) {
    wurzel.setProperty('--haupt', e.farbe);
    wurzel.setProperty('--haupt-hell', hellVariante(e.farbe));
  } else {
    wurzel.removeProperty('--haupt');
    wurzel.removeProperty('--haupt-hell');
  }
}

// ---------- Fenster "Einstellungen" ----------
const eDialog = document.getElementById('einstellungen-dialog');
const eForm = document.getElementById('einstellungen-form');
let entwurf = {};   // Änderungen, die erst mit "Übernehmen" gespeichert werden

function vorschauZeigen() {
  const farbe = eForm.farbe.value;
  const vorschau = document.getElementById('farb-vorschau');
  vorschau.style.background = farbe;
  const ablage = document.getElementById('karten-ablage');
  const altesBild = ablage.querySelector('img');
  if (altesBild) altesBild.remove();
  if (entwurf.logo) {
    const img = document.createElement('img');
    img.src = entwurf.logo;
    img.alt = 'Vorschau';
    ablage.prepend(img);
  }
}

function vorschlaegeZeigen(farben) {
  const feld = document.getElementById('farb-vorschlaege');
  feld.innerHTML = farben.length
    ? 'Farben aus dem Bild: ' + farben.map(f => `<button type="button" style="background:${f}" data-farbe="${f}" title="${f}"></button>`).join('')
    : (entwurf.logo ? 'Im Bild wurde keine kräftige Farbe gefunden. Bitte oben eine Farbe auswählen.' : '');
}

async function karteUebernehmen(datei) {
  if (!datei || !datei.type.startsWith('image/')) {
    alert('Bitte ein Bild auswählen (z. B. JPG oder PNG). Eine PDF-Visitenkarte vorher als Bild speichern oder fotografieren.');
    return;
  }
  try {
    const bild = await bildLaden(datei);
    entwurf.logo = bildVerkleinern(bild, datei.type);
    const farben = farbenAusBild(bild).map(lesbarMachen);
    if (farben.length) eForm.farbe.value = farben[0];
    vorschlaegeZeigen(farben);
    vorschauZeigen();
  } catch {
    alert('Das Bild konnte nicht gelesen werden.');
  }
}

document.getElementById('btn-einstellungen').addEventListener('click', () => {
  entwurf = { ...daten.einstellungen };
  eForm.name.value = entwurf.name || '';
  eForm.farbe.value = entwurf.farbe || STANDARD_FARBE;
  vorschlaegeZeigen([]);
  vorschauZeigen();
  eDialog.showModal();
});

document.getElementById('karten-datei').addEventListener('change', e => {
  karteUebernehmen(e.target.files[0]);
  e.target.value = '';
});

const kartenAblage = document.getElementById('karten-ablage');
kartenAblage.addEventListener('dragover', e => { e.preventDefault(); kartenAblage.classList.add('drueber'); });
kartenAblage.addEventListener('dragleave', () => kartenAblage.classList.remove('drueber'));
kartenAblage.addEventListener('drop', e => {
  e.preventDefault();
  kartenAblage.classList.remove('drueber');
  karteUebernehmen(e.dataTransfer.files[0]);
});

document.getElementById('farb-vorschlaege').addEventListener('click', e => {
  if (!e.target.dataset.farbe) return;
  eForm.farbe.value = e.target.dataset.farbe;
  vorschauZeigen();
});

eForm.farbe.addEventListener('input', vorschauZeigen);

eDialog.addEventListener('close', () => {
  const aktion = eDialog.returnValue;
  eDialog.returnValue = '';

  if (aktion === 'speichern') {
    daten.einstellungen = {
      ...entwurf,
      name: eForm.name.value.trim(),
      // Selbst gewählte Farben werden auch lesbar gemacht (weiße Schrift auf Knöpfen)
      farbe: eForm.farbe.value === STANDARD_FARBE && !entwurf.farbe ? '' : lesbarMachen(eForm.farbe.value),
    };
    speichern();
  }
  if (aktion === 'zuruecksetzen' && confirm('Name, Logo und Farbe auf den Anfangszustand zurücksetzen?')) {
    daten.einstellungen = {};
    speichern();
  }
  einstellungenAnwenden();
});

einstellungenAnwenden();
