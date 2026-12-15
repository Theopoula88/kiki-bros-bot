/* Kleines CRM – Baustein 4: Import und Export (Excel über CSV-Dateien)
   - Import: CSV-Datei lesen, Spalten den CRM-Feldern zuordnen, Kontakte anlegen
   - Export: alle Kontakte als CSV, die Excel direkt richtig öffnet
   Nutzt "daten", "speichern", "sicher", "neueId" und "allesNeuZeigen" aus crm.js.
*/

// Felder, in die importiert werden kann. "woerter" = typische Spaltenüberschriften,
// damit die Zuordnung automatisch vorausgefüllt wird.
const IMPORT_FELDER = [
  { id: 'name',     name: 'Name (ganz)', woerter: ['name', 'kontakt', 'ansprechpartner', 'kunde'] },
  { id: 'vorname',  name: 'Vorname',     woerter: ['vorname', 'first name', 'firstname'] },
  { id: 'nachname', name: 'Nachname',    woerter: ['nachname', 'familienname', 'last name', 'lastname'] },
  { id: 'firma',    name: 'Firma',       woerter: ['firma', 'unternehmen', 'betrieb', 'company'] },
  { id: 'strasse',  name: 'Straße',      woerter: ['straße', 'strasse', 'str.', 'anschrift', 'street'] },
  { id: 'plz',      name: 'PLZ',         woerter: ['plz', 'postleitzahl', 'zip'] },
  { id: 'ort',      name: 'Ort',         woerter: ['ort', 'stadt', 'wohnort', 'city'] },
  { id: 'telefon',  name: 'Telefon',     woerter: ['telefon', 'tel', 'handy', 'mobil', 'phone'] },
  { id: 'email',    name: 'E-Mail',      woerter: ['e-mail', 'email', 'mail'] },
  { id: 'kategorie', name: 'Kategorie',  woerter: ['kategorie', 'typ', 'art', 'gruppe'] },
  { id: 'quelle',   name: 'Quelle (woher)', woerter: ['quelle', 'herkunft', 'woher', 'kanal'] },
  { id: 'notiz',    name: 'Notiz',       woerter: ['notiz', 'bemerkung', 'kommentar', 'info'] },
];

let importZeilen = [];   // gelesene Tabelle: erste Zeile = Überschriften

// ---------- CSV lesen ----------

// Excel speichert CSV oft nicht als UTF-8. Erst UTF-8 versuchen, sonst Windows-Zeichensatz.
async function dateiAlsText(datei) {
  const bytes = await datei.arrayBuffer();
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^﻿/, '');
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

// Zerlegt CSV-Text in Zeilen und Zellen. Versteht Anführungszeichen ("Müller; Söhne").
function csvLesen(text) {
  const ersteZeile = text.split(/\r?\n/)[0];
  const zaehle = z => ersteZeile.split(z).length;
  const trenner = [';', ',', '\t'].sort((a, b) => zaehle(b) - zaehle(a))[0];

  const zeilen = [];
  let zeile = [], zelle = '', inZitat = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inZitat) {
      if (c === '"' && text[i + 1] === '"') { zelle += '"'; i++; }
      else if (c === '"') inZitat = false;
      else zelle += c;
    } else if (c === '"') inZitat = true;
    else if (c === trenner) { zeile.push(zelle); zelle = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      zeile.push(zelle); zeilen.push(zeile); zeile = []; zelle = '';
    } else zelle += c;
  }
  if (zelle || zeile.length) { zeile.push(zelle); zeilen.push(zeile); }
  return zeilen.filter(z => z.some(x => x.trim()));   // leere Zeilen weglassen
}

function feldErraten(ueberschrift) {
  const u = ueberschrift.trim().toLowerCase();
  // erst exakte Treffer, dann "enthält"
  const genau = IMPORT_FELDER.find(f => f.woerter.includes(u));
  if (genau) return genau.id;
  const teil = IMPORT_FELDER.find(f => f.woerter.some(w => u.includes(w)));
  return teil ? teil.id : '';
}

// ---------- Vorschau mit Zuordnung ----------
function meldung(text, fehler = false) {
  document.getElementById('import-vorschau').innerHTML =
    `<p class="meldung${fehler ? ' fehler' : ''}">${sicher(text)}</p>`;
}

function zeigeVorschau() {
  const [kopf, ...rest] = importZeilen;
  const optionen = id => '<option value="">– nicht übernehmen –</option>' +
    IMPORT_FELDER.map(f => `<option value="${f.id}"${f.id === id ? ' selected' : ''}>${f.name}</option>`).join('');

  document.getElementById('import-vorschau').innerHTML = `
    <p class="meldung">${rest.length} Zeilen gefunden. Bitte prüfen, welche Spalte wohin gehört.
      (Die ersten 5 Zeilen werden als Vorschau gezeigt.)</p>
    <div class="tabelle-rahmen">
      <table class="vorschau">
        <thead>
          <tr>${kopf.map(u => `<th>${sicher(u)}</th>`).join('')}</tr>
          <tr>${kopf.map((u, i) => `<th><select data-spalte="${i}">${optionen(feldErraten(u))}</select></th>`).join('')}</tr>
        </thead>
        <tbody>
          ${rest.slice(0, 5).map(z => `<tr>${kopf.map((_, i) => `<td>${sicher(z[i] ?? '')}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    </div>
    <label class="haekchen"><input type="checkbox" id="doppelte-weg" checked>
      Kontakte überspringen, die es schon gibt (gleicher Name und gleiche Firma)</label>
    <div class="zeile">
      <button class="knopf" id="btn-uebernehmen">${rest.length} Kontakte übernehmen</button>
      <button class="knopf leise" id="btn-import-abbrechen">Abbrechen</button>
    </div>`;

  document.getElementById('btn-uebernehmen').addEventListener('click', uebernehmen);
  document.getElementById('btn-import-abbrechen').addEventListener('click', () => {
    importZeilen = [];
    document.getElementById('import-vorschau').innerHTML = '';
  });
}

function uebernehmen() {
  const zuordnung = {};   // Feld-ID -> Spaltennummer
  document.querySelectorAll('#import-vorschau select').forEach(s => {
    if (s.value) zuordnung[s.value] = Number(s.dataset.spalte);
  });
  const hatName = 'name' in zuordnung || 'vorname' in zuordnung || 'nachname' in zuordnung;
  if (!hatName) {
    alert('Bitte mindestens einer Spalte „Name“, „Vorname“ oder „Nachname“ zuordnen.');
    return;
  }

  const doppelteWeg = document.getElementById('doppelte-weg').checked;
  const schluessel = k => `${k.name}|${k.firma}`.toLowerCase();
  const vorhanden = new Set(daten.kontakte.map(schluessel));
  const wert = (zeile, feld) => (feld in zuordnung ? (zeile[zuordnung[feld]] ?? '') : '').trim();

  let neu = 0, uebersprungen = 0, ohneName = 0;
  importZeilen.slice(1).forEach(zeile => {
    const name = wert(zeile, 'name') || [wert(zeile, 'vorname'), wert(zeile, 'nachname')].filter(Boolean).join(' ');
    if (!name) { ohneName++; return; }
    const k = {
      id: neueId(), name,
      firma: wert(zeile, 'firma'), strasse: wert(zeile, 'strasse'), plz: wert(zeile, 'plz'), ort: wert(zeile, 'ort'),
      telefon: wert(zeile, 'telefon'), email: wert(zeile, 'email'),
      // Kategorie nur übernehmen, wenn sie zur Auswahl passt (z. B. "kunde" → "Kunde")
      kategorie: KATEGORIEN.find(x => x.toLowerCase() === wert(zeile, 'kategorie').toLowerCase()) || '',
      quelle: wert(zeile, 'quelle'),
      notizen: [],
    };
    if (doppelteWeg && vorhanden.has(schluessel(k))) { uebersprungen++; return; }
    const notiz = wert(zeile, 'notiz');
    if (notiz) k.notizen.push({ datum: new Date().toISOString(), text: notiz });
    daten.kontakte.push(k);
    vorhanden.add(schluessel(k));
    neu++;
  });

  speichern();
  importZeilen = [];
  allesNeuZeigen();
  meldung(`Fertig: ${neu} Kontakte übernommen` +
    (uebersprungen ? `, ${uebersprungen} doppelte übersprungen` : '') +
    (ohneName ? `, ${ohneName} Zeilen ohne Namen ausgelassen` : '') + '.');
}

document.getElementById('csv-datei').addEventListener('change', async e => {
  const datei = e.target.files[0];
  e.target.value = '';
  if (!datei) return;
  if (/\.xlsx?$/i.test(datei.name)) {
    meldung('Das ist eine Excel-Datei. Bitte in Excel zuerst als „CSV (Trennzeichen-getrennt)“ speichern.', true);
    return;
  }
  importZeilen = csvLesen(await dateiAlsText(datei));
  if (importZeilen.length < 2) {
    meldung('In dieser Datei wurden keine Kontakte gefunden. Die erste Zeile muss die Überschriften enthalten.', true);
    return;
  }
  zeigeVorschau();
});

// ---------- Export ----------
function csvZelle(wert) {
  const t = String(wert ?? '');
  return /[;"\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

// Semikolon + unsichtbares Startzeichen (BOM): so öffnet deutsches Excel Umlaute richtig
function csvHerunterladen(dateiname, zeilen) {
  const text = '﻿' + zeilen.map(z => z.map(csvZelle).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  a.download = dateiname;
  a.click();
  URL.revokeObjectURL(a.href);
}

const EXPORT_KOPF = ['Name', 'Firma', 'Straße', 'PLZ', 'Ort', 'Telefon', 'E-Mail', 'Kategorie', 'Quelle', 'Notiz'];

document.getElementById('btn-export').addEventListener('click', () => {
  if (!daten.kontakte.length) { alert('Es gibt noch keine Kontakte.'); return; }
  const zeilen = [...daten.kontakte]
    .sort((a, b) => a.name.localeCompare(b.name, 'de'))
    .map(k => [k.name, k.firma, k.strasse, k.plz, k.ort, k.telefon, k.email, k.kategorie, k.quelle, (k.notizen || []).at(-1)?.text || '']);
  csvHerunterladen(`kontakte-${tagText(0)}.csv`, [EXPORT_KOPF, ...zeilen]);
});

document.getElementById('btn-vorlage').addEventListener('click', () => {
  csvHerunterladen('kontakte-vorlage.csv', [EXPORT_KOPF, ['Erika Musterfrau', 'Blumen Musterfrau', 'Musterweg 1', '12345', 'Musterstadt', '0123 456780', 'erika@beispiel.de', 'Kunde', 'Empfehlung', 'Beispielzeile, bitte überschreiben']]);
});

// ---------- Verkäufe für die Buchhaltung ----------
// Nimmt alle Chancen mit Stufe "Gewonnen" im gewählten Zeitraum.
// Den Zeitraum rechnet die Funktion "zeitraum" aus assistent.js aus.
function verkaeufeImZeitraum() {
  const auswahl = document.getElementById('verkauf-zeitraum').value;
  const z = auswahl ? zeitraum(auswahl) : null;
  const liste = daten.chancen
    .filter(c => c.stufe === 'gewonnen')
    .filter(c => !z || (c.gewonnenAm && c.gewonnenAm >= z.von && c.gewonnenAm <= z.bis))
    .sort((a, b) => (a.gewonnenAm || '').localeCompare(b.gewonnenAm || ''));
  return { liste, z };
}

function verkaufVorschauZeigen() {
  const { liste, z } = verkaeufeImZeitraum();
  const summe = liste.reduce((s, c) => s + (Number(c.wert) || 0), 0);
  const wann = z ? `${datumKurz(z.von)} bis ${datumKurz(z.bis)}` : 'insgesamt';
  document.getElementById('verkauf-vorschau').textContent =
    `${wann}: ${liste.length} ${liste.length === 1 ? 'Verkauf' : 'Verkäufe'}, zusammen ${euro(summe)}.`;
}

// Datum für Excel: 15.12.2026 / Betrag für deutsches Excel: Komma statt Punkt
const datumDeutsch = t => t ? t.split('-').reverse().join('.') : '';
const betragDeutsch = w => (Number(w) || 0).toFixed(2).replace('.', ',');   // immer mit Cent: 450,00

document.getElementById('verkauf-zeitraum').addEventListener('change', verkaufVorschauZeigen);

document.getElementById('btn-verkaeufe-export').addEventListener('click', () => {
  const { liste, z } = verkaeufeImZeitraum();
  if (!liste.length) { alert('In diesem Zeitraum gibt es keine gewonnenen Aufträge.'); return; }
  const kopf = ['Verkaufsdatum', 'Leistung', 'Betrag (EUR)', 'Name', 'Firma', 'Straße', 'PLZ', 'Ort', 'E-Mail', 'Telefon'];
  const zeilen = liste.map(c => {
    const k = daten.kontakte.find(x => x.id === c.kontaktId) || {};
    return [datumDeutsch(c.gewonnenAm), c.titel, betragDeutsch(c.wert), k.name, k.firma, k.strasse, k.plz, k.ort, k.email, k.telefon];
  });
  const name = z ? `verkaeufe-${z.von}-bis-${z.bis}.csv` : `verkaeufe-alle-${tagText(0)}.csv`;
  csvHerunterladen(name, [kopf, ...zeilen]);
});

// Vorschau aktualisieren, wenn der Reiter geöffnet wird
document.querySelector('[data-ansicht="import"]').addEventListener('click', verkaufVorschauZeigen);
