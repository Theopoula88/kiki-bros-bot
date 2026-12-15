/* Kleines CRM – Sicherungs-Erinnerung
   Die Daten liegen nur im Browser. Wird der Browser-Speicher geleert oder geht
   der Computer kaputt, sind sie weg. Darum erinnert das CRM ans Sichern:
   Gibt es Änderungen, die seit mehr als ERINNERN_NACH_TAGEN Tagen nicht gesichert
   wurden, erscheint oben ein gelber Hinweis.
*/

const ERINNERN_NACH_TAGEN = 7;   // nach wie vielen Tagen erinnern? (hier änderbar)

// Diese drei Zeitpunkte liegen getrennt von den Daten im Browser
const S_LETZTE = SPEICHER + '-letzte-sicherung';   // wann zuletzt gesichert
const S_OFFEN  = SPEICHER + '-ungesichert-seit';   // erste Änderung nach der letzten Sicherung
const S_PAUSE  = SPEICHER + '-erinnerung-pause';   // "Morgen erinnern" gedrückt bis …

const TAG_MS = 86400000;

function zeitpunkt(schluessel) {
  const wert = Number(localStorage.getItem(schluessel));
  return wert > 0 ? wert : null;
}

// Wird bei jedem Speichern aufgerufen (aus crm.js)
function aenderungMerken() {
  if (!zeitpunkt(S_OFFEN)) localStorage.setItem(S_OFFEN, Date.now());
}

// Wird nach "Sicherung speichern" und "Sicherung laden" aufgerufen
function sicherungErledigt() {
  localStorage.setItem(S_LETZTE, Date.now());
  localStorage.removeItem(S_OFFEN);
  localStorage.removeItem(S_PAUSE);
  erinnerungPruefen();
}

function tageText(ms) {
  const tage = Math.floor((Date.now() - ms) / TAG_MS);
  return tage === 0 ? 'heute' : tage === 1 ? 'gestern' : `vor ${tage} Tagen`;
}

function erinnerungPruefen() {
  const kasten = document.getElementById('sicherungs-erinnerung');
  const offenSeit = zeitpunkt(S_OFFEN);
  const letzte = zeitpunkt(S_LETZTE);
  const pauseBis = zeitpunkt(S_PAUSE);
  const hatDaten = daten.kontakte.length || daten.chancen.length || daten.aufgaben.length;

  const zuLange = offenSeit && Date.now() - offenSeit > ERINNERN_NACH_TAGEN * TAG_MS;
  const pausiert = pauseBis && Date.now() < pauseBis;

  if (!hatDaten || !zuLange || pausiert) {
    kasten.hidden = true;
    return;
  }

  document.getElementById('erinnerung-text').innerHTML = letzte
    ? `⚠️ <strong>Letzte Sicherung ${tageText(letzte)}.</strong> Seitdem gibt es Änderungen. Bitte jetzt sichern, damit nichts verloren geht.`
    : `⚠️ <strong>Es wurde noch nie gesichert.</strong> Die Daten liegen nur in diesem Browser. Bitte jetzt eine Sicherung speichern.`;
  kasten.hidden = false;
}

document.getElementById('btn-jetzt-sichern').addEventListener('click', () => {
  document.getElementById('btn-sichern').click();   // derselbe Weg wie oben "Sicherung speichern"
});

document.getElementById('btn-spaeter').addEventListener('click', () => {
  localStorage.setItem(S_PAUSE, Date.now() + TAG_MS);
  erinnerungPruefen();
});

// ---------- Hinweis nach dem Sichern: Backup an einem zweiten Ort ----------
function backupHinweisZeigen(dateiname) {
  document.getElementById('hinweis-text').innerHTML =
    `✅ <strong>Sicherung gespeichert:</strong> „${sicher(dateiname)}“ liegt jetzt im Ordner <em>Downloads</em>.<br>` +
    `<strong>Tipp für ein echtes Backup:</strong> Kopiere die Datei zusätzlich an einen zweiten Ort, ` +
    `z. B. auf einen USB-Stick oder in deine Cloud. Dann sind die Daten auch sicher, wenn der Computer kaputtgeht.`;
  document.getElementById('sicherungs-hinweis').hidden = false;
}

document.getElementById('btn-hinweis-ok').addEventListener('click', () => {
  document.getElementById('sicherungs-hinweis').hidden = true;
});

erinnerungPruefen();
