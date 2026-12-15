/* Kleines CRM – Baustein 2: Pipeline-Board
   Jede Karte ist eine Verkaufschance (z. B. "Neue Website für Café Probe").
   Sie wandert von links nach rechts durch die Stufen.
   Nutzt "daten", "speichern", "sicher" und "neueId" aus crm.js.
*/

// Die Stufen des Boards. Namen hier ändern, wenn eine Kundin andere braucht.
const STUFEN = [
  { id: 'neu',      name: 'Neu' },
  { id: 'kontakt',  name: 'Im Gespräch' },
  { id: 'angebot',  name: 'Angebot geschickt' },
  { id: 'gewonnen', name: 'Gewonnen' },
  { id: 'verloren', name: 'Verloren' },
];

let bearbeiteteId = null;

// Setzt die Stufe und merkt sich, wann eine Chance gewonnen wurde.
// (Wichtig für Fragen wie "Wie viele Verkäufe hatte ich letzte Woche?")
function stufeSetzen(chance, stufe, datum) {
  chance.stufe = stufe;
  if (stufe === 'gewonnen') chance.gewonnenAm = datum || chance.gewonnenAm || tagText(0);
  else delete chance.gewonnenAm;
}   // Welche Karte ist gerade im Bearbeiten-Fenster offen?

// Ganze Beträge ohne Cent (2.400 €), sonst centgenau (99,50 €)
function euro(betrag) {
  const zahl = Number(betrag) || 0;
  const cent = Number.isInteger(zahl) ? 0 : 2;
  return zahl.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', minimumFractionDigits: cent, maximumFractionDigits: cent });
}

function kontaktName(id) {
  const k = daten.kontakte.find(x => x.id === id);
  return k ? [k.name, k.firma].filter(Boolean).join(' · ') : '';
}

// ---------- Board zeichnen ----------
function zeigeBoard() {
  const board = document.getElementById('board');
  board.innerHTML = STUFEN.map(stufe => {
    const karten = daten.chancen.filter(c => c.stufe === stufe.id);
    const summe = karten.reduce((s, c) => s + (Number(c.wert) || 0), 0);
    return `
      <section class="stufe ${stufe.id}" data-stufe="${stufe.id}">
        <h3>${sicher(stufe.name)}</h3>
        <p class="summe">${karten.length} · ${euro(summe)}</p>
        ${karten.map(c => `
          <div class="karte" draggable="true" data-id="${c.id}">
            <div class="titel">${sicher(c.titel)}</div>
            <div class="klein">${sicher(kontaktName(c.kontaktId)) || 'ohne Kontakt'}</div>
            <div class="klein">${euro(c.wert)}${c.gewonnenAm ? ' · ' + datumKurz(c.gewonnenAm) : ''}</div>
          </div>`).join('')}
      </section>`;
  }).join('');
}

// ---------- Ziehen und Ablegen ----------
const board = document.getElementById('board');

board.addEventListener('dragstart', e => {
  const karte = e.target.closest('.karte');
  if (karte) e.dataTransfer.setData('text/plain', karte.dataset.id);
});

board.addEventListener('dragover', e => {
  const spalte = e.target.closest('.stufe');
  if (!spalte) return;
  e.preventDefault();   // erlaubt das Ablegen
  board.querySelectorAll('.drueber').forEach(s => s !== spalte && s.classList.remove('drueber'));
  spalte.classList.add('drueber');
});

board.addEventListener('dragleave', e => {
  const spalte = e.target.closest('.stufe');
  if (spalte && !spalte.contains(e.relatedTarget)) spalte.classList.remove('drueber');
});

board.addEventListener('drop', e => {
  const spalte = e.target.closest('.stufe');
  if (!spalte) return;
  e.preventDefault();
  const chance = daten.chancen.find(c => c.id === e.dataTransfer.getData('text/plain'));
  if (chance && chance.stufe !== spalte.dataset.stufe) {
    stufeSetzen(chance, spalte.dataset.stufe);
    speichern();
  }
  zeigeBoard();
});

// ---------- Bearbeiten-Fenster ----------
const dialog = document.getElementById('auftrag-dialog');
const form = document.getElementById('auftrag-form');

function oeffneDialog(chance) {
  bearbeiteteId = chance ? chance.id : null;

  const kontakte = [...daten.kontakte].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  form.kontaktId.innerHTML = '<option value="">– kein Kontakt –</option>' +
    kontakte.map(k => `<option value="${k.id}">${sicher(kontaktName(k.id))}</option>`).join('');
  form.stufe.innerHTML = STUFEN.map(s => `<option value="${s.id}">${sicher(s.name)}</option>`).join('');

  form.titel.value = chance?.titel || '';
  form.kontaktId.value = chance?.kontaktId || '';
  form.wert.value = chance?.wert ?? '';
  form.stufe.value = chance?.stufe || 'neu';
  form.gewonnenAm.value = chance?.gewonnenAm || '';
  document.getElementById('btn-auftrag-loeschen').hidden = !chance;

  dialog.showModal();
  form.titel.focus();
}

board.addEventListener('click', e => {
  const karte = e.target.closest('.karte');
  if (karte) oeffneDialog(daten.chancen.find(c => c.id === karte.dataset.id));
});

document.getElementById('btn-neuer-auftrag').addEventListener('click', () => oeffneDialog(null));

dialog.addEventListener('close', () => {
  const aktion = dialog.returnValue;
  dialog.returnValue = '';

  if (aktion === 'speichern') {
    const werte = {
      titel: form.titel.value.trim(),
      kontaktId: form.kontaktId.value,
      wert: form.wert.value === '' ? 0 : Number(form.wert.value),
    };
    let chance = daten.chancen.find(c => c.id === bearbeiteteId);
    if (chance) Object.assign(chance, werte);
    else daten.chancen.push(chance = { id: neueId(), ...werte });
    stufeSetzen(chance, form.stufe.value, form.gewonnenAm.value);
    speichern();
  }

  if (aktion === 'loeschen') {
    const c = daten.chancen.find(x => x.id === bearbeiteteId);
    if (c && confirm(`"${c.titel}" wirklich löschen?`)) {
      daten.chancen = daten.chancen.filter(x => x.id !== c.id);
      speichern();
    }
  }

  bearbeiteteId = null;
  zeigeBoard();
});

zeigeBoard();
