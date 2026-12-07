// =============================================================
// kinder.js – Kinder-Modus mit einfacher Sprache
// Kurze Sätze, Du-Form, große Bilder. Eine einzige Seite statt 9 Reitern.
// =============================================================

// ---------- 1. Ein Modus an oder aus ----------
// Wir merken uns den Modus am <html>-Element (data-modus="kinder").
// Das CSS blendet dann die Reiter aus und die Kinder-Seite ein.
function istKinderModus() { return document.documentElement.dataset.modus === "kinder"; }

function setzeKinderModus(an) {
  if (an) document.documentElement.dataset.modus = "kinder";
  else delete document.documentElement.dataset.modus;
  speicher.schreiben("wetter-kinder-modus", an);
  const knopf = $("kinder-btn");
  knopf.textContent = an ? "Normale Ansicht" : "Kinder-Modus";
  knopf.setAttribute("aria-pressed", an);
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  scrollTo(0, 0);
}

// ---------- 2. Wetter in Kinder-Wörtern ----------
function temperaturWort(t) {
  if (t < 0)  return "eiskalt";
  if (t < 8)  return "kalt";
  if (t < 15) return "kühl";
  if (t < 22) return "angenehm";
  if (t < 28) return "warm";
  return "heiß";
}
function wetterSatz(stimmung, istTag) {
  return {
    sonnig:   istTag ? "Die Sonne scheint." : "Der Himmel ist klar. Vielleicht siehst du Sterne.",
    wolkig:   "Am Himmel sind viele Wolken.",
    nebel:    "Es ist neblig. Man sieht nicht weit.",
    regen:    "Es regnet.",
    schnee:   "Es schneit!",
    gewitter: "Es gibt ein Gewitter. Bleib lieber drinnen.",
  }[stimmung];
}
// Dasselbe für morgen (Zukunft)
function wetterSatzMorgen(stimmung) {
  return {
    sonnig: "Die Sonne wird scheinen.", wolkig: "Es wird bewölkt.", nebel: "Es wird neblig.",
    regen: "Es wird regnen.", schnee: "Es wird schneien!", gewitter: "Es kann Gewitter geben.",
  }[stimmung];
}
function windWort(kmh) {
  if (kmh < 6)  return "Es ist fast windstill.";
  if (kmh < 20) return "Der Wind weht ein bisschen.";
  if (kmh < 40) return "Es ist windig. Gut zum Drachen steigen!";
  return "Es ist sehr stürmisch. Pass gut auf!";
}

// Wer erklärt das Wetter? Jede Figur hat "ihr" Wetter.
function kinderFigur(stimmung, istTag) {
  if (stimmung === "regen") return "mick";
  if (stimmung === "schnee" || stimmung === "gewitter") return "biskoti";
  if (stimmung === "sonnig" && istTag) return "kiki";
  return "joti";
}

// Ein Wissens-Satz passend zum Wetter
const WUSSTEST_DU = {
  sonnig:   "Das Licht der Sonne braucht ungefähr 8 Minuten, bis es bei uns auf der Erde ist.",
  nacht:    "Der Mond leuchtet nicht selbst. Er wird von der Sonne angestrahlt.",
  wolkig:   "Wolken bestehen aus ganz winzigen Wassertröpfchen. Manche auch aus Eis.",
  nebel:    "Nebel ist eigentlich eine Wolke, die ganz unten am Boden liegt.",
  regen:    "Kleine Regentropfen sind fast ganz rund – nicht spitz wie auf Bildern.",
  schnee:   "Schneekristalle haben fast immer sechs Arme. Schau mal mit einer Lupe!",
  gewitter: "Zähl die Sekunden zwischen Blitz und Donner und teil sie durch 3. So viele Kilometer ist das Gewitter weg.",
};

// ---------- 3. Was ziehe ich an? (Bildkarten) ----------
function kleidungKarten(gefuehlt, regenProzent, stimmung, uv, istTag) {
  const k = [];
  if (gefuehlt < 5)       k.push(["🧥", "Winterjacke"], ["🧣", "Schal und Mütze"]);
  else if (gefuehlt < 12) k.push(["🧥", "Jacke"]);
  else if (gefuehlt < 18) k.push(["👕", "Pulli"]);
  else if (gefuehlt < 25) k.push(["👕", "T-Shirt"]);
  else                    k.push(["🩳", "Kurze Hose"], ["🧢", "Kappe"]);
  if (gefuehlt < 2)       k.push(["🧤", "Handschuhe"]);
  if (stimmung === "schnee") k.push(["🥾", "Winterstiefel"]);
  if (regenProzent >= 50 || stimmung === "regen") k.push(["☂️", "Regenjacke oder Schirm"], ["🥾", "Gummistiefel"]);
  if (istTag && uv >= 5)  k.push(["🕶️", "Sonnenbrille"], ["🧴", "Sonnencreme"]);
  if (gefuehlt >= 25)     k.push(["💧", "Viel trinken"]);
  return k;
}

// ---------- 4. Kann ich draußen spielen? (Ampel) ----------
function draussenSpielen() {
  const c = S.w.current;
  const info = wetterInfo(c.weather_code);
  const schlimmeWarnung = (S.warn?.alerts || []).some((a) => ["severe", "extreme"].includes(a.severity));
  if (info.stimmung === "gewitter" || schlimmeWarnung || c.wind_gusts_10m >= 70)
    return ["stufe-4", "Lieber nicht", "Heute ist es draußen gefährlich. Bleib drinnen."];
  if (c.is_day !== 1)
    return ["stufe-2", "Es ist dunkel", "Draußen ist es dunkel. Morgen kannst du wieder spielen."];
  const note = sportNote(S.jetztStd);
  if (note >= 3 && c.apparent_temperature < 0)
    return ["stufe-1", "Ja, aber warm anziehen!", "Es ist eiskalt. Mit Mütze und Handschuhen macht Spielen trotzdem Spaß."];
  if (note >= 6) return ["stufe-0", "Ja!", "Super Wetter zum Spielen. Viel Spaß!"];
  if (note >= 3) return ["stufe-2", "Ja, mit passender Kleidung", "Zieh dich gut an, dann geht es."];
  return ["stufe-3", "Eher drinnen", "Heute ist es draußen ungemütlich. Wie wäre es mit Basteln oder Lesen?"];
}

// ---------- 5. Die Kinder-Seite zeichnen ----------
function kinderDaten() {
  const c = S.w.current, d = S.w.daily, t0 = S.heute, istTag = c.is_day === 1;
  const info = wetterInfo(c.weather_code, istTag);
  const stunde = +c.time.slice(11, 13);
  const gruss = stunde < 11 ? "Guten Morgen!" : stunde < 17 ? "Hallo!" : stunde < 22 ? "Guten Abend!" : "Gute Nacht!";
  const satz = `${wetterSatz(info.stimmung, istTag)} Draußen ist es ${temperaturWort(c.apparent_temperature)}.`;
  // Morgen im Vergleich zu heute
  const m = t0 + 1, diff = d.temperature_2m_max[m] - d.temperature_2m_max[t0];
  const morgenInfo = wetterInfo(d.weather_code[m]);
  const morgenSatz = `Morgen wird es ${Math.abs(diff) < 2 ? "ungefähr so warm wie heute" : diff > 0 ? "wärmer als heute" : "kälter als heute"}. ${wetterSatzMorgen(morgenInfo.stimmung)}`;
  return { c, d, t0, istTag, info, gruss, satz, morgenInfo, morgenSatz, ampel: draussenSpielen() };
}

function zeigeKinder() {
  const k = kinderDaten();
  const { c, d, t0, istTag, info } = k;
  const figur = FIGUREN[kinderFigur(info.stimmung, istTag)];
  const wissen = WUSSTEST_DU[!istTag && ["sonnig", "wolkig"].includes(info.stimmung) ? "nacht" : info.stimmung];
  const kleidung = kleidungKarten(c.apparent_temperature, d.precipitation_probability_max[t0] ?? 0, info.stimmung, d.uv_index_max[t0] ?? 0, istTag);

  // Der Tag in vier Bildern (heute 8, 12, 16 und 20 Uhr)
  const tagesBilder = [["Morgens", 8], ["Mittags", 12], ["Nachmittags", 16], ["Abends", 20]].map(([name, std]) => {
    const i = S.w.hourly.time.indexOf(d.time[t0] + "T" + String(std).padStart(2, "0") + ":00");
    if (i < 0) return "";
    const wi = wetterInfo(S.w.hourly.weather_code[i], S.w.hourly.is_day[i] === 1);
    return `<div class="kind-zeit"><span>${name}</span><div class="kind-icon">${wi.icon}</div><strong>${runde(S.w.hourly.temperature_2m[i])}°</strong></div>`;
  }).join("");

  const warnung = (S.warn?.alerts || []).length
    ? `<div class="karte kind-warnung">⚠️ <strong>Achtung:</strong> Es gibt heute eine Wetter-Warnung. Frag einen Erwachsenen, was das bedeutet.</div>` : "";

  $("tab-kinder").innerHTML = `
    ${warnung}
    <div class="raster gleich">
      <section class="karte kind-haupt breit">
        <div class="kind-gruss">${k.gruss} Das Wetter in <span id="kind-ort"></span>:</div>
        <div class="kind-gross">
          <div class="kind-wettericon">${info.icon}</div>
          <div><div class="kind-temp">${runde(c.temperature_2m)}°</div><div class="kind-wort">${temperaturWort(c.apparent_temperature)}</div></div>
        </div>
        <div class="figur-bereich">
          <img class="figur" src="${figur.bild}" alt="${figur.name}">
          <div class="sprechblase"><b>${figur.name} sagt:</b>${k.satz}</div>
        </div>
      </section>

      <section class="karte">
        <h2>Kann ich draußen spielen?</h2>
        <div class="kind-ampel">
          <div class="note-kreis ${k.ampel[0]}"></div>
          <div><strong>${k.ampel[1]}</strong><p>${k.ampel[2]}</p></div>
        </div>
        <p class="kind-text">${windWort(c.wind_speed_10m)}</p>
        ${windsackHTML(c.wind_speed_10m, c.wind_gusts_10m, c.wind_direction_10m)}
      </section>

      <section class="karte">
        <h2>Was ziehe ich an?</h2>
        <div class="kind-kleidung">
          ${kleidung.map(([bild, name]) => `<div><span>${bild}</span>${name}</div>`).join("")}
        </div>
      </section>

      <section class="karte">
        <h2>So wird dein Tag</h2>
        <div class="kind-tag">${tagesBilder}</div>
      </section>

      <section class="karte">
        <h2>Und morgen?</h2>
        <div class="kind-gross klein-gross">
          <div class="kind-wettericon">${k.morgenInfo.icon}</div>
          <p class="kind-text">${k.morgenSatz}</p>
        </div>
      </section>

      <section class="karte breit kind-wissen">
        <h2>Wusstest du?</h2>
        <p class="kind-text">💡 ${wissen}</p>
      </section>
    </div>`;
  $("kind-ort").textContent = S.ort.name;   // sicher einsetzen (kein HTML)
}

// Text zum Vorlesen im Kinder-Modus: dieselben einfachen Sätze
function textKinder() {
  const k = kinderDaten();
  const kleidung = kleidungKarten(k.c.apparent_temperature, k.d.precipitation_probability_max[k.t0] ?? 0, k.info.stimmung, k.d.uv_index_max[k.t0] ?? 0, k.istTag).map((x) => x[1]);
  return [
    `${k.gruss} Das Wetter in ${S.ort.name}.`,
    k.satz, `Es sind ${runde(k.c.temperature_2m)} Grad.`,
    windWort(k.c.wind_speed_10m),
    `Kann ich draußen spielen? ${k.ampel[1]}${/[!?.]$/.test(k.ampel[1]) ? "" : "."} ${k.ampel[2]}`,
    `Das ziehst du an: ${kleidung.join(", ")}.`,
    k.morgenSatz,
  ].join(" ");
}

// ---------- 6. Start: Knopf verbinden, gespeicherten Modus wiederherstellen ----------
$("kinder-btn").onclick = () => setzeKinderModus(!istKinderModus());
setzeKinderModus(speicher.lesen("wetter-kinder-modus", false));
