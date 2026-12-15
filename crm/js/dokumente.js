/* Kleines CRM – Dokumente: PDFs (Angebote, Rechnungen …) beim Kontakt ablegen
   - Die Angaben (Name, Art, Datum) stehen wie alles andere in "daten.dokumente".
   - Die Dateien selbst sind zu groß für den normalen Speicher. Sie liegen darum
     im großen Datei-Speicher des Browsers (IndexedDB).
   - Achtung: Das ist eine Kopie fürs Nachschlagen. Rechnungen weiter ordentlich
     aufbewahren (Buchhaltung / Finanzamt).
*/

const DOKUMENT_ARTEN = ['Angebot', 'Rechnung', 'Auftrag', 'Vertrag', 'Sonstiges'];
const MAX_GROESSE_MB = 20;

// ---------- Datei-Speicher (IndexedDB) ----------
let dbVersprechen = null;

function dateiDb() {
  if (!dbVersprechen) {
    dbVersprechen = new Promise((ok, fehler) => {
      const anfrage = indexedDB.open(SPEICHER + '-dateien', 1);
      anfrage.onupgradeneeded = () => anfrage.result.createObjectStore('dateien');
      anfrage.onsuccess = () => ok(anfrage.result);
      anfrage.onerror = () => fehler(anfrage.error);
    });
  }
  return dbVersprechen;
}

// Kleine Hilfe: eine Aktion im Datei-Speicher ausführen und auf das Ergebnis warten
async function dateiAktion(modus, aktion) {
  const db = await dateiDb();
  return new Promise((ok, fehler) => {
    const tx = db.transaction('dateien', modus);
    const anfrage = aktion(tx.objectStore('dateien'));
    tx.oncomplete = () => ok(anfrage?.result);
    tx.onerror = () => fehler(tx.error);
  });
}

const dateiHolen    = id => dateiAktion('readonly',  s => s.get(id));
const dateiAblegen  = (id, blob) => dateiAktion('readwrite', s => s.put(blob, id));
const dateiEntfernen = id => dateiAktion('readwrite', s => s.delete(id));

function groesseText(bytes) {
  return bytes > 1048576 ? (bytes / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
}

// ---------- Dokumente hinzufügen, öffnen, löschen ----------
async function dokumenteHinzufuegen(k, dateien, art) {
  let abgelehnt = [];
  for (const datei of dateien) {
    if (datei.type !== 'application/pdf' && !/\.pdf$/i.test(datei.name)) { abgelehnt.push(`${datei.name} (kein PDF)`); continue; }
    if (datei.size > MAX_GROESSE_MB * 1048576) { abgelehnt.push(`${datei.name} (größer als ${MAX_GROESSE_MB} MB)`); continue; }
    const id = neueId();
    try {
      await dateiAblegen(id, datei);
    } catch {
      abgelehnt.push(`${datei.name} (Speicher voll?)`);
      continue;
    }
    daten.dokumente.push({ id, kontaktId: k.id, name: datei.name, art, datum: new Date().toISOString(), groesse: datei.size });
  }
  speichern();
  zeigeKontaktDokumente(k);
  if (abgelehnt.length) alert('Nicht übernommen:\n' + abgelehnt.join('\n'));
}

async function dokumentOeffnen(id) {
  const blob = await dateiHolen(id);
  if (!blob) { alert('Die Datei wurde nicht gefunden. Vielleicht wurde der Browser-Speicher geleert?'); return; }
  const pdf = new Blob([blob], { type: 'application/pdf' });
  window.open(URL.createObjectURL(pdf), '_blank');
}

async function dokumentLoeschen(id) {
  await dateiEntfernen(id);
  daten.dokumente = daten.dokumente.filter(d => d.id !== id);
  speichern();
}

// Wird aufgerufen, wenn ein ganzer Kontakt gelöscht wird
async function dokumenteVonKontaktLoeschen(kontaktId) {
  for (const d of daten.dokumente.filter(x => x.kontaktId === kontaktId)) await dokumentLoeschen(d.id);
}

// ---------- Bereich "Dokumente" beim Kontakt ----------
function zeigeKontaktDokumente(k) {
  const bereich = document.getElementById('kontakt-dokumente');
  if (!bereich) return;
  const liste = daten.dokumente.filter(d => d.kontaktId === k.id).sort((a, b) => b.datum.localeCompare(a.datum));

  bereich.innerHTML = `
    <h3>Dokumente</h3>
    <div class="ablage" id="ablage">
      <span>📄 PDF hier hineinziehen oder</span>
      <label class="knopf leise">Datei auswählen<input type="file" accept="application/pdf,.pdf" multiple hidden id="dok-datei"></label>
      <span>als</span>
      <select id="dok-art">${DOKUMENT_ARTEN.map(a => `<option>${a}</option>`).join('')}</select>
    </div>
    ${liste.map(d => `
      <div class="dokument" data-id="${d.id}">
        <span class="marke ${d.art.toLowerCase()}">${sicher(d.art)}</span>
        <div class="inhalt">
          <div class="name">${sicher(d.name)}</div>
          <div class="klein">${datumText(d.datum)} · ${groesseText(d.groesse)}</div>
        </div>
        <button class="knopf leise" data-aktion="oeffnen">Öffnen</button>
        <button class="weg" data-aktion="loeschen" title="Dokument löschen">✕</button>
      </div>`).join('') || '<p class="hinweis">Noch keine Dokumente.</p>'}`;

  const ablage = document.getElementById('ablage');
  const art = () => document.getElementById('dok-art').value;

  document.getElementById('dok-datei').addEventListener('change', e => {
    dokumenteHinzufuegen(k, [...e.target.files], art());
  });
  ablage.addEventListener('dragover', e => { e.preventDefault(); ablage.classList.add('drueber'); });
  ablage.addEventListener('dragleave', () => ablage.classList.remove('drueber'));
  ablage.addEventListener('drop', e => {
    e.preventDefault();
    ablage.classList.remove('drueber');
    dokumenteHinzufuegen(k, [...e.dataTransfer.files], art());
  });

  bereich.querySelectorAll('.dokument').forEach(zeile => {
    const d = daten.dokumente.find(x => x.id === zeile.dataset.id);
    zeile.querySelector('[data-aktion="oeffnen"]').addEventListener('click', () => dokumentOeffnen(d.id));
    zeile.querySelector('[data-aktion="loeschen"]').addEventListener('click', async () => {
      if (!confirm(`"${d.name}" löschen?`)) return;
      await dokumentLoeschen(d.id);
      zeigeKontaktDokumente(k);
    });
  });
}

// Wenn eine Datei versehentlich neben das Ablage-Feld fällt: nicht im Browser öffnen
window.addEventListener('dragover', e => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault(); });
window.addEventListener('drop', e => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault(); });

// ---------- Sicherung: PDFs mit einpacken und wiederherstellen ----------
function blobAlsText(blob) {
  return new Promise(ok => {
    const leser = new FileReader();
    leser.onload = () => ok(leser.result);   // "data:application/pdf;base64,…"
    leser.readAsDataURL(blob);
  });
}

async function dateienFuerSicherung() {
  const ergebnis = {};
  for (const d of daten.dokumente) {
    const blob = await dateiHolen(d.id);
    if (blob) ergebnis[d.id] = await blobAlsText(blob);
  }
  return ergebnis;
}

async function dateienAusSicherung(dateien) {
  await dateiAktion('readwrite', s => s.clear());
  for (const [id, text] of Object.entries(dateien)) {
    const blob = await (await fetch(text)).blob();
    await dateiAblegen(id, blob);
  }
}
