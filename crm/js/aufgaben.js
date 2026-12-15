/* Kleines CRM – Baustein 3: Aufgaben und Wiedervorlagen
   Eine Aufgabe hat einen Text, ein Fälligkeitsdatum und (wenn man will)
   einen Kontakt. Eine "Wiedervorlage" ist einfach eine Aufgabe mit Datum
   und Kontakt, z. B. "Erika Musterfrau am Freitag anrufen".
   Nutzt "daten", "speichern", "sicher", "neueId" und "kontaktName" aus den anderen Dateien.
*/

// In welche Gruppe gehört eine Aufgabe?
function gruppeVon(a) {
  if (a.erledigt) return 'erledigt';
  if (!a.faellig) return 'ohne';
  const heute = tagText(0);
  if (a.faellig < heute) return 'ueberfaellig';
  if (a.faellig === heute) return 'heute';
  return 'spaeter';
}

const GRUPPEN = [
  { id: 'ueberfaellig', name: 'Überfällig' },
  { id: 'heute',        name: 'Heute' },
  { id: 'spaeter',      name: 'Demnächst' },
  { id: 'ohne',         name: 'Ohne Datum' },
  { id: 'erledigt',     name: 'Erledigt' },
];

// Eine Zeile in der Liste. "mitKontakt" = Kontaktname anzeigen?
function aufgabeHtml(a, mitKontakt = true) {
  const gruppe = gruppeVon(a);
  const unten = [
    a.faellig ? datumKurz(a.faellig) : '',
    mitKontakt ? kontaktName(a.kontaktId) : '',
  ].filter(Boolean).join(' · ');
  return `
    <div class="aufgabe ${gruppe}${a.erledigt ? ' erledigt' : ''}" data-id="${a.id}">
      <input type="checkbox" ${a.erledigt ? 'checked' : ''} title="Erledigt">
      <div class="inhalt">
        <div class="text">${sicher(a.text)}</div>
        ${unten ? `<div class="klein">${sicher(unten)}</div>` : ''}
      </div>
      <button class="weg" title="Aufgabe löschen">✕</button>
    </div>`;
}

function sortiert(liste) {
  // Erst nach Datum (ohne Datum ans Ende), dann nach Text
  return [...liste].sort((a, b) =>
    (a.faellig || '9999').localeCompare(b.faellig || '9999') || a.text.localeCompare(b.text, 'de'));
}

// Rote Zahl am Reiter: überfällig + heute
function zeigeFaelligZahl() {
  const anzahl = daten.aufgaben.filter(a => ['ueberfaellig', 'heute'].includes(gruppeVon(a))).length;
  const zahl = document.getElementById('faellig-zahl');
  zahl.textContent = anzahl;
  zahl.hidden = anzahl === 0;
}

// ---------- Reiter "Aufgaben" ----------
function zeigeAufgaben() {
  // Kontakt-Auswahl im Formular auffüllen (Auswahl merken)
  const auswahl = document.querySelector('#aufgabe-form select[name="kontaktId"]');
  const vorher = auswahl.value;
  auswahl.innerHTML = '<option value="">– kein Kontakt –</option>' +
    [...daten.kontakte].sort((a, b) => a.name.localeCompare(b.name, 'de'))
      .map(k => `<option value="${k.id}">${sicher(kontaktName(k.id))}</option>`).join('');
  auswahl.value = vorher;

  const liste = document.getElementById('aufgabenliste');
  if (!daten.aufgaben.length) {
    liste.innerHTML = '<p class="hinweis">Noch keine Aufgaben.</p>';
  } else {
    liste.innerHTML = GRUPPEN.map(g => {
      const drin = sortiert(daten.aufgaben.filter(a => gruppeVon(a) === g.id));
      if (!drin.length) return '';
      return `<h3 class="gruppe ${g.id}">${g.name} (${drin.length})</h3>` + drin.map(a => aufgabeHtml(a)).join('');
    }).join('');
  }
  zeigeFaelligZahl();
}

document.getElementById('aufgabe-form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  const text = f.text.value.trim();
  if (!text) return;
  daten.aufgaben.push({ id: neueId(), text, faellig: f.faellig.value, kontaktId: f.kontaktId.value, erledigt: false });
  speichern();
  f.text.value = '';
  f.faellig.value = '';
  zeigeAufgaben();
  f.text.focus();
});

// Abhaken und Löschen funktioniert überall gleich (Reiter und Kontakt-Details)
document.addEventListener('click', e => {
  const zeile = e.target.closest('.aufgabe');
  if (!zeile) return;
  const a = daten.aufgaben.find(x => x.id === zeile.dataset.id);
  if (!a) return;

  if (e.target.matches('input[type="checkbox"]')) {
    a.erledigt = e.target.checked;
  } else if (e.target.matches('.weg')) {
    if (!confirm(`Aufgabe "${a.text}" löschen?`)) return;
    daten.aufgaben = daten.aufgaben.filter(x => x.id !== a.id);
  } else {
    return;
  }
  speichern();
  zeigeAufgaben();
  const k = daten.kontakte.find(x => x.id === aktiveId);
  if (k) zeigeKontaktAufgaben(k);
});

// ---------- Wiedervorlagen direkt beim Kontakt ----------
function zeigeKontaktAufgaben(k) {
  const bereich = document.getElementById('kontakt-aufgaben');
  if (!bereich) return;
  const offen = sortiert(daten.aufgaben.filter(a => a.kontaktId === k.id && !a.erledigt));

  bereich.innerHTML = `
    <h3>Wiedervorlagen</h3>
    <form id="wiedervorlage-form" class="wiedervorlage-neu">
      <input name="text" required placeholder="z. B. Nachfragen wegen Angebot">
      <input name="faellig" type="date" required value="${tagText(7)}" title="Wann?">
      <button class="knopf" type="submit">Vormerken</button>
    </form>
    ${offen.map(a => aufgabeHtml(a, false)).join('') || '<p class="hinweis">Nichts vorgemerkt.</p>'}`;

  document.getElementById('wiedervorlage-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    daten.aufgaben.push({ id: neueId(), text: f.text.value.trim(), faellig: f.faellig.value, kontaktId: k.id, erledigt: false });
    speichern();
    zeigeKontaktAufgaben(k);
    zeigeFaelligZahl();
  });
}

zeigeAufgaben();
