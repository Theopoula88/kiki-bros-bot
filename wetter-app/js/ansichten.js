// =============================================================
// ansichten.js – zeichnet den Inhalt jedes Reiters
// Jede Funktion liest die Daten aus S (siehe grundlagen.js)
// und schreibt fertiges HTML in ihren Bereich.
// =============================================================

// Ein kleines Werte-Kästchen
function detail(label, wert, extra = "") {
  return `<div class="detail"><span>${label}</span><strong>${wert}</strong>${extra ? `<em>${extra}</em>` : ""}</div>`;
}

// =============================================================
// WINDSACK – bewegt sich passend zum echten Wind
//   speed: Windgeschwindigkeit km/h, boeen: Böen km/h,
//   richtung: woher der Wind kommt (Grad, 0 = Nord)
// =============================================================
function windsackHTML(speed, boeen, richtung) {
  // 1. Wie weit hebt sich der Sack? 0 km/h = hängt senkrecht (85°), ab 30 km/h = waagerecht (5°)
  const neigung = 85 - begrenze(speed / 30, 0, 1) * 80;
  // 2. Wie stark und wie schnell flattert er? Mehr Wind und Böen = schneller und kräftiger
  const ausschlag = speed < 2 ? 1 : 3 + Math.min(boeen, 60) / 8;          // Grad pro Stück
  const dauer = begrenze(2.6 - speed / 15, 0.45, 2.6);                     // Sekunden pro Schwung
  // 3. Wohin zeigt er? Der Wind weht in die Gegenrichtung von "woher" (+180°).
  //    Weht er nach Osten (rechts), zeigt der Sack nach rechts, sonst wird er gespiegelt.
  const wohin = (richtung + 180) % 360;
  const nachRechts = Math.sin(wohin * Math.PI / 180) >= 0;

  // Der Sack besteht aus 5 Stücken (orange/weiß), die immer schmaler werden.
  // Jedes Stück hängt am vorherigen – so entsteht eine Welle wie bei echtem Stoff.
  const laenge = 22, hoehen = [28, 25, 22, 19, 16, 13];
  let stueck = "";
  for (let i = 4; i >= 0; i--) {
    const h1 = hoehen[i] / 2, h2 = hoehen[i + 1] / 2;
    const farbe = i % 2 === 0 ? "#f26b1d" : "#ffffff";
    stueck = `<g class="flattern" style="animation-delay:-${(i * dauer / 5).toFixed(2)}s">
        <polygon points="0,${-h1} ${laenge},${-h2} ${laenge},${h2} 0,${h1}" fill="${farbe}" stroke="#c9520f" stroke-width=".6"/>
        ${stueck ? `<g transform="translate(${laenge},0)">${stueck}</g>` : ""}
      </g>`;
  }
  const sack = `<svg class="windsack" viewBox="0 0 150 120" role="img"
      aria-label="${T("Windsack", "Ανεμούριο")}: ${runde(speed)} km/h ${T("aus", "από")} ${windRichtung(richtung)}"
      style="--a:${ausschlag.toFixed(1)}deg; --d:${dauer.toFixed(2)}s">
      <g ${nachRechts ? "" : 'transform="translate(150,0) scale(-1,1)"'}>
        <line x1="18" y1="14" x2="18" y2="116" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
        <circle cx="18" cy="14" r="3.5" fill="currentColor"/>
        <g transform="translate(18,20) rotate(${neigung.toFixed(1)})">${stueck}</g>
      </g>
    </svg>`;

  // Kompass: Der Pfeil zeigt, wohin der Wind weht
  const kompass = `<svg class="kompass" viewBox="0 0 80 80" role="img" aria-label="${T("Windrichtung", "Διεύθυνση ανέμου")}">
      <circle cx="40" cy="40" r="34" fill="rgba(255,255,255,.12)" stroke="currentColor" stroke-opacity=".5"/>
      <text x="40" y="14" text-anchor="middle">${T("N", "Β")}</text><text x="70" y="44" text-anchor="middle">${T("O", "Α")}</text>
      <text x="40" y="74" text-anchor="middle">${T("S", "Ν")}</text><text x="10" y="44" text-anchor="middle">${T("W", "Δ")}</text>
      <g transform="rotate(${wohin} 40 40)">
        <g class="kompass-pfeil">
          <polygon points="40,16 46,40 40,36 34,40" fill="#f26b1d"/>
          <polygon points="40,64 46,40 40,44 34,40" fill="currentColor" opacity=".45"/>
        </g>
      </g>
    </svg>`;

 const beschreibung = speed < 2 ? T("Windstill", "Άπνοια") : speed < 12 ? T("Schwacher Wind", "Ασθενής άνεμος") : speed < 29 ? T("Mäßiger Wind", "Μέτριος άνεμος")
   : speed < 50 ? T("Frischer bis starker Wind", "Ισχυρός άνεμος") : speed < 75 ? T("Stürmischer Wind", "Θυελλώδης άνεμος") : T("Sturm", "Θύελλα");

  return `<div class="wind-anzeige">
      ${sack}
      <div class="wind-text">
       <span>${T("Wind", "Άνεμος")}</span>
        <strong>${runde(speed)} km/h</strong>
        <em>${beschreibung}<br>${T("aus", "από")} ${windRichtung(richtung)} · ${T("Böen", "Ριπές")} ${runde(boeen)} km/h</em>
      </div>
      ${kompass}
    </div>`;
}

// =============================================================
// REITER 1: JETZT
// =============================================================
function zeigeJetzt() {
  const w = S.w, c = w.current, d = w.daily, h = w.hourly, t0 = S.heute;
  const istTag = c.is_day === 1;
  const info = wetterInfo(c.weather_code, istTag);
  const tipp = wetterHinweis(info.stimmung, c.temperature_2m, istTag, d.precipitation_probability_max[t0] ?? 0, d.uv_index_max[t0] ?? 0);

  // Luftdruck-Tendenz: Vergleich mit vor 3 Stunden
  const druckVorher = h.surface_pressure[S.jetztStd - 3];
  const tendenz = druckVorher == null ? "" :
    c.surface_pressure - druckVorher > 1 ? T("↗ steigt", "↗ ανεβαίνει") : c.surface_pressure - druckVorher < -1 ? T("↘ fällt", "↘ πέφτει") : T("→ gleichbleibend", "→ σταθερή");

  // Warnungs-Hinweis ganz oben, falls der DWD etwas meldet
  const warnungen = S.warn?.alerts || [];
  const schlimm = warnungen.some((a) => ["severe", "extreme"].includes(a.severity));
  const banner = warnungen.length
    ? `<button class="warn-banner ${schlimm ? "severe" : ""}" onclick="oeffneReiter('warnungen')">${warnungen.length} ${T("amtliche Warnung" + (warnungen.length > 1 ? "en" : ""), "επίσημ" + (warnungen.length > 1 ? "ες προειδοποιήσεις" : "η προειδοποίηση"))}: ${esc(warnungen[0][T("event_de", "event_en")] || warnungen[0].event_de || warnungen[0].headline_de)} – ${T("Details anzeigen", "λεπτομέρειες")}</button>`
    : "";

  // Nächste 24 Stunden
  let stundenHTML = "";
  for (let i = S.jetztStd; i < S.jetztStd + 24 && i < h.time.length; i++) {
    const hi = wetterInfo(h.weather_code[i], h.is_day[i] === 1);
    const p = h.precipitation_probability[i];
    stundenHTML += `
      <div class="stunde ${i === S.jetztStd ? "jetzt-std" : ""}">
        <div>${i === S.jetztStd ? T("Jetzt", "Τώρα") : h.time[i].slice(11, 13) + T(" Uhr", ":00")}</div>
        <div class="icon">${hi.icon}</div>
        <div class="regen-p">${p >= 20 ? p + " %" : ""}</div>
        <div><strong>${runde(h.temperature_2m[i])}°</strong></div>
      </div>`;
  }

  // 7 Tage ab heute mit Temperatur-Balken
  const tage = [];
  for (let i = t0; i < t0 + 7 && i < d.time.length; i++) tage.push(i);
  const alleMin = Math.min(...tage.map((i) => d.temperature_2m_min[i]));
  const alleMax = Math.max(...tage.map((i) => d.temperature_2m_max[i]));
  const spanne = Math.max(1, alleMax - alleMin);
  const tageHTML = tage.map((i) => {
    const ti = wetterInfo(d.weather_code[i]);
    const lo = d.temperature_2m_min[i], hi = d.temperature_2m_max[i];
    const p = d.precipitation_probability_max[i];
   const name = i === t0 ? T("Heute", "Σήμερα") : i === t0 + 1 ? T("Morgen", "Αύριο") : wochentag(d.time[i]);
    return `
      <div class="tag">
        <div><strong>${name}</strong><small>${p >= 20 ? p + T(" % Regen", " % βροχή") : ti.text}</small></div>
        <div class="icon" title="${ti.text}">${ti.icon}</div>
        <div class="balken-zeile">
          <span class="min">${runde(lo)}°</span>
          <div class="balken"><i style="left:${(lo - alleMin) / spanne * 100}%; width:${Math.max((hi - lo) / spanne * 100, 4)}%"></i></div>
          <span><strong>${runde(hi)}°</strong></span>
        </div>
      </div>`;
  }).join("");

  const zeit = c.time;  // kommt schon in Ortszeit, z. B. "2026-12-07T09:15"
  $("tab-jetzt").innerHTML = `
    ${banner}
    <div class="raster">
      <section class="karte jetzt links">
        <p class="ort">${esc(S.ort.name)}</p>
        <div class="zeit">${wochentag(zeit.slice(0, 10), true)}, ${zeit.slice(11, 16)} ${T("Uhr (Ortszeit)", "(τοπική ώρα)")}</div>
        <p class="temp">${runde(c.temperature_2m)}°</p>
        <div class="beschreibung">${info.icon} ${info.text}</div>
        <div class="minmax">↑ ${runde(d.temperature_2m_max[t0])}° &nbsp; ↓ ${runde(d.temperature_2m_min[t0])}° · ${T("gefühlt", "αίσθηση")} ${runde(c.apparent_temperature)}°</div>

        ${notizHTML(tipp)}
        ${windsackHTML(c.wind_speed_10m, c.wind_gusts_10m, c.wind_direction_10m)}

        <div class="details">
          ${detail(T("Luftfeuchte", "Υγρασία"), c.relative_humidity_2m + " %")}
          ${detail(T("Taupunkt", "Σημείο δρόσου"), runde(c.dew_point_2m, 1) + " °C", c.dew_point_2m >= 16 ? T("schwül", "αποπνικτικά") : c.temperature_2m - c.dew_point_2m < 2 ? T("Nebel möglich", "πιθανή ομίχλη") : "")}
          ${detail(T("Luftdruck", "Ατμ. πίεση"), runde(c.surface_pressure) + " hPa", tendenz)}
          ${detail(T("UV-Index", "Δείκτης UV"), runde(c.uv_index, 1), T("Max. heute ", "Μέγ. σήμερα ") + runde(d.uv_index_max[t0], 1))}
          ${detail(T("Sicht", "Ορατότητα"), runde(c.visibility / 1000, 1) + " km")}
          ${detail(T("Bewölkung", "Νεφοκάλυψη"), c.cloud_cover + " %")}
          ${detail(T("Aufgang", "Ανατολή"), d.sunrise[t0].slice(11, 16))}
          ${detail(T("Untergang", "Δύση"), d.sunset[t0].slice(11, 16))}
        </div>
      </section>

      <section class="karte">
        <h2>${T("Nächste 24 Stunden", "Επόμενες 24 ώρες")}</h2>
        <div class="stunden">${stundenHTML}</div>
      </section>

      <section class="karte">
        <h2>${T("7-Tage-Vorhersage", "Πρόγνωση 7 ημερών")}</h2>
        ${tageHTML}
      </section>
    </div>`;
}

// =============================================================
// REITER 2: DER BLICK AUF MORGEN
// =============================================================
function zeigeMorgen() {
  const d = S.w.daily, h = S.w.hourly, i = S.heute + 1;
  const datum = d.time[i];
  const stunden = stundenVonTag(datum);
  const info = wetterInfo(d.weather_code[i]);
  const unterschied = d.temperature_2m_max[i] - d.temperature_2m_max[S.heute];
 const vergleich = Math.abs(unterschied) < 1 ? T("ähnlich warm wie heute", "παρόμοια θερμοκρασία με σήμερα")
   : `${runde(Math.abs(unterschied))}° ${unterschied > 0 ? T("wärmer", "θερμότερα") : T("kälter", "ψυχρότερα")} ${T("als heute", "από σήμερα")}`;
  const tipp = wetterHinweis(info.stimmung, d.temperature_2m_max[i], true, d.precipitation_probability_max[i], d.uv_index_max[i]);

  // Tag in vier Abschnitte teilen
  const abschnitte = [[T("Nachts", "Νύχτα"), 0, 6], [T("Morgens", "Πρωί"), 6, 12], [T("Mittags", "Μεσημέρι"), 12, 18], [T("Abends", "Βράδυ"), 18, 24]].map(([name, von, bis]) => {
    const idx = stunden.filter((k) => { const std = +h.time[k].slice(11, 13); return std >= von && std < bis; });
    const temp = mittel(idx.map((k) => h.temperature_2m[k]));
    const code = Math.max(...idx.map((k) => h.weather_code[k]));   // "schlimmstes" Wetter im Abschnitt
    const regen = Math.max(...idx.map((k) => h.precipitation_probability[k] || 0));
    const wi = wetterInfo(code, von >= 6 && von < 18);
    return `<div class="abschnitt"><div>${name}</div><div class="icon">${wi.icon}</div><strong>${runde(temp)}°</strong><small>${wi.text}${regen >= 20 ? " · " + regen + T(" % Regen", " % βροχή") : ""}</small></div>`;
  }).join("");

  // Beste Stunden für draußen morgen
  const tagStunden = stunden.filter((k) => h.is_day[k] === 1);
  const beste = besteZeitfenster(tagStunden, 2);

  $("tab-morgen").innerHTML = `
    <div class="raster gleich">
      <section class="karte breit">
        <h2>${T("Der Blick auf morgen", "Ματιά στο αύριο")} · ${wochentag(datum, true)}, ${datumDE(datum)}</h2>
        <div style="display:flex; align-items:center; gap:18px; flex-wrap:wrap">
          <div style="font-size:4rem">${info.icon}</div>
          <div>
            <div style="font-size:2.6rem; font-weight:300">${runde(d.temperature_2m_max[i])}° <span style="opacity:.7; font-size:1.6rem">/ ${runde(d.temperature_2m_min[i])}°</span></div>
            <div><strong>${info.text}</strong> · ${vergleich}</div>
          </div>
        </div>
        ${notizHTML(tipp)}
        <div class="abschnitte">${abschnitte}</div>
      </section>

      <section class="karte">
        <h2>${T("Die Werte", "Οι τιμές")}</h2>
        <div class="details">
          ${detail(T("Gefühlt", "Αίσθηση"), `${runde(d.apparent_temperature_min[i])}° ${T("bis", "έως")} ${runde(d.apparent_temperature_max[i])}°`)}
          ${detail(T("Regen", "Βροχή"), runde(d.precipitation_sum[i], 1) + " mm", d.precipitation_probability_max[i] + T(" % Wahrscheinlichkeit", " % πιθανότητα"))}
          ${detail(T("Wind", "Άνεμος"), T("bis ", "έως ") + runde(d.wind_speed_10m_max[i]) + " km/h", T("Böen bis ", "Ριπές έως ") + runde(d.wind_gusts_10m_max[i]))}
          ${detail(T("Sonne", "Ηλιοφάνεια"), runde(d.sunshine_duration[i] / 3600, 1) + T(" Std.", " ώρ."), T("von ", "από ") + runde(d.daylight_duration[i] / 3600, 1) + T(" Std. Tageslicht", " ώρ. φωτός"))}
          ${detail(T("UV max.", "Μέγ. UV"), runde(d.uv_index_max[i], 1))}
          ${detail(T("Sonnenauf- / -untergang", "Ανατολή – δύση ηλίου"), d.sunrise[i].slice(11, 16) + " – " + d.sunset[i].slice(11, 16))}
        </div>
      </section>

      <section class="karte">
        <h2>${T("Gut zu wissen", "Καλό να ξέρετε")}</h2>
        ${notizHTML(kleidungTipp(mittel([d.apparent_temperature_max[i], d.apparent_temperature_min[i]]), d.precipitation_probability_max[i]), T("Kleidung", "Ρουχισμός"))}
        ${beste ? notizHTML(`<strong>${h.time[beste.start].slice(11, 16)} – ${String(+h.time[beste.start].slice(11, 13) + 2).padStart(2, "0")}:00${T(" Uhr", "")}</strong> (${T("Note", "βαθμός")} ${runde(beste.note, 1)}/10)`, T("Günstigstes Zeitfenster im Freien", "Καλύτερο διάστημα για έξω")) : ""}
      </section>
    </div>`;
}

// =============================================================
// REITER 3: FÜR DICH – Sport, Allergie, Foto, Biowetter
// =============================================================

// Wie gut ist eine Stunde für Sport draußen? 0 (schlecht) bis 10 (super)
function sportNote(k) {
  const h = S.w.hourly;
  const t = h.apparent_temperature[k], p = h.precipitation_probability[k] || 0;
  let n = 10;
  if (t < 0) n -= 4; else if (t < 8) n -= 2; else if (t > 30) n -= 5; else if (t > 25) n -= 2;
  n -= p / 100 * 5;
  if ((h.precipitation[k] || 0) > 0.5) n -= 2;
  if (h.wind_speed_10m[k] > 40) n -= 3; else if (h.wind_speed_10m[k] > 25) n -= 1.5;
  if (h.wind_gusts_10m[k] > 60) n -= 2;
  if ((h.uv_index[k] || 0) > 7) n -= 1.5;
  if (h.is_day[k] !== 1) n -= 2;
  if (h.weather_code[k] >= 95) n = 0;
  return begrenze(n, 0, 10);
}
// Bestes Zeitfenster (dauer Stunden am Stück) aus einer Liste von Stunden
function besteZeitfenster(stunden, dauer) {
  let beste = null;
  for (let a = 0; a + dauer <= stunden.length; a++) {
    const teil = stunden.slice(a, a + dauer);
    if (teil[dauer - 1] - teil[0] !== dauer - 1) continue;   // nur zusammenhängende Stunden
    const note = mittel(teil.map(sportNote));
    if (!beste || note > beste.note) beste = { start: teil[0], note };
  }
  return beste;
}

const POLLEN = [
 { key: "alder_pollen",   name: T("Erle", "Σκλήθρα"),     grenzen: [1, 20, 100] },
 { key: "birch_pollen",   name: T("Birke", "Σημύδα"),    grenzen: [1, 20, 100] },
 { key: "grass_pollen",   name: T("Gräser", "Αγρωστώδη"),   grenzen: [1, 10, 50] },
 { key: "mugwort_pollen", name: T("Beifuß", "Αρτεμισία"),   grenzen: [1, 5, 25] },
 { key: "ragweed_pollen", name: T("Ambrosia", "Αμβροσία"), grenzen: [1, 5, 25] },
 { key: "olive_pollen",   name: T("Olive", "Ελιά"),    grenzen: [1, 20, 100] },
];
const POLLEN_STUFEN = [[T("keine", "καθόλου"), 0], [T("gering", "χαμηλή"), 1], [T("mittel", "μέτρια"), 2], [T("hoch", "υψηλή"), 4]]; // [Name, Farbklasse]
function pollenStufe(wert, grenzen) {
  if (wert == null || wert < grenzen[0]) return 0;
  if (wert < grenzen[1]) return 1;
  if (wert < grenzen[2]) return 2;
  return 3;
}
// Position der aktuellen Stunde in den Luft-Daten
function luftJetzt() {
  if (!S.luft?.hourly) return -1;
  return Math.max(0, S.luft.hourly.time.indexOf(S.w.current.time.slice(0, 13) + ":00"));
}

function zeigeFuerDich() {
  const h = S.w.hourly, c = S.w.current, d = S.w.daily, t0 = S.heute;

  // ---- Sport ----
  const naechste = [];
  for (let k = S.jetztStd; k < S.jetztStd + 36 && k < h.time.length; k++) naechste.push(k);
  const noteJetzt = sportNote(S.jetztStd);
  const beste = besteZeitfenster(naechste.filter((k) => h.is_day[k] === 1), 2);
  const streifen = naechste.map((k) => {
    const n = sportNote(k);
    return `<div title="${h.time[k].slice(11, 16)}${T(" Uhr", "")}: ${runde(n, 1)}/10" style="height:${10 + n * 9}%; background:${notenFarbe(n)}"></div>`;
  }).join("");
 const sportText = noteJetzt >= 7 ? T("Gute Bedingungen für Sport im Freien.", "Καλές συνθήκες για άθληση σε εξωτερικό χώρο.") : noteJetzt >= 4 ? T("Eingeschränkt geeignete Bedingungen.", "Συνθήκες με περιορισμούς.") : T("Ungünstige Bedingungen für Sport im Freien.", "Δυσμενείς συνθήκες για άθληση σε εξωτερικό χώρο.");

  // ---- Allergie ----
  let allergieHTML;
  const li = luftJetzt();
  if (li < 0 || S.luft.hourly.birch_pollen == null) {
    allergieHTML = `<p>${T("Pollen-Daten gibt es leider nur für Europa – hier nicht verfügbar.", "Δεδομένα γύρης υπάρχουν μόνο για την Ευρώπη – δεν είναι διαθέσιμα εδώ.")}</p>`;
  } else {
    const werte = POLLEN.map((p) => {
      const reihe = S.luft.hourly[p.key] || [];
      const max24 = Math.max(0, ...reihe.slice(li, li + 24).filter((x) => x != null));
      return { ...p, max24, stufe: pollenStufe(max24, p.grenzen) };
    });
    const aktiv = werte.filter((p) => p.stufe > 0).sort((a, b) => b.stufe - a.stufe);
    const regenBald = d.precipitation_probability_max[t0] >= 60;
    allergieHTML = aktiv.length
      ? aktiv.map((p) => `<div class="liste-zeile"><span>${p.name}</span><span class="pille stufe-${POLLEN_STUFEN[p.stufe][1]}">${POLLEN_STUFEN[p.stufe][0]}</span></div>`).join("")
        + `<p class="klein">${regenBald ? T("Erwarteter Regen senkt die Pollenkonzentration. ", "Η αναμενόμενη βροχή μειώνει τη γύρη. ") : ""}${T("Lüften: in der Stadt eher morgens, auf dem Land eher abends.", "Αερισμός: στην πόλη καλύτερα το πρωί, στην εξοχή καλύτερα το βράδυ.")}</p>`
      : `<p>${T("Derzeit keine nennenswerte Pollenbelastung.", "Αυτή τη στιγμή δεν υπάρχει αξιόλογη επιβάρυνση από γύρη.")}</p>`;
  }

  // ---- Foto ----
  const start = ortsMitternacht(d.time[t0]);
  const sz = ASTRO.sonnenZeiten(start, S.ort.lat, S.ort.lon);
  const stdUntergang = h.time.indexOf(d.sunset[t0].slice(0, 13) + ":00");
  const wolkenAbend = h.cloud_cover[stdUntergang] ?? c.cloud_cover;
  const tiefeWolken = h.cloud_cover_low[stdUntergang] ?? 0;
  const abendrot = wolkenAbend >= 25 && wolkenAbend <= 75 && tiefeWolken < 40 ? [T("gut", "καλή"), 0]
   : wolkenAbend < 25 ? [T("klar, eher schlicht", "καθαρός, μάλλον απλός"), 2] : [T("eher grau", "μάλλον γκρίζος"), 4];
  const nebelChance = c.temperature_2m - c.dew_point_2m < 2 && c.wind_speed_10m < 10;
 const fotoText = nebelChance ? T("Nebel wahrscheinlich – geeignet für stimmungsvolle Aufnahmen.", "Πιθανή ομίχλη – ιδανική για ατμοσφαιρικές λήψεις.") :
   abendrot[1] === 0 ? T("Günstige Bewölkung für einen farbigen Sonnenuntergang.", "Ευνοϊκή νεφοκάλυψη για πολύχρωμο ηλιοβασίλεμα.") :
   T("Weiches, warmes Licht während der goldenen Stunde.", "Απαλό, ζεστό φως κατά τη χρυσή ώρα.");

  // ---- Biowetter (vereinfachte eigene Einschätzung) ----
  const bio = biowetter();

  $("tab-fuerdich").innerHTML = `
    <div class="raster gleich">
      <section class="karte">
        <h2>${T("Outdoor-Sport", "Αθλητισμός σε εξωτερικό χώρο")}</h2>
        ${notizHTML(sportText)}
        <div class="note">
          <div class="note-kreis" style="background:${notenFarbe(noteJetzt)}">${runde(noteJetzt)}</div>
          <div class="note-text"><strong>${T("Jetzt", "Τώρα")}: ${runde(noteJetzt, 1)} / 10</strong>
            ${beste ? `${T("Bestes Fenster", "Καλύτερο διάστημα")}: ${wochentag(h.time[beste.start].slice(0, 10))} ${h.time[beste.start].slice(11, 16)}${T(" Uhr (2 Std.)", " (2 ώρες)")}` : ""}</div>
        </div>
        <div class="streifen">${streifen}</div>
        <div class="streifen-achse"><span>${T("jetzt", "τώρα")}</span><span>+12 h</span><span>+24 h</span><span>+36 h</span></div>
        <p class="klein">${T("Bewertet: gefühlte Temperatur, Regen, Wind, Böen, UV und Tageslicht.", "Αξιολογούνται: αίσθηση θερμοκρασίας, βροχή, άνεμος, ριπές, UV και φως ημέρας.")}</p>
      </section>

      <section class="karte">
        <h2>${T("Allergiker", "Για αλλεργικούς")}</h2>
        <p class="klein">${T("Höchste erwartete Belastung in den nächsten 24 Stunden.", "Μέγιστη αναμενόμενη επιβάρυνση τις επόμενες 24 ώρες.")}</p>
        ${allergieHTML}
        <p class="klein">${T("Feinstaub &amp; alle Details: Reiter „Luft &amp; Pollen“.", "Σωματίδια &amp; λεπτομέρειες: καρτέλα «Αέρας &amp; γύρη».")}</p>
      </section>

      <section class="karte">
        <h2>${T("Fotografen", "Για φωτογράφους")}</h2>
        ${notizHTML(fotoText)}
        <div class="zeiten">
          <span>${T("Blaue Stunde morgens", "Μπλε ώρα πρωί")}</span><span>${ortsUhr(sz.blauAuf)} – ${ortsUhr(sz.blauEndeMorgen)}</span>
          <span>${T("Goldene Stunde morgens", "Χρυσή ώρα πρωί")}</span><span>${ortsUhr(sz.blauEndeMorgen)} – ${ortsUhr(sz.goldEndeMorgen)}</span>
          <span>${T("Goldene Stunde abends", "Χρυσή ώρα βράδυ")}</span><span>${ortsUhr(sz.goldStartAbend)} – ${ortsUhr(sz.blauStartAbend)}</span>
          <span>${T("Blaue Stunde abends", "Μπλε ώρα βράδυ")}</span><span>${ortsUhr(sz.blauStartAbend)} – ${ortsUhr(sz.blauAb)}</span>
          <span>${T("Abendrot-Chance", "Πιθανότητα κόκκινου ηλιοβασιλέματος")}</span><span><span class="pille stufe-${abendrot[1]}">${abendrot[0]}</span></span>
          <span>${T("Wolken zum Sonnenuntergang", "Σύννεφα στη δύση")}</span><span>${wolkenAbend} %</span>
          <span>${T("Sichtweite jetzt", "Ορατότητα τώρα")}</span><span>${runde(c.visibility / 1000, 1)} km</span>
          <span>${T("Nebel-Chance", "Πιθανότητα ομίχλης")}</span><span>${nebelChance ? T("ja", "ναι") : T("nein", "όχι")}</span>
        </div>
      </section>

      <section class="karte">
        <h2>${T("Biowetter", "Βιοκαιρός")}</h2>
        ${notizHTML(bio.text)}
        <div class="note">
          <div class="note-kreis stufe-${[0, 2, 4][bio.stufe]}">${["I", "II", "III"][bio.stufe]}</div>
          <div class="note-text"><strong>${T("Belastung", "Επιβάρυνση")}: ${[T("gering", "χαμηλή"), T("mäßig", "μέτρια"), T("stark", "έντονη")][bio.stufe]}</strong>${bio.gruende.length ? bio.gruende.join(" · ") : T("keine besonderen Reize", "χωρίς ιδιαίτερες επιδράσεις")}</div>
        </div>
        <p class="klein">${T("Eigene, vereinfachte Einschätzung aus Luftdruck, Temperatursprung, Schwüle und Kälte – kein offizielles DWD-Biowetter und keine medizinische Beratung.", "Δική μας απλοποιημένη εκτίμηση από ατμοσφαιρική πίεση, μεταβολή θερμοκρασίας, υγρασία και κρύο – όχι επίσημη πρόγνωση και όχι ιατρική συμβουλή.")}</p>
      </section>
    </div>`;
}

function biowetter() {
  const h = S.w.hourly, c = S.w.current, d = S.w.daily, k = S.jetztStd;
  let punkte = 0;
  const gruende = [], betroffen = new Set();
  const druck24 = h.surface_pressure[k - 24] != null ? c.surface_pressure - h.surface_pressure[k - 24] : 0;
  if (Math.abs(druck24) >= 8) punkte += 2; else if (Math.abs(druck24) >= 4) punkte += 1;
  if (druck24 <= -4) { gruende.push(`${T("Luftdruck fällt", "Η πίεση πέφτει")} (${runde(druck24)} hPa/24 h)`); betroffen.add(T("Kopfschmerz & Migräne", "πονοκέφαλος & ημικρανία")).add(T("Kreislauf", "κυκλοφορικό")); }
  if (druck24 >= 4)  { gruende.push(`${T("Luftdruck steigt", "Η πίεση ανεβαίνει")} (+${runde(druck24)} hPa/24 h)`); betroffen.add(T("Blutdruck", "αρτηριακή πίεση")); }
  const sprung = d.temperature_2m_max[S.heute] - d.temperature_2m_max[S.heute - 1];
  if (Math.abs(sprung) >= 6) punkte += 2; else if (Math.abs(sprung) >= 3) punkte += 1;
  if (Math.abs(sprung) >= 3) { gruende.push(`${T("Temperatursprung", "Μεταβολή θερμοκρασίας")} ${sprung > 0 ? "+" : ""}${runde(sprung)}°`); betroffen.add(T("Kreislauf", "κυκλοφορικό")); }
  if (c.dew_point_2m >= 16) { punkte += 2; gruende.push(T("schwül", "αποπνικτικά")); betroffen.add(T("Herz & Kreislauf", "καρδιά & κυκλοφορικό")); }
  if (c.apparent_temperature >= 30) { punkte += 2; gruende.push(T("Hitze", "ζέστη")); betroffen.add(T("Herz & Kreislauf", "καρδιά & κυκλοφορικό")); }
  if (c.apparent_temperature <= -5) { punkte += 1; gruende.push(T("Kältereiz", "έντονο κρύο")); betroffen.add(T("Atemwege", "αναπνευστικό")).add(T("Rheuma", "ρευματισμοί")); }
  const stufe = punkte >= 4 ? 2 : punkte >= 2 ? 1 : 0;
 const text = stufe === 0 ? T("Geringe wetterbedingte Belastung.", "Χαμηλή επιβάρυνση από τον καιρό.")
   : `${T("Wetterfühlige Personen können Beschwerden bemerken, insbesondere", "Άτομα ευαίσθητα στον καιρό μπορεί να νιώσουν ενοχλήσεις, ιδίως")}: ${[...betroffen].join(", ")}.`;
  return { stufe, gruende, text };
}

// =============================================================
// REITER 4: LUFT & POLLEN
// =============================================================
function zeigeLuft() {
  const box = $("tab-luft");
  if (!S.luft?.current) {
    box.innerHTML = `<div class="karte">${notizHTML(T("Die Luftdaten konnten nicht geladen werden.", "Τα δεδομένα αέρα δεν φόρτωσαν."))}</div>`;
    return;
  }
  const L = S.luft.current;
  const grenzen = [20, 40, 60, 80, 100];
 const namen = IST_EL ? ["Καλή", "Ικανοποιητική", "Μέτρια", "Κακή", "Πολύ κακή", "Εξαιρετικά κακή"] : ["Gut", "Ordentlich", "Mäßig", "Schlecht", "Sehr schlecht", "Extrem schlecht"];
  const aqi = L.european_aqi;
  const stufe = grenzen.filter((g) => aqi >= g).length;
 const aqiTexte = IST_EL ? ["Πολύ καλή ποιότητα αέρα.", "Καλή ποιότητα αέρα.", "Τα ευαίσθητα άτομα ας περιορίσουν την παρατεταμένη άσκηση έξω.", "Αποφύγετε την έντονη δραστηριότητα έξω.", "Περιορίστε όσο γίνεται την παραμονή έξω.", "Μείνετε έξω μόνο όσο είναι απολύτως απαραίτητο."] : [
    "Sehr gute Luftqualität.",
    "Gute Luftqualität.",
    "Empfindliche Personen sollten längere Anstrengung im Freien reduzieren.",
    "Anstrengende Aktivitäten im Freien vermeiden.",
    "Aufenthalt im Freien möglichst einschränken.",
    "Aufenthalt im Freien auf das Nötigste beschränken.",
  ];

  // Schadstoffe im Vergleich zu den WHO-Richtwerten
  const stoffe = [
   [T("Feinstaub PM2,5", "Σωματίδια PM2,5"), L.pm2_5, 15], [T("Feinstaub PM10", "Σωματίδια PM10"), L.pm10, 45],
   [T("Stickstoffdioxid NO₂", "Διοξείδιο του αζώτου NO₂"), L.nitrogen_dioxide, 25], [T("Ozon O₃", "Όζον O₃"), L.ozone, 100],
  ].map(([name, wert, who]) => {
    const anteil = (wert ?? 0) / who;
    const farbe = anteil < 0.5 ? "#3fae5a" : anteil < 1 ? "#f5b301" : "#db2828";
    return `<div style="margin-bottom:12px">
      <div class="liste-zeile" style="border:0; padding:0"><span>${name}</span><strong>${runde(wert, 1)} µg/m³</strong></div>
      <div class="mess-balken"><i style="width:${Math.min(anteil * 100, 100)}%; background:${farbe}"></i></div>
      <span class="klein">${runde(anteil * 100)} ${T(" % vom WHO-Richtwert", " % του ορίου ΠΟΥ")} (${who})</span></div>`;
  }).join("");

  // Pollen mit Verlauf der nächsten 48 Stunden
  const li = luftJetzt();
  const pollen = POLLEN.map((p) => {
    const reihe = (S.luft.hourly[p.key] || []).slice(li, li + 48);
    if (!reihe.length || reihe.every((x) => x == null)) return "";
    const max = Math.max(1, ...reihe.map((x) => x || 0));
    const st = pollenStufe(L[p.key], p.grenzen);
    const st48 = pollenStufe(max, p.grenzen);
    const balken = reihe.map((x) => `<div style="height:${(x || 0) / max * 100}%; background:${["#3fae5a", "#9ccc3c", "#f5b301", "#db2828"][pollenStufe(x, p.grenzen)]}"></div>`).join("");
    return `<div style="margin-bottom:14px">
      <div class="liste-zeile" style="border:0; padding:0">
        <span><strong>${p.name}</strong> · ${T("jetzt", "τώρα")} ${runde(L[p.key], 1)} ${T("Pollen/m³", "κόκκοι/m³")}</span>
        <span class="pille stufe-${POLLEN_STUFEN[st][1]}">${POLLEN_STUFEN[st][0]}</span></div>
      ${st48 > 0 ? `<div class="streifen" style="height:34px">${balken}</div><span class="klein">${T("nächste 48 h, max.", "επόμενες 48 ώρες, μέγ.")} ${POLLEN_STUFEN[st48][0]}</span>` : `<span class="klein">${T("48 h: keine Belastung", "48 ώρες: χωρίς επιβάρυνση")}</span>`}
    </div>`;
  }).join("");

  box.innerHTML = `
    <div class="raster gleich">
      <section class="karte">
        <h2>${T("Luftqualität (Europäischer Index)", "Ποιότητα αέρα (Ευρωπαϊκός δείκτης)")}</h2>
        <div class="note">
          <div class="note-kreis stufe-${stufe}">${runde(aqi)}</div>
          <div class="note-text"><strong>${namen[stufe]}</strong>${T("0–20 gut · 20–40 ordentlich · 40–60 mäßig · ab 60 schlecht", "0–20 καλή · 20–40 ικανοποιητική · 40–60 μέτρια · από 60 κακή")}</div>
        </div>
        ${notizHTML(aqiTexte[stufe])}
        ${stoffe}
      </section>
      <section class="karte">
        <h2>${T("Pollenflug", "Γύρη")}</h2>
        ${pollen || `<p>${T("Pollen-Daten gibt es nur für Europa.", "Δεδομένα γύρης υπάρχουν μόνο για την Ευρώπη.")}</p>`}
        <p class="klein">${T("Stufen: grobe Einteilung nach Pollen pro m³ Luft. Modelldaten (CAMS/Copernicus) – vergleichbar, aber nicht identisch mit dem DWD-Pollenflug-Index.", "Επίπεδα: χονδρική κατάταξη ανά κόκκους γύρης ανά m³ αέρα. Δεδομένα μοντέλου (CAMS/Copernicus).")}</p>
      </section>
    </div>`;
}

// =============================================================
// REITER 5: ASTRO – Sonne, Mond, Sterne
// =============================================================

// Zeichnet die Bahn eines Himmelskörpers über den Tag als SVG-Kurve
function bogenSVG(hoeheFn, start, symbol, farbe) {
  const B = 600, H = 170, horizont = 120;
  // Erst alle Höhen berechnen, dann so skalieren, dass der höchste Punkt oben ankommt
  const punkte = [];
  for (let m = 0; m <= 24 * 60; m += 15) punkte.push([m, hoeheFn(start + m * 60000)]);
  const maxHoehe = Math.max(20, ...punkte.map((p) => p[1]));
  const y = (h) => horizont - h * (horizont - 22) / maxHoehe;
  const pfad = punkte.map(([m, h], i) => (i ? "L" : "M") + (m / 1440 * B).toFixed(1) + "," + y(h).toFixed(1)).join("");
  const jetzt = Date.now();
  let markierung = "";
  if (jetzt >= start && jetzt < start + ASTRO.TAG_MS) {
    const x = (jetzt - start) / ASTRO.TAG_MS * B, hj = hoeheFn(jetzt);
    markierung = `<text x="${x}" y="${y(hj) + 8}" text-anchor="middle" font-size="24">${symbol}</text>`;
  }
  const achse = [0, 6, 12, 18, 24].map((s) => `<text x="${Math.min(s / 24 * B, B - 14)}" y="${H - 2}" font-size="11" fill="currentColor" opacity=".7">${s} h</text>`).join("");
  return `<svg class="bogen" viewBox="0 0 ${B} ${H}" role="img" aria-label="${T("Verlauf über den Tag", "Πορεία μέσα στη μέρα")}">
    <rect x="0" y="${horizont}" width="${B}" height="${H - horizont - 14}" fill="rgba(0,0,0,.15)" rx="6"/>
    <line x1="0" y1="${horizont}" x2="${B}" y2="${horizont}" stroke="currentColor" stroke-opacity=".5" stroke-dasharray="4 4"/>
    <path d="${pfad}" fill="none" stroke="${farbe}" stroke-width="3" stroke-linecap="round"/>
    ${markierung}${achse}
  </svg>`;
}

function zeigeAstro() {
  const { lat, lon } = S.ort, d = S.w.daily, h = S.w.hourly, t0 = S.heute;
  const start = ortsMitternacht(d.time[t0]);
  const sz = ASTRO.sonnenZeiten(start, lat, lon);
  const mz = ASTRO.mondZeiten(start, lat, lon);
  const jetzt = Date.now();
  const mp = ASTRO.mondPhase(jetzt);
  const [phasenName, phasenIcon] = ASTRO.phasenName(mp.phase);
  const mondJetzt = ASTRO.mond(jetzt, lat, lon);
  const sonneJetzt = ASTRO.sonne(jetzt, lat, lon);
  const datum = (ms) => ms ? new Date(ms + S.off * 1000).toISOString().slice(0, 10) : null;
  const vollmond = ASTRO.naechstePhase(jetzt, 0.5), neumond = ASTRO.naechstePhase(jetzt, 1);
  const tageslaenge = d.daylight_duration[t0], gestern = d.daylight_duration[t0 - 1];
  const diffMin = gestern ? Math.round((tageslaenge - gestern) / 60) : 0;
  const dauer = (s) => `${Math.floor(s / 3600)} ${T("h", "ώρ.")} ${String(Math.round(s % 3600 / 60)).padStart(2, "0")} ${T("min", "λεπ.")}`;

  // Sternguck-Chance heute Nacht: Wolken zwischen 22 und 2 Uhr + Mondlicht
  const nacht = h.time.map((t, k) => k).filter((k) => {
    const t = h.time[k];
    return (t.startsWith(d.time[t0]) && +t.slice(11, 13) >= 22) || (t.startsWith(d.time[t0 + 1]) && +t.slice(11, 13) < 3);
  });
  const nachtWolken = mittel(nacht.map((k) => h.cloud_cover[k]));
  let sterne = 10 - nachtWolken / 10 - mp.beleuchtet * 3;
  sterne = begrenze(sterne, 0, 10);
 const sternText = nachtWolken > 70 ? T("Überwiegend bewölkt – ungünstige Beobachtungsbedingungen.", "Κυρίως συννεφιά – δυσμενείς συνθήκες παρατήρησης.") :
   mp.beleuchtet > 0.7 ? T("Helles Mondlicht überstrahlt lichtschwache Objekte; gut geeignet zur Mondbeobachtung.", "Το έντονο σεληνόφως κρύβει τα αμυδρά αντικείμενα· ιδανικό για παρατήρηση της Σελήνης.") :
   T("Gute Bedingungen für die Himmelsbeobachtung abseits von Lichtquellen.", "Καλές συνθήκες για παρατήρηση του ουρανού μακριά από φώτα.");

  $("tab-astro").innerHTML = `
    <div class="raster gleich">
      <section class="karte">
        <h2>${T("Sonnenverlauf heute", "Πορεία του ήλιου σήμερα")}</h2>
        ${bogenSVG((t) => ASTRO.sonne(t, lat, lon).hoehe, start, "☀️", "#ffd36e")}
        <div class="zeiten">
          <span>${T("Nacht endet (astron. Dämmerung)", "Τέλος νύχτας (αστρον. λυκαυγές)")}</span><span>${ortsUhr(sz.astroAuf)}</span>
          <span>${T("Blaue Stunde", "Μπλε ώρα")}</span><span>${ortsUhr(sz.blauAuf)}</span>
          <span>${T("Sonnenaufgang", "Ανατολή ηλίου")}</span><span>${ortsUhr(sz.aufgang)}</span>
          <span>${T("Höchststand", "Μέγιστο ύψος")}</span><span>${ortsUhr(sz.mittag)} · ${runde(sz.maxHoehe)}°</span>
          <span>${T("Sonnenuntergang", "Δύση ηλίου")}</span><span>${ortsUhr(sz.untergang)}</span>
          <span>${T("Richtig dunkel ab", "Πλήρες σκοτάδι από")}</span><span>${ortsUhr(sz.astroAb)}</span>
          <span>${T("Tageslänge", "Διάρκεια ημέρας")}</span><span>${dauer(tageslaenge)} (${diffMin >= 0 ? "+" : ""}${diffMin} ${T("min", "λεπ.")})</span>
          <span>${T("Sonne gerade", "Ήλιος τώρα")}</span><span>${runde(sonneJetzt.hoehe)}° ${T("hoch", "ύψος")}, ${windRichtung(sonneJetzt.richtung)}</span>
        </div>
      </section>

      <section class="karte">
        <h2>${T("Mondverlauf heute", "Πορεία της Σελήνης σήμερα")}</h2>
        ${bogenSVG((t) => ASTRO.mond(t, lat, lon).hoehe, start, phasenIcon, "#c8d4ff")}
        <div style="display:flex; gap:16px; align-items:center; margin-bottom:10px">
          <div class="mond-gross">${phasenIcon}</div>
          <div><strong style="font-size:1.2rem">${phasenName}</strong><br>${runde(mp.beleuchtet * 100)} ${T(" % beleuchtet", " % φωτισμένη")}</div>
        </div>
        <div class="zeiten">
          <span>${T("Mondaufgang", "Ανατολή Σελήνης")}</span><span>${mz.aufgang ? ortsUhr(mz.aufgang) : T("heute nicht", "όχι σήμερα")}</span>
          <span>${T("Monduntergang", "Δύση Σελήνης")}</span><span>${mz.untergang ? ortsUhr(mz.untergang) : T("heute nicht", "όχι σήμερα")}</span>
          <span>${T("Mond gerade", "Σελήνη τώρα")}</span><span>${runde(mondJetzt.hoehe)}° ${mondJetzt.hoehe < 0 ? T("(unter dem Horizont)", "(κάτω από τον ορίζοντα)") : T("hoch, ", "ύψος, ") + windRichtung(mondJetzt.richtung)}</span>
          <span>${T("Nächster Vollmond", "Επόμενη πανσέληνος")}</span><span>${vollmond ? datumDE(datum(vollmond)) : "–"}</span>
          <span>${T("Nächster Neumond", "Επόμενη νέα σελήνη")}</span><span>${neumond ? datumDE(datum(neumond)) : "–"}</span>
        </div>
      </section>

      <section class="karte breit">
        <h2>${T("Beobachtungsbedingungen heute Nacht", "Συνθήκες παρατήρησης απόψε")}</h2>
        ${notizHTML(sternText)}
        <div class="note">
          <div class="note-kreis" style="background:${notenFarbe(sterne)}">${runde(sterne)}</div>
          <div class="note-text"><strong>${runde(sterne, 1)} / 10</strong>${T("Wolken 22–3 Uhr", "Σύννεφα 22:00–03:00")}: ${runde(nachtWolken)} % · ${T("Mondlicht", "Σεληνόφως")}: ${runde(mp.beleuchtet * 100)} % · ${T("dunkel ab", "σκοτάδι από")} ${ortsUhr(sz.astroAb)}</div>
        </div>
        <p class="klein">${T("Sonne und Mond werden direkt in der App berechnet (Genauigkeit ca. 1–2 Minuten).", "Ήλιος και Σελήνη υπολογίζονται μέσα στην εφαρμογή (ακρίβεια περίπου 1–2 λεπτά).")}</p>
      </section>
    </div>`;
}

// =============================================================
// REITER 6: RADAR – Zusatzkarten (Regen-Ticker, Blitze)
// =============================================================
function zeigeRadarExtras() {
  const h = S.w.hourly, m = S.w.minutely_15;
  // Regen in den nächsten 2 Stunden (15-Minuten-Schritte)
 let ticker = `<p>${T("Keine Kurzfrist-Daten verfügbar.", "Δεν υπάρχουν βραχυπρόθεσμα δεδομένα.")}</p>`;
  if (m?.precipitation?.length) {
    const werte = m.precipitation.slice(0, 8);
    const max = Math.max(0.5, ...werte);
    const trocken = werte.every((x) => !x);
    const ersterRegen = werte.findIndex((x) => x > 0);
    ticker = `<div class="ticker">${werte.map((x) => `<div style="height:${(x || 0) / max * 100}%"></div>`).join("")}</div>
      <div class="streifen-achse"><span>${T("jetzt", "τώρα")}</span><span>+1 h</span><span>+2 h</span></div>
      <p>${trocken ? T("In den nächsten 2 Stunden wird kein Niederschlag erwartet.", "Δεν αναμένεται βροχόπτωση τις επόμενες 2 ώρες.") :
        ersterRegen === 0 ? `${T("Aktuell Niederschlag", "Βρέχει τώρα")} (${runde(werte[0], 1)} mm ${T("in 15 min", "σε 15 λεπτά")}).` :
        `${T("Niederschlag ab ca.", "Βροχόπτωση αναμένεται από τις")} ${m.time[ersterRegen].slice(11, 16)}${T(" Uhr erwartet", " περίπου")}.`}</p>`;
  }
  // Gewitter-Risiko aus der Gewitter-Energie (CAPE) der nächsten 12 Stunden
  const cape = Math.max(0, ...h.cape.slice(S.jetztStd, S.jetztStd + 12).filter((x) => x != null));
  const gewitterCode = h.weather_code.slice(S.jetztStd, S.jetztStd + 12).some((c) => c >= 95);
  const risiko = gewitterCode || cape > 2500 ? [3, T("hoch", "υψηλός")] : cape > 1000 ? [2, T("mäßig", "μέτριος")] : cape > 300 ? [1, T("gering", "χαμηλός")] : [0, T("sehr gering", "πολύ χαμηλός")];

  $("radar-extras").innerHTML = `
    <div class="raster gleich">
      <section class="karte">
        <h2>${T("Niederschlag in den nächsten 2 Stunden", "Βροχόπτωση τις επόμενες 2 ώρες")}</h2>
        ${ticker}
      </section>
      <section class="karte">
        <h2>${T("Blitzortung &amp; Gewitter", "Κεραυνοί &amp; καταιγίδες")}</h2>
        <div class="note">
          <div class="note-kreis stufe-${[0, 2, 3, 4][risiko[0]]}">⚡</div>
          <div class="note-text"><strong>${T("Gewitter-Risiko", "Κίνδυνος καταιγίδας")}: ${risiko[1]}</strong>${T("nächste 12 h · Gewitter-Energie (CAPE) bis", "επόμενες 12 ώρες · ενέργεια καταιγίδας (CAPE) έως")} ${runde(cape)} J/kg</div>
        </div>
        <p>${T("Blitzeinschläge in Echtzeit zeigt das Blitzortungs-Netzwerk:", "Κεραυνούς σε πραγματικό χρόνο δείχνει το δίκτυο εντοπισμού κεραυνών:")}</p>
        <a class="knopf voll" href="https://www.lightningmaps.org/" target="_blank" rel="noopener">${T("LightningMaps öffnen", "Άνοιγμα LightningMaps")}</a>
        <a class="knopf" href="https://map.blitzortung.org/" target="_blank" rel="noopener">Blitzortung.org</a>
        <p class="klein">${T("Die Blitzdaten dürfen nicht eingebettet werden und öffnen sich daher in einem neuen Fenster.", "Τα δεδομένα κεραυνών ανοίγουν σε νέο παράθυρο.")}</p>
      </section>
    </div>`;
}

// =============================================================
// REITER 7: UNWETTERWARNUNGEN
// =============================================================
function zeigeWarnungen() {
  const box = $("tab-warnungen");
  const amtlich = S.warn?.alerts;
  const zeit = (iso) => iso ? new Date(iso).toLocaleString(LOCALE, { weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : T("offen", "ανοιχτό");

  let amtlichHTML;
  if (!amtlich) {
   amtlichHTML = `<p>${T("Amtliche Warnungen gibt es hier nur für Orte in Deutschland (Deutscher Wetterdienst).", "Επίσημες προειδοποιήσεις υπάρχουν εδώ μόνο για τη Γερμανία. Για την Ελλάδα δείτε την ΕΜΥ:")}</p>${IST_EL ? `<a class="knopf voll" href="https://www.emy.gr/" target="_blank" rel="noopener">ΕΜΥ – emy.gr</a>` : ""}`;
  } else if (!amtlich.length) {
   amtlichHTML = `<p>${T("Für diesen Ort liegen derzeit keine amtlichen Warnungen vor.", "Δεν υπάρχουν αυτή τη στιγμή επίσημες προειδοποιήσεις για αυτή την τοποθεσία.")}</p>`;
  } else {
    amtlichHTML = amtlich.map((a) => `
      <div class="warnung ${esc(a.severity)}">
        <h3>${esc((IST_EL && a.headline_en) || a.headline_de || a.event_de)}</h3>
        <span class="klein">${zeit(a.onset || a.effective)} ${T("bis", "έως")} ${zeit(a.expires)}</span>
        <p>${esc((IST_EL && a.description_en) || a.description_de)}</p>
        ${a.instruction_de ? `<p><strong>${T("Was tun?", "Τι να κάνετε;")}</strong> ${esc((IST_EL && a.instruction_en) || a.instruction_de)}</p>` : ""}
      </div>`).join("");
  }

  box.innerHTML = `
    <section class="karte">
      <h2>${T("Amtliche Unwetterwarnungen (DWD)", "Επίσημες προειδοποιήσεις (DWD, Γερμανία)")}</h2>
      ${amtlichHTML}
    </section>`;
}

// =============================================================
// REITER 8: HISTORIE
// =============================================================
function zeigeHistorie() {
  const d = S.w.daily, t0 = S.heute;
  const tage = [];
  for (let i = 0; i <= t0; i++) tage.push(i);   // letzte 7 Tage + heute

  // Balkendiagramm: Temperatur-Spanne (oben) und Regen (unten)
  const B = 600, H = 230, oben = 20, unten = 150, regenH = 40;
  const tmin = Math.min(...tage.map((i) => d.temperature_2m_min[i])) - 2;
  const tmax = Math.max(...tage.map((i) => d.temperature_2m_max[i])) + 2;
  const y = (t) => oben + (tmax - t) / (tmax - tmin) * (unten - oben);
  const breite = B / tage.length;
  const maxRegen = Math.max(5, ...tage.map((i) => d.precipitation_sum[i] || 0));
  const svgTeile = tage.map((i, n) => {
    const x = n * breite + breite / 2;
    const lo = d.temperature_2m_min[i], hi = d.temperature_2m_max[i], r = d.precipitation_sum[i] || 0;
    const rh = r / maxRegen * regenH;
    return `
      <rect x="${x - 9}" y="${y(hi)}" width="18" height="${Math.max(y(lo) - y(hi), 2)}" rx="9" fill="url(#tempVerlauf)"/>
      <text x="${x}" y="${y(hi) - 5}" text-anchor="middle" font-weight="700">${runde(hi)}°</text>
      <text x="${x}" y="${y(lo) + 14}" text-anchor="middle" opacity=".75">${runde(lo)}°</text>
      <rect x="${x - 12}" y="${unten + 30 + regenH - rh}" width="24" height="${rh}" fill="#6ec6ff" rx="3"/>
      ${r > 0 ? `<text x="${x}" y="${unten + 26 + regenH - rh}" text-anchor="middle" font-size="10">${runde(r, 1)}</text>` : ""}
      <text x="${x}" y="${H - 2}" text-anchor="middle">${i === t0 ? T("Heute", "Σήμερα") : wochentag(d.time[i])}</text>`;
  }).join("");

  const vergangen = tage.slice(0, -1);
  const waermster = vergangen.reduce((a, b) => d.temperature_2m_max[b] > d.temperature_2m_max[a] ? b : a, vergangen[0]);
  const regenGesamt = summe(vergangen.map((i) => d.precipitation_sum[i]));
  const sonneGesamt = summe(vergangen.map((i) => d.sunshine_duration[i])) / 3600;

  $("tab-historie").innerHTML = `
    <div class="raster gleich">
      <section class="karte breit">
        <h2>${T("Die letzten 7 Tage", "Οι τελευταίες 7 ημέρες")}</h2>
        <svg class="diagramm" viewBox="0 0 ${B} ${H}" role="img" aria-label="${T("Temperatur und Regen der letzten 7 Tage", "Θερμοκρασία και βροχή των τελευταίων 7 ημερών")}">
          <defs><linearGradient id="tempVerlauf" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stop-color="#6ec6ff"/><stop offset=".5" stop-color="#ffd36e"/><stop offset="1" stop-color="#ff7a45"/>
          </linearGradient></defs>
          ${svgTeile}
          <text x="0" y="${unten + 24}" font-size="10" opacity=".7">${T("Regen (mm)", "Βροχή (mm)")}</text>
        </svg>
        <div class="details">
          ${detail(T("Wärmster Tag", "Θερμότερη μέρα"), `${wochentag(d.time[waermster], true)}`, runde(d.temperature_2m_max[waermster]) + " °C")}
          ${detail(T("Regen gesamt", "Συνολική βροχή"), runde(regenGesamt, 1) + " mm")}
          ${detail(T("Sonne gesamt", "Συνολική ηλιοφάνεια"), runde(sonneGesamt, 1) + T(" Std.", " ώρ."))}
        </div>
      </section>
      <section class="karte breit">
        <h2>${T("Dieser Tag in der Vergangenheit", "Αυτή η μέρα στο παρελθόν")}</h2>
        
        <div class="vergleich" id="vergangenheit"><p>${T("Lade Archiv …", "Φόρτωση αρχείου …")}</p></div>
        <p class="klein">${T("Archivdaten seit 1940 (ERA5-Reanalyse über Open-Meteo).", "Δεδομένα αρχείου από το 1940 (ERA5 μέσω Open-Meteo).")}</p>
      </section>
    </div>`;
  ladeVergangenheit();
}

let vergangenheitFuer = null;   // verhindert doppeltes Laden für denselben Ort
async function ladeVergangenheit() {
  const schluessel = S.ort.lat + "," + S.ort.lon + "," + S.w.daily.time[S.heute];
  if (vergangenheitFuer === schluessel && S.archiv) return zeichneVergangenheit();
  vergangenheitFuer = schluessel;
  const heute = S.w.daily.time[S.heute];
  const jahre = [1, 5, 10, 25, 50];
  const anfragen = jahre.map(async (n) => {
    let datum = (+heute.slice(0, 4) - n) + heute.slice(4);
    if (datum.endsWith("02-29")) datum = datum.slice(0, 8) + "28";   // Schaltjahr-Falle
    const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${S.ort.lat}&longitude=${S.ort.lon}`
      + `&start_date=${datum}&end_date=${datum}&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum&timezone=auto`;
    const r = await fetch(url);
    if (!r.ok) throw new Error();
    const j = await r.json();
    return { n, datum, max: j.daily.temperature_2m_max[0], min: j.daily.temperature_2m_min[0], code: j.daily.weather_code[0], regen: j.daily.precipitation_sum[0] };
  });
  const ergebnisse = await Promise.allSettled(anfragen);
  S.archiv = ergebnisse.filter((e) => e.status === "fulfilled").map((e) => e.value);
  zeichneVergangenheit();
}
function zeichneVergangenheit() {
  const box = $("vergangenheit");
  if (!box) return;
  if (!S.archiv?.length) { box.innerHTML = `<p>${T("Archiv gerade nicht erreichbar.", "Το αρχείο δεν είναι διαθέσιμο αυτή τη στιγμή.")}</p>`; return; }
  const heuteMax = S.w.daily.temperature_2m_max[S.heute];
  box.innerHTML = S.archiv.map((a) => {
    const wi = wetterInfo(a.code);
    const diff = heuteMax - a.max;
    return `<div class="detail">
      <span>${T(`vor ${a.n} Jahr${a.n > 1 ? "en" : ""}`, `πριν από ${a.n} ${a.n > 1 ? "χρόνια" : "χρόνο"}`)} · ${datumDE(a.datum)}</span>
      <strong>${wi.icon} ${runde(a.max)}° / ${runde(a.min)}°</strong>
      <em>${wi.text}${a.regen > 0 ? ", " + runde(a.regen, 1) + " mm" : ""}<br>${T("heute", "σήμερα")} ${Math.abs(diff) < 1 ? T("ähnlich", "παρόμοια") : runde(Math.abs(diff)) + "° " + (diff > 0 ? T("wärmer", "θερμότερα") : T("kälter", "ψυχρότερα"))}</em>
    </div>`;
  }).join("");
}
