// =============================================================
// grundlagen.js – Bausteine, die alle anderen Dateien benutzen
// =============================================================

// ---------- 1. Die vier Figuren von kiki.bros.bot ----------
const FIGUREN = {
  kiki:    { name: "Kiki",    bild: "figuren/kiki.png" },
  mick:    { name: "Mick",    bild: "figuren/mick.png" },
  joti:    { name: "Joti",    bild: "figuren/joti.png" },
  biskoti: { name: "Biskoti", bild: "figuren/boskoti.png" },
};

// ---------- 2. Wetter-Codes übersetzen ----------
// Die Wetter-API liefert Zahlen (WMO-Codes). Hier steht, was jede Zahl bedeutet,
// welches Symbol passt und welche "Stimmung" (Hintergrund + Figur) wir zeigen.
function wetterInfo(code, istTag = true) {
  const sonne = istTag ? "☀️" : "🌙";
  const halb  = istTag ? "🌤️" : "☁️";
  const tabelle = {
   0:  [T("Klar", "Αίθριος"),                sonne, "sonnig"],
   1:  [T("Überwiegend klar", "Κυρίως αίθριος"),    halb,  "sonnig"],
   2:  [T("Teils bewölkt", "Λίγα σύννεφα"),       "⛅",  "wolkig"],
   3:  [T("Bedeckt", "Συννεφιά"),             "☁️",  "wolkig"],
   45: [T("Nebel", "Ομίχλη"),               "🌫️", "nebel"],
   48: [T("Reifnebel", "Παγωμένη ομίχλη"),           "🌫️", "nebel"],
   51: [T("Leichter Niesel", "Ασθενές ψιχάλισμα"),     "🌦️", "regen"],
   53: [T("Nieselregen", "Ψιχάλισμα"),         "🌦️", "regen"],
   55: [T("Starker Niesel", "Έντονο ψιχάλισμα"),      "🌧️", "regen"],
   56: [T("Gefrierender Niesel", "Παγωμένο ψιχάλισμα"), "🌧️", "regen"],
   57: [T("Gefrierender Niesel", "Παγωμένο ψιχάλισμα"), "🌧️", "regen"],
   61: [T("Leichter Regen", "Ασθενής βροχή"),      "🌦️", "regen"],
   63: [T("Regen", "Βροχή"),               "🌧️", "regen"],
   65: [T("Starker Regen", "Ισχυρή βροχή"),       "🌧️", "regen"],
   66: [T("Eisregen", "Παγωμένη βροχή"),            "🌧️", "regen"],
   67: [T("Starker Eisregen", "Ισχυρή παγωμένη βροχή"),    "🌧️", "regen"],
   71: [T("Leichter Schneefall", "Ασθενής χιονόπτωση"), "🌨️", "schnee"],
   73: [T("Schneefall", "Χιονόπτωση"),          "🌨️", "schnee"],
   75: [T("Starker Schneefall", "Ισχυρή χιονόπτωση"),  "❄️",  "schnee"],
   77: [T("Schneegriesel", "Χιονόκοκκοι"),       "🌨️", "schnee"],
   80: [T("Regenschauer", "Μπόρες"),        "🌦️", "regen"],
   81: [T("Regenschauer", "Μπόρες"),        "🌧️", "regen"],
   82: [T("Heftige Schauer", "Ισχυρές μπόρες"),     "⛈️",  "regen"],
   85: [T("Schneeschauer", "Χιονοπτώσεις"),       "🌨️", "schnee"],
   86: [T("Starke Schneeschauer", "Ισχυρές χιονοπτώσεις"),"❄️",  "schnee"],
   95: [T("Gewitter", "Καταιγίδα"),            "⛈️",  "gewitter"],
   96: [T("Gewitter mit Hagel", "Καταιγίδα με χαλάζι"),  "⛈️",  "gewitter"],
   99: [T("Schweres Gewitter", "Ισχυρή καταιγίδα"),   "⛈️",  "gewitter"],
  };
  const [text, icon, stimmung] = tabelle[code] || [T("Unbekannt", "Άγνωστο"), "❔", "wolkig"];
  return { text, icon, stimmung };
}

// ---------- 3. Kurzer, sachlicher Hinweis zum Wetter ----------
function wetterHinweis(stimmung, temp, istTag, regenWahrsch, uv) {
  if (stimmung === "gewitter") return T("Gewitter: Aufenthalt im Freien möglichst vermeiden.", "Καταιγίδα: Αποφύγετε όσο γίνεται την παραμονή σε εξωτερικούς χώρους.");
  if (stimmung === "schnee")   return T("Schneefall: Mit glatten Straßen und Gehwegen rechnen.", "Χιονόπτωση: Αναμένεται ολισθηρότητα σε δρόμους και πεζοδρόμια.");
  if (stimmung === "regen")    return T("Niederschlag: Regenschutz empfohlen.", "Βροχόπτωση: Συνιστάται ομπρέλα ή αδιάβροχο.");
  if (stimmung === "nebel")    return T("Nebel: Eingeschränkte Sicht im Straßenverkehr.", "Ομίχλη: Περιορισμένη ορατότητα στους δρόμους.");
  if (temp >= 28)              return T("Hohe Temperaturen: Ausreichend trinken, direkte Mittagssonne meiden.", "Υψηλές θερμοκρασίες: Πίνετε αρκετό νερό, αποφύγετε τον μεσημεριανό ήλιο.");
  if (istTag && uv >= 6)       return T("Hohe UV-Belastung: Sonnenschutz empfohlen.", "Υψηλή υπεριώδης ακτινοβολία: Συνιστάται αντηλιακή προστασία.");
  if (regenWahrsch >= 50)      return T("Im Tagesverlauf ist Niederschlag wahrscheinlich.", "Πιθανή βροχόπτωση κατά τη διάρκεια της ημέρας.");
  if (temp < 0)                return T("Frost: Glättegefahr auf ungeschützten Flächen.", "Παγετός: Κίνδυνος ολισθηρότητας σε εκτεθειμένες επιφάνειες.");
  if (temp < 3)                return T("Kalt: Warme Kleidung empfohlen.", "Κρύο: Συνιστάται ζεστός ρουχισμός.");
  return T("Keine besonderen Wetterereignisse erwartet.", "Δεν αναμένονται ιδιαίτερα καιρικά φαινόμενα.");
}

// Kleidungsempfehlung (nach gefühlter Temperatur)
function kleidungTipp(gefuehlt, regen) {
  let t;
  if (gefuehlt < -5)      t = T("Winterkleidung mit Mütze, Schal und Handschuhen", "Χειμωνιάτικα ρούχα με σκούφο, κασκόλ και γάντια");
  else if (gefuehlt < 5)  t = T("Winterjacke und Mütze", "Χειμωνιάτικο μπουφάν και σκούφος");
  else if (gefuehlt < 12) t = T("Warme Jacke oder Pullover mit Übergangsjacke", "Ζεστό μπουφάν ή πουλόβερ με ελαφρύ μπουφάν");
  else if (gefuehlt < 18) t = T("Leichte Jacke", "Ελαφρύ μπουφάν");
  else if (gefuehlt < 25) t = T("Leichte Kleidung, eventuell eine dünne Schicht zum Überziehen", "Ελαφριά ρούχα, ίσως και μια λεπτή ζακέτα");
  else                    t = T("Leichte Kleidung, Kopfbedeckung und Sonnenbrille", "Ελαφριά ρούχα, καπέλο και γυαλιά ηλίου");
  if (regen >= 50) t += T(", dazu Regenschutz", ", και ομπρέλα");
  return t + ".";
}

// Sachliche Hinweiszeile (ersetzt die früheren Sprechblasen)
function notizHTML(text, titel) {
  return `<div class="notiz">${titel ? `<strong>${titel}</strong>` : ""}${text}</div>`;
}

// ---------- 3b. Figur in jeder Karten-Überschrift ----------
// Jede Figur ist "zuständig" für bestimmte Themen. Wir schauen auf den Text der
// Überschrift und setzen das passende kleine Bild davor.
const FIGUREN_THEMEN = [
 ["biskoti", /warn|gewitter|blitz|bio|wind|sturm|προειδοπ|κεραυν|καταιγ|βιοκαιρ|άνεμ/i],
 ["mick",    /regen|niederschlag|luft|pollen|allerg|radar|satellit|anziehen|βροχ|αέρα|ποιότητα|γύρη|αλλεργ|ραντάρ|δορυφ|φορέσω/i],
 ["joti",    /astro|mond|stern|beobacht|foto|histori|vergangen|tagebuch|eintr|wusstest|werte|letzten|σελήν|παρατήρ|φωτογρ|παρελθ|ημερολόγ|καταχωρ|ήξερες|τιμές|τελευταίες/i],
 ["kiki",    /sonne|sport|morgen|spielen|tag|stunden|vorhersage|wissen|ήλι|αθλ|αύριο|παίξω|μέρα|ώρες|πρόγνωση|καλό να/i],
];
function figurenInUeberschriften(bereich = document) {
  const reihenfolge = ["kiki", "mick", "joti", "biskoti"];
  bereich.querySelectorAll(".karte h2").forEach((h2, i) => {
    if (h2.querySelector(".h2-figur")) return;   // hat schon eine Figur
    const treffer = FIGUREN_THEMEN.find(([, muster]) => muster.test(h2.textContent));
    const f = FIGUREN[treffer ? treffer[0] : reihenfolge[i % 4]];
    const bild = document.createElement("img");
    bild.className = "h2-figur";
    bild.src = f.bild;
    bild.alt = "";            // nur Schmuck – Vorleseprogramme überspringen es
    bild.title = f.name;
    h2.prepend(bild);
  });
}

// ---------- 4. Kleine Hilfsfunktionen ----------
const $ = (id) => document.getElementById(id);
const WOCHENTAGE = IST_EL ? ["Κυρ", "Δευ", "Τρί", "Τετ", "Πέμ", "Παρ", "Σάβ"] : ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const WOCHENTAGE_LANG = IST_EL ? ["Κυριακή", "Δευτέρα", "Τρίτη", "Τετάρτη", "Πέμπτη", "Παρασκευή", "Σάββατο"] : ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
// Runden mit deutschem Komma. "-0" (z. B. bei -0,3 °C) wird zu "0".
const runde = (x, stellen = 0) => (x == null || isNaN(x)) ? "–"
  : Number(x).toFixed(stellen).replace(/^-(0(\.0+)?)$/, "$1").replace(".", ",");
const begrenze = (x, min, max) => Math.max(min, Math.min(max, x));
const summe = (arr) => arr.reduce((a, b) => a + (b || 0), 0);
const mittel = (arr) => arr.length ? summe(arr) / arr.length : 0;

// Text sicher machen, bevor er per innerHTML auf die Seite kommt
// (verhindert, dass jemand über einen Ortsnamen oder Tagebuch-Text Code einschleust)
function esc(text) {
  return String(text ?? "").replace(/[&<>"']/g, (z) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
}

function windRichtung(grad) {
 return (IST_EL ? ["Β", "ΒΑ", "Α", "ΝΑ", "Ν", "ΝΔ", "Δ", "ΒΔ"] : ["N", "NO", "O", "SO", "S", "SW", "W", "NW"])[Math.round(grad / 45) % 8];
}
function wochentag(datum, lang = false) {
  const tag = new Date(datum + "T12:00:00").getDay();
  return lang ? WOCHENTAGE_LANG[tag] : WOCHENTAGE[tag];
}
function datumDE(datum) {   // "2026-12-07" -> "07.12.2026"
  const [j, m, t] = datum.split("-");
  return `${t}.${m}.${j}`;
}

// Farbe für eine Bewertung 0..10 (rot → gelb → grün)
function notenFarbe(note) {
  return `hsl(${begrenze(note, 0, 10) * 12}, 70%, 45%)`;
}

// ---------- 5. Speicher-Helfer (localStorage = kleiner Speicher im Browser) ----------
// try/catch, weil manche Browser (z. B. privater Modus) den Speicher sperren – dann läuft die App trotzdem.
const speicher = {
  lesen(key, standard) { try { return JSON.parse(localStorage.getItem(key)) ?? standard; } catch { return standard; } },
  schreiben(key, wert) { try { localStorage.setItem(key, JSON.stringify(wert)); } catch {} },
};

// ---------- 6. Gemeinsamer Zustand der App ----------
// S merkt sich, was gerade geladen ist. Alle Reiter lesen daraus.
const S = {
  ort: null,        // { name, lat, lon }
  w: null,          // Wetterdaten (Open-Meteo Forecast)
  luft: null,       // Luftqualität & Pollen
  warn: null,       // amtliche Warnungen (DWD)
  off: 0,           // Zeitverschiebung des Ortes zu UTC in Sekunden
  heute: 0,         // Position von "heute" in den Tageslisten
  jetztStd: 0,      // Position der aktuellen Stunde in den Stundenlisten
};

// Uhrzeit am Ort aus einem Zeitpunkt (Millisekunden) – unabhängig von der Zeitzone des eigenen Geräts
function ortsUhr(ms) {
  if (ms == null || isNaN(ms)) return "–";
  return new Date(ms + S.off * 1000).toISOString().slice(11, 16);
}
// Mitternacht eines Datums ("2026-12-07") am Ort als Zeitpunkt
function ortsMitternacht(datum) {
  return Date.parse(datum + "T00:00:00Z") - S.off * 1000;
}
// Stunden-Positionen eines Tages finden
function stundenVonTag(datum) {
  const idx = [];
  S.w.hourly.time.forEach((t, i) => { if (t.startsWith(datum)) idx.push(i); });
  return idx;
}
