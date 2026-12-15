/* Kleines CRM – Assistent (ohne KI)
   Beantwortet feste Fragen direkt aus den eigenen Daten.
   Er erkennt Schlüsselwörter (z. B. "Verkäufe", "letzte Woche") und rechnet dann nach.
   Nichts wird ins Internet geschickt, es entstehen keine Kosten.
   Nutzt Daten und Hilfsfunktionen aus crm.js, pipeline.js und aufgaben.js.
*/

const VORSCHLAEGE = [
  'Verkäufe letzte Woche',
  'Was ist heute fällig?',
  'Was ist offen?',
  'Überblick',
  'Hilfe',
];

// ---------- Zeitraum aus der Frage lesen ----------
function zeitraum(frage) {
  const tag = n => tagText(n);
  const heute = new Date();
  const wochentag = (heute.getDay() + 6) % 7;           // Montag = 0 … Sonntag = 6
  const monatsAnfang = (versatz) => {
    const d = new Date(heute.getFullYear(), heute.getMonth() + versatz, 1);
    return Math.round((d - new Date(heute.getFullYear(), heute.getMonth(), heute.getDate())) / 86400000);
  };

  if (/vorgestern/.test(frage)) return { von: tag(-2), bis: tag(-2), name: 'vorgestern' };
  if (/gestern/.test(frage))    return { von: tag(-1), bis: tag(-1), name: 'gestern' };
  if (/heute/.test(frage))      return { von: tag(0),  bis: tag(0),  name: 'heute' };
  if (/(letzte|letzten|vergangene|vergangenen|vorige|vorigen) woche/.test(frage))
    return { von: tag(-wochentag - 7), bis: tag(-wochentag - 1), name: 'letzte Woche' };
  if (/(diese|dieser|diesen) woche/.test(frage))
    return { von: tag(-wochentag), bis: tag(0), name: 'diese Woche' };
  if (/(letzte|letzten|vergangene|vergangenen|vorige|vorigen) monat/.test(frage))
    return { von: tag(monatsAnfang(-1)), bis: tag(monatsAnfang(0) - 1), name: 'letzten Monat' };
  if (/(diese|dieser|diesen) monat/.test(frage))
    return { von: tag(monatsAnfang(0)), bis: tag(0), name: 'diesen Monat' };
  if (/(letzte|letzten|vergangene|vergangenen|vorige|vorigen)s? jahr/.test(frage)) {
    const j = heute.getFullYear() - 1;
    return { von: `${j}-01-01`, bis: `${j}-12-31`, name: `im Jahr ${j}` };
  }
  if (/(dieses|diesem) jahr/.test(frage))
    return { von: `${heute.getFullYear()}-01-01`, bis: tag(0), name: 'dieses Jahr' };
  return null;
}

function liste(eintraege) {
  return eintraege.length ? '<ul>' + eintraege.map(e => `<li>${e}</li>`).join('') + '</ul>' : '';
}

function chanceZeile(c) {
  const wer = kontaktName(c.kontaktId);
  return `${sicher(c.titel)}${wer ? ' (' + sicher(wer) + ')' : ''}: ${euro(c.wert)}`;
}

// ---------- Die einzelnen Antworten ----------
function antwortVerkaeufe(frage) {
  const z = zeitraum(frage);
  const gewonnen = daten.chancen.filter(c => c.stufe === 'gewonnen' &&
    (!z || (c.gewonnenAm && c.gewonnenAm >= z.von && c.gewonnenAm <= z.bis)));
  const summe = gewonnen.reduce((s, c) => s + (Number(c.wert) || 0), 0);
  const wann = z ? z.name : 'insgesamt';
  if (!gewonnen.length) return `Keine Verkäufe ${wann}.`;
  const zeitText = z && z.von !== z.bis ? ` (${datumKurz(z.von)} bis ${datumKurz(z.bis)})` : '';
  return `${wann[0].toUpperCase() + wann.slice(1)}${zeitText}: <strong>${gewonnen.length} ${gewonnen.length === 1 ? 'Verkauf' : 'Verkäufe'}</strong>, zusammen <strong>${euro(summe)}</strong>.` +
    liste(gewonnen.sort((a, b) => (a.gewonnenAm || '').localeCompare(b.gewonnenAm || '')).map(chanceZeile));
}

function antwortVerloren(frage) {
  const verloren = daten.chancen.filter(c => c.stufe === 'verloren');
  if (!verloren.length) return 'Keine verlorenen Chancen. 👍';
  return `${verloren.length} verlorene ${verloren.length === 1 ? 'Chance' : 'Chancen'}:` + liste(verloren.map(chanceZeile));
}

function antwortFaellig() {
  const faellig = sortiert(daten.aufgaben.filter(a => ['ueberfaellig', 'heute'].includes(gruppeVon(a))));
  if (!faellig.length) return 'Heute ist nichts fällig. 🙂';
  return `${faellig.length} ${faellig.length === 1 ? 'Aufgabe ist' : 'Aufgaben sind'} heute fällig oder überfällig:` +
    liste(faellig.map(a => {
      const wer = kontaktName(a.kontaktId);
      const zuSpaet = gruppeVon(a) === 'ueberfaellig' ? ' <strong>(überfällig)</strong>' : '';
      return `${sicher(a.text)}${wer ? ' – ' + sicher(wer) : ''}${zuSpaet}`;
    }));
}

function antwortOffen() {
  const offen = daten.chancen.filter(c => !['gewonnen', 'verloren'].includes(c.stufe));
  if (!offen.length) return 'Gerade sind keine Chancen offen.';
  const summe = offen.reduce((s, c) => s + (Number(c.wert) || 0), 0);
  const proStufe = STUFEN.filter(s => !['gewonnen', 'verloren'].includes(s.id)).map(s => {
    const drin = offen.filter(c => c.stufe === s.id);
    return drin.length ? `${s.name}: ${drin.length} (${euro(drin.reduce((x, c) => x + (Number(c.wert) || 0), 0))})` : '';
  }).filter(Boolean);
  return `<strong>${offen.length} offene Chancen</strong> im Wert von <strong>${euro(summe)}</strong>.` + liste(proStufe);
}

function antwortUeberblick() {
  return [
    `👥 ${daten.kontakte.length} Kontakte`,
    antwortOffen(),
    antwortVerkaeufe('diesen monat'),
    antwortFaellig(),
  ].map(t => `<div style="margin-top:6px">${t}</div>`).join('');
}

function antwortHilfe() {
  return 'Ich beantworte Fragen zu deinen eigenen Daten, zum Beispiel:' + liste([
    'Wie viele Verkäufe hatte ich letzte Woche? <br><small>(auch: heute, gestern, diese Woche, diesen Monat, letzten Monat, dieses Jahr)</small>',
    'Was ist heute fällig?',
    'Was ist offen? / Was ist in der Pipeline?',
    'Was habe ich verloren?',
    'Wie viele Kontakte habe ich?',
    'Telefon von Musterfrau <small>(oder einfach einen Namen / eine Firma eintippen)</small>',
    'Überblick',
  ]) + '<small>Ich bin keine KI: ich verstehe nur solche Fragen, dafür bleibt alles auf diesem Computer.</small>';
}

// Kontakt suchen: jedes längere Wort der Frage mit Name und Firma vergleichen
const FUELLWOERTER = new Set(['telefon', 'nummer', 'telefonnummer', 'mail', 'e-mail', 'email', 'adresse',
  'zeig', 'zeige', 'mir', 'von', 'wer', 'ist', 'den', 'die', 'das', 'der', 'kontakt', 'kunde', 'kundin',
  'infos', 'info', 'über', 'ueber', 'bitte', 'was', 'weißt', 'du', 'zu', 'firma', 'wie', 'heißt']);

function kontaktSuchen(frage) {
  const woerter = frage.split(/[^\p{L}\p{N}-]+/u).filter(w => w.length >= 3 && !FUELLWOERTER.has(w));
  if (!woerter.length) return [];
  return daten.kontakte.filter(k => {
    const text = `${k.name} ${k.firma}`.toLowerCase();
    return woerter.some(w => text.includes(w));
  });
}

function antwortKontakt(k) {
  const letzteNotiz = (k.notizen || []).at(-1);
  const offeneAufgaben = sortiert(daten.aufgaben.filter(a => a.kontaktId === k.id && !a.erledigt));
  const chancen = daten.chancen.filter(c => c.kontaktId === k.id);
  return `<strong>${sicher(k.name)}</strong>${k.firma ? ', ' + sicher(k.firma) : ''}${k.ort ? ', ' + sicher(k.ort) : ''}` +
    liste([
      k.telefon ? `📞 ${sicher(k.telefon)}` : '',
      k.email ? `✉️ ${sicher(k.email)}` : '',
      letzteNotiz ? `Letzte Notiz (${datumText(letzteNotiz.datum)}): ${sicher(letzteNotiz.text)}` : '',
      ...offeneAufgaben.map(a => `Aufgabe: ${sicher(a.text)}${a.faellig ? ' (' + datumKurz(a.faellig) + ')' : ''}`),
      ...chancen.map(c => `Chance: ${sicher(c.titel)}, ${euro(c.wert)}, ${sicher(STUFEN.find(s => s.id === c.stufe)?.name || '')}`),
      ...daten.dokumente.filter(d => d.kontaktId === k.id).map(d => `📄 ${sicher(d.art)}: ${sicher(d.name)}`),
    ].filter(Boolean));
}

// ---------- Frage verstehen ----------
function antworte(roheFrage) {
  const frage = roheFrage.toLowerCase().trim();
  if (!frage) return antwortHilfe();

  if (/hilfe|was kannst du|wie geht das|fragen/.test(frage)) return antwortHilfe();
  if (/überblick|ueberblick|zusammenfass|übersicht|stand/.test(frage)) return antwortUeberblick();
  if (/verkauf|verkäuf|verkauft|umsatz|gewonnen|abschl|eingenommen|verdient/.test(frage)) return antwortVerkaeufe(frage);
  if (/verloren|abgesagt|absage/.test(frage)) return antwortVerloren(frage);
  if (/fällig|faellig|aufgabe|zu tun|erledigen|wiedervorlage|anrufen/.test(frage)) return antwortFaellig();
  if (/offen|pipeline|chance|angebot|im gespräch/.test(frage)) return antwortOffen();
  if (/wie ?viele (kontakte|kunden|kundinnen)/.test(frage)) return `Du hast <strong>${daten.kontakte.length} Kontakte</strong>.`;

  const treffer = kontaktSuchen(frage);
  if (treffer.length === 1) return antwortKontakt(treffer[0]);
  if (treffer.length > 1) {
    return `Ich habe ${treffer.length} passende Kontakte gefunden:` +
      liste(treffer.slice(0, 8).map(k => sicher(kontaktName(k.id)))) + 'Schreib den Namen etwas genauer.';
  }

  return 'Das verstehe ich leider nicht. 🙈 Tippe auf einen Vorschlag unten oder schreib „Hilfe“.';
}

// ---------- Fenster ----------
const fenster = document.getElementById('assistent');
const verlauf = document.getElementById('verlauf');

function blase(html, wer) {
  const div = document.createElement('div');
  div.className = `blase ${wer}`;
  div.innerHTML = html;
  verlauf.appendChild(div);
  verlauf.scrollTop = verlauf.scrollHeight;
}

function fragen(text) {
  blase(sicher(text), 'ich');
  blase(antworte(text), 'bot');
}

document.getElementById('vorschlaege').innerHTML =
  VORSCHLAEGE.map(v => `<button type="button">${sicher(v)}</button>`).join('');
document.getElementById('vorschlaege').addEventListener('click', e => {
  if (e.target.matches('button')) fragen(e.target.textContent);
});

document.getElementById('frage-form').addEventListener('submit', e => {
  e.preventDefault();
  const feld = e.target.frage;
  if (!feld.value.trim()) return;
  fragen(feld.value);
  feld.value = '';
});

document.getElementById('assistent-auf').addEventListener('click', () => {
  fenster.hidden = false;
  document.getElementById('assistent-auf').hidden = true;
  if (!verlauf.children.length) blase('Hallo! Ich beantworte Fragen zu deinen Kontakten, Verkäufen und Aufgaben. Tippe unten auf einen Vorschlag oder schreib deine Frage.', 'bot');
  document.querySelector('#frage-form input').focus();
});

document.getElementById('assistent-zu').addEventListener('click', () => {
  fenster.hidden = true;
  document.getElementById('assistent-auf').hidden = false;
});
