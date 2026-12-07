// =============================================================
// vorlesen.js – liest das Wetter laut vor
// Nutzt die Sprachausgabe, die im Browser/Handy eingebaut ist
// ("Web Speech API"). Kostenlos, ohne API-Schlüssel, ohne Internet-Dienst.
// Ist ein Hörgerät per Bluetooth verbunden, kommt der Ton direkt dort an.
// =============================================================

const kannVorlesen = "speechSynthesis" in window;

// Zeichen und Abkürzungen so umschreiben, dass die Stimme sie richtig ausspricht
function fuerSprache(text) { if (IST_EL) return fuerSpracheEL(text);   // Griechisch: eigene Regeln (siehe unten)
  return text
    .replace(/\p{Extended_Pictographic}|️/gu, "")             // Emojis weglassen
    .replace(/(^|[\s(])-(\d)/g, "$1minus $2")                       // -3 → minus 3
    .replace(/(\d{1,2}):(\d{2})\s*–\s*(\d{1,2}):(\d{2})/g, "$1:$2 bis $3:$4")
    .replace(/°\s*C|°/g, " Grad")
    .replace(/km\/h/g, "Kilometer pro Stunde")
    .replace(/µg\/m³/g, "Mikrogramm pro Kubikmeter")
    .replace(/Pollen\/m³/g, "Pollen pro Kubikmeter")
    .replace(/J\/kg/g, "Joule pro Kilogramm")
    .replace(/(\d)\s*hPa/g, "$1 Hektopascal")
    .replace(/(\d)\s*mm\b/g, "$1 Millimeter")
    .replace(/(\d)\s*%/g, "$1 Prozent")
    .replace(/(\d)\s*Std\./g, "$1 Stunden")
    .replace(/\bUV\b/g, "U V")
    .replace(/[↑↗]/g, "Höchstwert ").replace(/[↓↘]/g, "Tiefstwert ").replace(/→/g, "")
    .replace(/[·|]/g, ", ")
    .replace(/\s\/\s/g, " und ")
    .replace(/\s+/g, " ")
    .replace(/(\s*,)+/g, ",")          // doppelte Kommas (wo ein Emoji stand) entfernen
    .replace(/\s*,\s*\./g, ".").replace(/\.\s*,/g, ".").replace(/,(?=\S)/g, ", ")
    .trim();
}

// Griechische Fassung: Einheiten und Zeichen auf Griechisch aussprechen
function fuerSpracheEL(text) {
  return text
    .replace(/\p{Extended_Pictographic}|️/gu, "")                   // Emojis weglassen
    .replace(/(^|[\s(])-(\d)/g, "$1μείον $2")                       // -3 → μείον 3
    .replace(/(\d{1,2}):(\d{2})\s*–\s*(\d{1,2}):(\d{2})/g, "$1:$2 έως $3:$4")
    .replace(/°\s*C|°/g, " βαθμοί")
    .replace(/km\/h/g, "χιλιόμετρα την ώρα")
    .replace(/µg\/m³/g, "μικρογραμμάρια ανά κυβικό μέτρο")
    .replace(/κόκκοι\/m³/g, "κόκκοι ανά κυβικό μέτρο")
    .replace(/J\/kg/g, "τζάουλ ανά κιλό")
    .replace(/(\d)\s*hPa/g, "$1 εκτοπασκάλ")
    .replace(/(\d)\s*mm\b/g, "$1 χιλιοστά")
    .replace(/(\d)\s*%/g, "$1 τοις εκατό")
    .replace(/(\d)\s*ώρ\./g, "$1 ώρες")
    .replace(/(\d)\s*λεπ\./g, "$1 λεπτά")
    .replace(/[↑↗]/g, "μέγιστη ").replace(/[↓↘]/g, "ελάχιστη ").replace(/→/g, "")
    .replace(/[·|]/g, ", ")
    .replace(/\s\/\s/g, " και ")
    .replace(/\s+/g, " ")
    .replace(/(\s*,)+/g, ",")
    .replace(/\s*,\s*\./g, ".").replace(/\.\s*,/g, ".").replace(/,(?=\S)/g, ", ")
    .trim();
}

// Für "Jetzt" bauen wir einen gut verständlichen Satz statt den ganzen Seitentext
function textJetzt() {
  const c = S.w.current, d = S.w.daily, t0 = S.heute;
  const info = wetterInfo(c.weather_code, c.is_day === 1);
  const warnungen = S.warn?.alerts || [];
  const saetze = [
   IST_EL ? `Ο καιρός σε ${S.ort.name}, ${wochentag(c.time.slice(0, 10), true)}, ${c.time.slice(11, 16)}.` : `Das Wetter in ${S.ort.name}, ${wochentag(c.time.slice(0, 10), true)}, ${c.time.slice(11, 16)} Uhr.`,
   T(`${info.text}, ${runde(c.temperature_2m)} Grad. Gefühlt ${runde(c.apparent_temperature)} Grad.`, `${info.text}, ${runde(c.temperature_2m)} βαθμοί. Αίσθηση ${runde(c.apparent_temperature)} βαθμοί.`),
   T(`Heute zwischen ${runde(d.temperature_2m_min[t0])} und ${runde(d.temperature_2m_max[t0])} Grad.`, `Σήμερα από ${runde(d.temperature_2m_min[t0])} έως ${runde(d.temperature_2m_max[t0])} βαθμούς.`),
   T(`Regenwahrscheinlichkeit ${d.precipitation_probability_max[t0] ?? 0} Prozent.`, `Πιθανότητα βροχής ${d.precipitation_probability_max[t0] ?? 0} τοις εκατό.`),
   T(`Wind ${runde(c.wind_speed_10m)} Kilometer pro Stunde aus ${windName(c.wind_direction_10m)}.`, `${windName(c.wind_direction_10m)} άνεμος, ${runde(c.wind_speed_10m)} χιλιόμετρα την ώρα.`),
    wetterHinweis(info.stimmung, c.temperature_2m, c.is_day === 1, d.precipitation_probability_max[t0] ?? 0, d.uv_index_max[t0] ?? 0),
  ];
  if (warnungen.length) saetze.push(T(`Achtung, ${warnungen.length} amtliche Warnung${warnungen.length > 1 ? "en" : ""}: ${warnungen.map((a) => a.event_de).join(", ")}.`, `Προσοχή, επίσημες προειδοποιήσεις: ${warnungen.length}.`));
  const m = t0 + 1;
 saetze.push(T(`Morgen: ${wetterInfo(d.weather_code[m]).text}, ${runde(d.temperature_2m_min[m])} bis ${runde(d.temperature_2m_max[m])} Grad.`, `Αύριο: ${wetterInfo(d.weather_code[m]).text}, από ${runde(d.temperature_2m_min[m])} έως ${runde(d.temperature_2m_max[m])} βαθμούς.`));
  return saetze.join(" ");
}
function windName(grad) {
 if (IST_EL) return ["Βόρειος", "Βορειοανατολικός", "Ανατολικός", "Νοτιοανατολικός", "Νότιος", "Νοτιοδυτικός", "Δυτικός", "Βορειοδυτικός"][Math.round(grad / 45) % 8]; return ["Norden", "Nordosten", "Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten"][Math.round(grad / 45) % 8];
}

// Text des gerade geöffneten Reiters holen
function textVomReiter() {
  if (!S.w) return T("Die Wetterdaten werden noch geladen.", "Τα δεδομένα καιρού φορτώνουν ακόμη.");
  if (istKinderModus()) return textKinder();
  if (aktiverReiter === "jetzt") return textJetzt();
  const bereich = aktiverReiter === "radar" ? $("radar-extras") : $("tab-" + aktiverReiter);
  // Alle Textstücke einzeln einsammeln – Diagramme, Kurven und Knöpfe überspringen.
  // Zwischen die Stücke kommt ein Komma (kurze Pause), nach Überschriften ein Punkt.
  const stuecke = [];
  const laeufer = document.createTreeWalker(bereich, NodeFilter.SHOW_TEXT);
  while (laeufer.nextNode()) {
    const knoten = laeufer.currentNode, text = knoten.textContent.trim();
    if (!text || knoten.parentElement.closest("svg, button, textarea, .streifen, .streifen-achse")) continue;
    stuecke.push(knoten.parentElement.closest("h2, h3") ? text + "." : text);
  }
  return stuecke.join(", ").replace(/\., /g, ". ");
}

function vorlesen() {
  const knopf = $("vorlese-btn");
  // Läuft schon? Dann anhalten.
  if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }

  const satz = new SpeechSynthesisUtterance(fuerSprache(textVomReiter()));
 satz.lang = LOCALE;
  satz.rate = 0.92;   // etwas langsamer = besser verständlich
 const deutsch = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(SPRACHE));   // passende Stimme (Deutsch oder Griechisch)
  if (deutsch) satz.voice = deutsch;

  satz.onstart = () => { knopf.classList.add("spricht"); knopf.textContent = "⏹"; knopf.setAttribute("aria-label", T("Vorlesen stoppen", "Διακοπή ανάγνωσης")); };
  satz.onend = satz.onerror = () => { knopf.classList.remove("spricht"); knopf.textContent = "🔊"; knopf.setAttribute("aria-label", T("Vorlesen", "Ανάγνωση")); };
  speechSynthesis.speak(satz);
}

if (kannVorlesen) {
  $("vorlese-btn").onclick = vorlesen;
  speechSynthesis.getVoices();   // Stimmen schon mal laden (manche Browser brauchen das)
} else {
  $("vorlese-btn").style.display = "none";   // Browser ohne Sprachausgabe: Knopf ausblenden
}
// Beim Reiterwechsel das Vorlesen stoppen
$("reiter").addEventListener("click", () => kannVorlesen && speechSynthesis.cancel());
