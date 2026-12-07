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
    0:  ["Klar",                 sonne, "sonnig"],
    1:  ["Überwiegend klar",     halb,  "sonnig"],
    2:  ["Teils bewölkt",        "⛅",  "wolkig"],
    3:  ["Bedeckt",              "☁️",  "wolkig"],
    45: ["Nebel",                "🌫️", "nebel"],
    48: ["Reifnebel",            "🌫️", "nebel"],
    51: ["Leichter Niesel",      "🌦️", "regen"],
    53: ["Nieselregen",          "🌦️", "regen"],
    55: ["Starker Niesel",       "🌧️", "regen"],
    56: ["Gefrierender Niesel",  "🌧️", "regen"],
    57: ["Gefrierender Niesel",  "🌧️", "regen"],
    61: ["Leichter Regen",       "🌦️", "regen"],
    63: ["Regen",                "🌧️", "regen"],
    65: ["Starker Regen",        "🌧️", "regen"],
    66: ["Eisregen",             "🌧️", "regen"],
    67: ["Starker Eisregen",     "🌧️", "regen"],
    71: ["Leichter Schneefall",  "🌨️", "schnee"],
    73: ["Schneefall",           "🌨️", "schnee"],
    75: ["Starker Schneefall",   "❄️",  "schnee"],
    77: ["Schneegriesel",        "🌨️", "schnee"],
    80: ["Regenschauer",         "🌦️", "regen"],
    81: ["Regenschauer",         "🌧️", "regen"],
    82: ["Heftige Schauer",      "⛈️",  "regen"],
    85: ["Schneeschauer",        "🌨️", "schnee"],
    86: ["Starke Schneeschauer", "❄️",  "schnee"],
    95: ["Gewitter",             "⛈️",  "gewitter"],
    96: ["Gewitter mit Hagel",   "⛈️",  "gewitter"],
    99: ["Schweres Gewitter",    "⛈️",  "gewitter"],
  };
  const [text, icon, stimmung] = tabelle[code] || ["Unbekannt", "❔", "wolkig"];
  return { text, icon, stimmung };
}

// ---------- 3. Kurzer, sachlicher Hinweis zum Wetter ----------
function wetterHinweis(stimmung, temp, istTag, regenWahrsch, uv) {
  if (stimmung === "gewitter") return "Gewitter: Aufenthalt im Freien möglichst vermeiden.";
  if (stimmung === "schnee")   return "Schneefall: Mit glatten Straßen und Gehwegen rechnen.";
  if (stimmung === "regen")    return "Niederschlag: Regenschutz empfohlen.";
  if (stimmung === "nebel")    return "Nebel: Eingeschränkte Sicht im Straßenverkehr.";
  if (temp >= 28)              return "Hohe Temperaturen: Ausreichend trinken, direkte Mittagssonne meiden.";
  if (istTag && uv >= 6)       return "Hohe UV-Belastung: Sonnenschutz empfohlen.";
  if (regenWahrsch >= 50)      return "Im Tagesverlauf ist Niederschlag wahrscheinlich.";
  if (temp < 0)                return "Frost: Glättegefahr auf ungeschützten Flächen.";
  if (temp < 3)                return "Kalt: Warme Kleidung empfohlen.";
  return "Keine besonderen Wetterereignisse erwartet.";
}

// Kleidungsempfehlung (nach gefühlter Temperatur)
function kleidungTipp(gefuehlt, regen) {
  let t;
  if (gefuehlt < -5)      t = "Winterkleidung mit Mütze, Schal und Handschuhen";
  else if (gefuehlt < 5)  t = "Winterjacke und Mütze";
  else if (gefuehlt < 12) t = "Warme Jacke oder Pullover mit Übergangsjacke";
  else if (gefuehlt < 18) t = "Leichte Jacke";
  else if (gefuehlt < 25) t = "Leichte Kleidung, eventuell eine dünne Schicht zum Überziehen";
  else                    t = "Leichte Kleidung, Kopfbedeckung und Sonnenbrille";
  if (regen >= 50) t += ", dazu Regenschutz";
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
  ["biskoti", /warn|gewitter|blitz|bio|wind|sturm/i],
  ["mick",    /regen|niederschlag|luft|pollen|allerg|radar|satellit|anziehen/i],
  ["joti",    /astro|mond|stern|beobacht|foto|histori|vergangen|tagebuch|eintr|wusstest|werte|letzten/i],
  ["kiki",    /sonne|sport|morgen|spielen|tag|stunden|vorhersage|wissen/i],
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
const WOCHENTAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const WOCHENTAGE_LANG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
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
  return ["N", "NO", "O", "SO", "S", "SW", "W", "NW"][Math.round(grad / 45) % 8];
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
