/* Kleines CRM – Baustein 1: Kontakte mit Notizen
   - Alle Daten liegen im Browser (localStorage). Kein Server, keine Cloud.
   - "Sicherung speichern" lädt eine .json-Datei herunter. Damit kann man
     die Daten sichern oder auf einen anderen Computer mitnehmen.
*/

// ---------- Einstellungen (pro Kundin / Kunde anpassbar) ----------
const CRM_NAME = 'Kleines CRM';          // Überschrift oben links
const SPEICHER = 'kleines-crm-daten';    // Name des Speicherplatzes im Browser

// Auswahl für "Kategorie" und Vorschläge für "Quelle" (alles freiwillig)
const KATEGORIEN = ['Kunde', 'Interessent', 'Lieferant', 'Partner', 'Sonstiges'];
const QUELLEN = ['Empfehlung', 'Website', 'Messe', 'Social Media', 'Telefon', 'Laufkundschaft', 'Visitenkarte'];

// Alle Textfelder eines Kontakts (Reihenfolge = Reihenfolge im Formular)
const KONTAKT_FELDER = ['name', 'firma', 'strasse', 'plz', 'ort', 'telefon', 'email', 'kategorie', 'quelle'];

// ---------- Daten laden und speichern ----------
let daten = laden();
let aktiveId = null;

function laden() {
  let d;
  try { d = JSON.parse(localStorage.getItem(SPEICHER)); } catch { d = null; }
  return vervollstaendigen(d || {});
}

// Sorgt dafür, dass alle Listen vorhanden sind (auch bei alten Sicherungen)
function vervollstaendigen(d) {
  d.kontakte = d.kontakte || [];
  d.chancen = d.chancen || [];   // Verkaufschancen im Pipeline-Board
  d.aufgaben = d.aufgaben || []; // Aufgaben und Wiedervorlagen
  d.dokumente = d.dokumente || []; // Angaben zu PDFs (die Dateien selbst liegen in dokumente.js)
  d.einstellungen = d.einstellungen || {}; // Name, Logo und Farbe des Betriebs (einstellungen.js)
  return d;
}

// Zeichnet alle Ansichten neu (z. B. nach dem Laden einer Sicherung)
function allesNeuZeigen() {
  zeigeListe();
  zeigeDetails();
  if (typeof zeigeBoard === 'function') zeigeBoard();
  if (typeof zeigeAufgaben === 'function') zeigeAufgaben();
  if (typeof einstellungenAnwenden === 'function') einstellungenAnwenden();
}

function speichern() {
  localStorage.setItem(SPEICHER, JSON.stringify(daten));
  // Für die Sicherungs-Erinnerung merken, dass es etwas Neues gibt (sicherung.js)
  if (typeof aenderungMerken === 'function') aenderungMerken();
}

function neueId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Schützt davor, dass eingegebener Text als HTML ausgeführt wird
function sicher(text) {
  return String(text ?? '').replace(/[&<>"']/g, z => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]
  ));
}

function datumText(iso) {
  return new Date(iso).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' });
}

// Datum als Text "2026-12-15", heute + so viele Tage (auch negativ)
function tagText(inTagen = 0) {
  const d = new Date();
  d.setDate(d.getDate() + inTagen);
  const zwei = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
}

function datumKurz(text) {
  if (!text) return '';
  const [j, m, t] = text.split('-');
  return new Date(j, m - 1, t).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
}

// ---------- Anklickbare Links: Anrufen, E-Mail, Karte ----------
// Das sind nur Links. Es gibt keine Verbindung zu Google oder einem Mail-Dienst:
// "Anrufen" öffnet die Telefon-App, "E-Mail" das eigene Mailprogramm,
// "Karte" öffnet Google Maps erst, wenn man darauf klickt.
function kontaktLinksHtml(k) {
  const links = [];
  if (k.telefon) links.push(`<a class="knopf leise" href="tel:${encodeURIComponent(k.telefon.replace(/[^\d+]/g, ''))}">📞 Anrufen</a>`);
  if (k.email) links.push(`<a class="knopf leise" href="mailto:${encodeURI(k.email.trim())}">✉️ E-Mail schreiben</a>`);
  const adresse = [k.strasse, [k.plz, k.ort].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  if (adresse) links.push(`<a class="knopf leise" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresse)}">🗺️ Auf Karte zeigen</a>`);
  return links.length ? `<div class="zeile breit links">${links.join('')}</div>` : '';
}

// ---------- Liste links ----------
function zeigeListe() {
  const suche = document.getElementById('suche').value.trim().toLowerCase();
  const filter = document.getElementById('kategorie-filter').value;
  const liste = document.getElementById('kontaktliste');

  const treffer = daten.kontakte
    .filter(k => !filter || k.kategorie === filter)
    .filter(k => [k.name, k.firma, k.strasse, k.plz, k.ort, k.quelle].join(' ').toLowerCase().includes(suche))
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));

  liste.innerHTML = treffer.map(k => `
    <li data-id="${k.id}" class="${k.id === aktiveId ? 'aktiv' : ''}">
      <div class="name">${sicher(k.name) || '(ohne Namen)'}${k.kategorie ? ` <span class="marke">${sicher(k.kategorie)}</span>` : ''}</div>
      <div class="firma">${sicher([k.firma, k.ort].filter(Boolean).join(' · '))}</div>
    </li>`).join('');

  const gesamt = daten.kontakte.length;
  document.getElementById('zaehler').textContent =
    suche || filter ? `${treffer.length} von ${gesamt} Kontakten` : `${gesamt} Kontakte`;
}

// ---------- Details rechts ----------
function zeigeDetails() {
  const bereich = document.getElementById('details');
  const k = daten.kontakte.find(x => x.id === aktiveId);

  if (!k) {
    bereich.innerHTML = '<p class="hinweis">Wähle links einen Kontakt aus oder lege einen neuen an.</p>';
    return;
  }

  const notizen = [...(k.notizen || [])].reverse().map(n => `
    <div class="notiz"><span class="datum">${datumText(n.datum)}</span>${sicher(n.text)}</div>
  `).join('') || '<p class="hinweis">Noch keine Notizen.</p>';

  bereich.innerHTML = `
    <form id="kontakt-form" class="formular">
      <label class="breit">Name *<input name="name" required value="${sicher(k.name)}"></label>
      <label class="breit">Firma<input name="firma" value="${sicher(k.firma)}"></label>
      <label class="breit">Straße und Hausnummer<input name="strasse" value="${sicher(k.strasse)}"></label>
      <label>PLZ<input name="plz" inputmode="numeric" value="${sicher(k.plz)}"></label>
      <label>Ort<input name="ort" value="${sicher(k.ort)}"></label>
      <label>Telefon<input name="telefon" type="tel" value="${sicher(k.telefon)}"></label>
      <label>E-Mail<input name="email" value="${sicher(k.email)}"></label>
      <label>Kategorie<select name="kategorie">
        <option value="">– keine –</option>
        ${KATEGORIEN.map(x => `<option${x === k.kategorie ? ' selected' : ''}>${x}</option>`).join('')}
      </select></label>
      <label>Woher kommt der Kontakt?<input name="quelle" list="quellen-liste" value="${sicher(k.quelle)}" placeholder="z. B. Empfehlung"></label>
      <datalist id="quellen-liste">${QUELLEN.map(q => `<option value="${q}">`).join('')}</datalist>
      <p class="hinweis breit klein-text">Nur der Name ist Pflicht. Alles andere kann leer bleiben.</p>
      ${kontaktLinksHtml(k)}
      <div class="zeile breit">
        <button class="knopf" type="submit">Speichern</button>
      </div>
    </form>

    <div class="notizen">
      <h3>Notizen</h3>
      <form id="notiz-form">
        <textarea name="text" placeholder="Was wurde besprochen? Was ist wichtig?" required></textarea>
        <div class="zeile"><button class="knopf" type="submit">Notiz hinzufügen</button></div>
      </form>
      ${notizen}
    </div>

    <div class="notizen" id="kontakt-aufgaben"></div>

    <div class="notizen" id="kontakt-dokumente"></div>

    <div class="notizen" id="kontakt-datenschutz"></div>`;

  // Wiedervorlagen dieses Kontakts (kommt aus aufgaben.js)
  if (typeof zeigeKontaktAufgaben === 'function') zeigeKontaktAufgaben(k);
  // PDFs dieses Kontakts (kommt aus dokumente.js)
  if (typeof zeigeKontaktDokumente === 'function') zeigeKontaktDokumente(k);
  // Datenschutz: Auskunft und Löschen (kommt aus datenschutz.js)
  if (typeof zeigeKontaktDatenschutz === 'function') zeigeKontaktDatenschutz(k);

  document.getElementById('kontakt-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    KONTAKT_FELDER.forEach(feld => k[feld] = (f.get(feld) || '').trim());
    speichern();
    zeigeListe();
    zeigeDetails();   // damit die Links (Anrufen, E-Mail, Karte) zu den neuen Angaben passen
  });

  document.getElementById('notiz-form').addEventListener('submit', e => {
    e.preventDefault();
    const text = new FormData(e.target).get('text').trim();
    if (!text) return;
    k.notizen = k.notizen || [];
    k.notizen.push({ datum: new Date().toISOString(), text });
    speichern();
    zeigeDetails();
  });
}

// ---------- Knöpfe oben und links ----------
document.getElementById('crm-name').textContent = CRM_NAME;
document.title = CRM_NAME;

document.getElementById('suche').addEventListener('input', zeigeListe);
document.getElementById('kategorie-filter').innerHTML =
  '<option value="">Alle Kategorien</option>' + KATEGORIEN.map(x => `<option>${x}</option>`).join('');
document.getElementById('kategorie-filter').addEventListener('change', zeigeListe);

document.getElementById('kontaktliste').addEventListener('click', e => {
  const li = e.target.closest('li');
  if (!li) return;
  aktiveId = li.dataset.id;
  zeigeListe();
  zeigeDetails();
});

document.getElementById('btn-neu').addEventListener('click', () => {
  const k = { id: neueId(), name: 'Neuer Kontakt', notizen: [] };
  KONTAKT_FELDER.forEach(feld => { if (feld !== 'name') k[feld] = ''; });
  daten.kontakte.push(k);
  aktiveId = k.id;
  speichern();
  zeigeListe();
  zeigeDetails();
  document.querySelector('#kontakt-form input[name="name"]').select();
});

document.getElementById('btn-sichern').addEventListener('click', async () => {
  // PDFs mit in die Sicherung packen (kommt aus dokumente.js)
  const dateien = typeof dateienFuerSicherung === 'function' ? await dateienFuerSicherung() : {};
  const blob = new Blob([JSON.stringify({ ...daten, dateien }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `crm-sicherung-${new Date().toISOString().slice(0, 10)}.json`;
  if (typeof sicherungErledigt === 'function') sicherungErledigt();
  a.click();
  if (typeof backupHinweisZeigen === 'function') backupHinweisZeigen(a.download);
  URL.revokeObjectURL(a.href);
});

document.getElementById('datei-laden').addEventListener('change', async e => {
  const datei = e.target.files[0];
  if (!datei) return;
  try {
    const neu = JSON.parse(await datei.text());
    if (!Array.isArray(neu.kontakte)) throw new Error('falsches Format');
    if (!confirm('Die jetzigen Daten werden durch die Sicherung ersetzt. Weiter?')) return;
    if (typeof dateienAusSicherung === 'function') await dateienAusSicherung(neu.dateien || {});
    delete neu.dateien;
    daten = vervollstaendigen(neu);
    aktiveId = null;
    speichern();
    // Die Daten entsprechen jetzt genau einer Sicherung
    if (typeof sicherungErledigt === 'function') sicherungErledigt();
    allesNeuZeigen();
  } catch {
    alert('Diese Datei ist keine gültige CRM-Sicherung.');
  } finally {
    e.target.value = '';
  }
});

// Erfundene Testdaten zum Ausprobieren und Vorführen
document.getElementById('btn-beispiel').addEventListener('click', () => {
  if (daten.kontakte.length && !confirm('Es gibt schon Kontakte. Beispieldaten trotzdem dazunehmen?')) return;
  const jetzt = Date.now();
  const tag = 86400000;
  const beispiele = [
    ['Erika Musterfrau', 'Blumen Musterfrau', 'Musterstadt', '0123 456780', 'erika@beispiel.de', 'Möchte ein Angebot für die Website.'],
    ['Max Mustermann', 'Malerbetrieb Mustermann', 'Beispieldorf', '0123 456781', 'max@beispiel.de', 'Rückruf nächste Woche vereinbart.'],
    ['Lena Probe', 'Café Probe', 'Testheim', '0123 456782', 'lena@beispiel.de', 'Interesse an Online-Terminbuchung.'],
  ];
  const chancen = [
    ['Neue Website', 2400, 'angebot'],
    ['Fassade Bürohaus', 8000, 'kontakt'],
    ['Online-Terminbuchung', 600, 'neu'],
  ];
  beispiele.forEach(([name, firma, ort, telefon, email, notiz], i) => {
    const kontaktId = neueId();
    const [strasse, plz, kategorie, quelle] = [
      ['Musterweg 1', '12345', 'Kunde', 'Empfehlung'],
      ['Beispielstraße 7', '23456', 'Interessent', 'Messe'],
      ['', '', 'Interessent', 'Website'],
    ][i];
    daten.kontakte.push({
      id: kontaktId, name, firma, strasse, plz, ort, telefon, email, kategorie, quelle,
      notizen: [{ datum: new Date(jetzt - (i + 1) * tag).toISOString(), text: notiz }],
    });
    const [titel, wert, stufe] = chancen[i];
    daten.chancen.push({ id: neueId(), titel, wert, stufe, kontaktId });
    // Beispiel-Aufgaben: eine überfällig, eine heute, eine in 3 Tagen
    const [aufgabe, inTagen] = [['Angebot nachfassen', -1], ['Rückruf wegen Termin', 0], ['Fotos vom Café anfragen', 3]][i];
    daten.aufgaben.push({ id: neueId(), text: aufgabe, faellig: tagText(inTagen), kontaktId, erledigt: false });
  });
  // Zwei Beispiel-Verkäufe: einer vor 2 Tagen, einer vor 9 Tagen
  const [erika, max] = daten.kontakte.slice(-3);
  daten.chancen.push({ id: neueId(), titel: 'Visitenkarten', wert: 300, stufe: 'gewonnen', gewonnenAm: tagText(-2), kontaktId: erika.id });
  daten.chancen.push({ id: neueId(), titel: 'Flyer Frühjahr', wert: 450, stufe: 'gewonnen', gewonnenAm: tagText(-9), kontaktId: max.id });
  speichern();
  allesNeuZeigen();
});

// ---------- Reiter: zwischen Kontakte und Pipeline wechseln ----------
document.querySelectorAll('.reiter-knopf').forEach(knopf => {
  knopf.addEventListener('click', () => {
    document.querySelectorAll('.reiter-knopf').forEach(k => k.classList.toggle('aktiv', k === knopf));
    document.querySelectorAll('.ansicht').forEach(a => {
      a.hidden = a.id !== 'ansicht-' + knopf.dataset.ansicht;
    });
    allesNeuZeigen();
  });
});

zeigeListe();
