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
  knopf.textContent = an ? T("Normale Ansicht", "Κανονική προβολή") : T("Kinder-Modus", "Για παιδιά");
  knopf.setAttribute("aria-pressed", an);
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  scrollTo(0, 0);
}

// ---------- 2. Wetter in Kinder-Wörtern ----------
function temperaturWort(t) {
 if (t < 0)  return T("eiskalt", "παγωνιά");
 if (t < 8)  return T("kalt", "κρύο");
 if (t < 15) return T("kühl", "δροσιά");
 if (t < 22) return T("angenehm", "ωραία");
 if (t < 28) return T("warm", "ζέστη");
 return T("heiß", "πολλή ζέστη");
}
function wetterSatz(stimmung, istTag) {
  return {
   sonnig:   istTag ? T("Die Sonne scheint.", "Λάμπει ο ήλιος.") : T("Der Himmel ist klar. Vielleicht siehst du Sterne.", "Ο ουρανός είναι καθαρός. Ίσως δεις αστέρια."),
   wolkig:   T("Am Himmel sind viele Wolken.", "Ο ουρανός έχει πολλά σύννεφα."),
   nebel:    T("Es ist neblig. Man sieht nicht weit.", "Έχει ομίχλη. Δεν βλέπουμε μακριά."),
   regen:    T("Es regnet.", "Βρέχει."),
   schnee:   T("Es schneit!", "Χιονίζει!"),
   gewitter: T("Es gibt ein Gewitter. Bleib lieber drinnen.", "Έχει καταιγίδα. Καλύτερα μείνε μέσα."),
  }[stimmung];
}
// Dasselbe für morgen (Zukunft)
function wetterSatzMorgen(stimmung) {
  return {
   sonnig: T("Die Sonne wird scheinen.", "Θα έχει ήλιο."), wolkig: T("Es wird bewölkt.", "Θα έχει σύννεφα."), nebel: T("Es wird neblig.", "Θα έχει ομίχλη."),
   regen: T("Es wird regnen.", "Θα βρέξει."), schnee: T("Es wird schneien!", "Θα χιονίσει!"), gewitter: T("Es kann Gewitter geben.", "Μπορεί να έχει καταιγίδα."),
  }[stimmung];
}
function windWort(kmh) {
 if (kmh < 6)  return T("Es ist fast windstill.", "Δεν φυσάει σχεδόν καθόλου.");
 if (kmh < 20) return T("Der Wind weht ein bisschen.", "Φυσάει λίγο.");
 if (kmh < 40) return T("Es ist windig. Gut zum Drachen steigen!", "Φυσάει. Ωραία για χαρταετό!");
 return T("Es ist sehr stürmisch. Pass gut auf!", "Έχει πολύ δυνατό αέρα. Πρόσεχε!");
}

// Wer erklärt das Wetter? Jede Figur hat "ihr" Wetter.
function kinderFigur(stimmung, istTag) {
  if (stimmung === "regen") return "mick";
  if (stimmung === "schnee" || stimmung === "gewitter") return "biskoti";
  if (stimmung === "sonnig" && istTag) return "kiki";
  return "joti";
}

// Ein Wissens-Satz passend zum Wetter
const WUSSTEST_DU = IST_EL ? { sonnig: "Το φως του ήλιου χρειάζεται περίπου 8 λεπτά για να φτάσει σε εμάς στη Γη.", nacht: "Η Σελήνη δεν λάμπει μόνη της. Τη φωτίζει ο ήλιος.", wolkig: "Τα σύννεφα είναι φτιαγμένα από πολύ μικρές σταγόνες νερού. Μερικά και από πάγο.", nebel: "Η ομίχλη είναι στην ουσία ένα σύννεφο που βρίσκεται κάτω στο έδαφος.", regen: "Οι μικρές σταγόνες της βροχής είναι σχεδόν στρογγυλές – όχι μυτερές όπως στις ζωγραφιές.", schnee: "Οι νιφάδες του χιονιού έχουν σχεδόν πάντα έξι άκρες. Κοίτα τες με έναν μεγεθυντικό φακό!", gewitter: "Μέτρα τα δευτερόλεπτα ανάμεσα στην αστραπή και τη βροντή και διαίρεσέ τα με το 3. Τόσα χιλιόμετρα μακριά είναι η καταιγίδα." } : {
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
  if (gefuehlt < 5)       k.push(["🧥", T("Winterjacke", "Χειμωνιάτικο μπουφάν")], ["🧣", T("Schal und Mütze", "Κασκόλ και σκούφος")]);
  else if (gefuehlt < 12) k.push(["🧥", T("Jacke", "Μπουφάν")]);
  else if (gefuehlt < 18) k.push(["👕", T("Pulli", "Πουλόβερ")]);
  else if (gefuehlt < 25) k.push(["👕", T("T-Shirt", "Μπλουζάκι")]);
  else                    k.push(["🩳", T("Kurze Hose", "Σορτσάκι")], ["🧢", T("Kappe", "Καπελάκι")]);
  if (gefuehlt < 2)       k.push(["🧤", T("Handschuhe", "Γάντια")]);
  if (stimmung === "schnee") k.push(["🥾", T("Winterstiefel", "Χειμωνιάτικες μπότες")]);
  if (regenProzent >= 50 || stimmung === "regen") k.push(["☂️", T("Regenjacke oder Schirm", "Αδιάβροχο ή ομπρέλα")], ["🥾", T("Gummistiefel", "Γαλότσες")]);
  if (istTag && uv >= 5)  k.push(["🕶️", T("Sonnenbrille", "Γυαλιά ηλίου")], ["🧴", T("Sonnencreme", "Αντηλιακό")]);
  if (gefuehlt >= 25)     k.push(["💧", T("Viel trinken", "Πολύ νερό")]);
  return k;
}

// ---------- 4. Kann ich draußen spielen? (Ampel) ----------
function draussenSpielen() {
  const c = S.w.current;
  const info = wetterInfo(c.weather_code);
  const schlimmeWarnung = (S.warn?.alerts || []).some((a) => ["severe", "extreme"].includes(a.severity));
  if (info.stimmung === "gewitter" || schlimmeWarnung || c.wind_gusts_10m >= 70)
    return ["stufe-4", T("Lieber nicht", "Καλύτερα όχι"), T("Heute ist es draußen gefährlich. Bleib drinnen.", "Σήμερα είναι επικίνδυνα έξω. Μείνε μέσα.")];
  if (c.is_day !== 1)
    return ["stufe-2", T("Es ist dunkel", "Είναι σκοτάδι"), T("Draußen ist es dunkel. Morgen kannst du wieder spielen.", "Έξω είναι σκοτάδι. Αύριο μπορείς να παίξεις ξανά.")];
  const note = sportNote(S.jetztStd);
  if (note >= 3 && c.apparent_temperature < 0)
    return ["stufe-1", T("Ja, aber warm anziehen!", "Ναι, αλλά ντύσου ζεστά!"), T("Es ist eiskalt. Mit Mütze und Handschuhen macht Spielen trotzdem Spaß.", "Κάνει παγωνιά. Με σκούφο και γάντια το παιχνίδι είναι πάλι διασκεδαστικό.")];
  if (note >= 6) return ["stufe-0", T("Ja!", "Ναι!"), T("Super Wetter zum Spielen. Viel Spaß!", "Τέλειος καιρός για παιχνίδι. Καλή διασκέδαση!")];
  if (note >= 3) return ["stufe-2", T("Ja, mit passender Kleidung", "Ναι, με τα κατάλληλα ρούχα"), T("Zieh dich gut an, dann geht es.", "Ντύσου καλά και θα είναι εντάξει.")];
  return ["stufe-3", T("Eher drinnen", "Μάλλον μέσα"), T("Heute ist es draußen ungemütlich. Wie wäre es mit Basteln oder Lesen?", "Σήμερα έξω δεν είναι ευχάριστα. Τι λες για χειροτεχνία ή διάβασμα;")];
}

// ---------- 5. Die Kinder-Seite zeichnen ----------
function kinderDaten() {
  const c = S.w.current, d = S.w.daily, t0 = S.heute, istTag = c.is_day === 1;
  const info = wetterInfo(c.weather_code, istTag);
  const stunde = +c.time.slice(11, 13);
 const gruss = stunde < 11 ? T("Guten Morgen!", "Καλημέρα!") : stunde < 17 ? T("Hallo!", "Γεια σου!") : stunde < 22 ? T("Guten Abend!", "Καλησπέρα!") : T("Gute Nacht!", "Καληνύχτα!");
 const satz = `${wetterSatz(info.stimmung, istTag)} ${T("Draußen ist es", "Έξω κάνει")} ${temperaturWort(c.apparent_temperature)}.`;
  // Morgen im Vergleich zu heute
  const m = t0 + 1, diff = d.temperature_2m_max[m] - d.temperature_2m_max[t0];
  const morgenInfo = wetterInfo(d.weather_code[m]);
 const morgenSatz = `${T("Morgen wird es", "Αύριο θα κάνει")} ${Math.abs(diff) < 2 ? T("ungefähr so warm wie heute", "περίπου την ίδια ζέστη με σήμερα") : diff > 0 ? T("wärmer als heute", "πιο ζέστη από σήμερα") : T("kälter als heute", "πιο κρύο από σήμερα")}. ${wetterSatzMorgen(morgenInfo.stimmung)}`;
  return { c, d, t0, istTag, info, gruss, satz, morgenInfo, morgenSatz, ampel: draussenSpielen() };
}

function zeigeKinder() {
  const k = kinderDaten();
  const { c, d, t0, istTag, info } = k;
  const figur = FIGUREN[kinderFigur(info.stimmung, istTag)];
  const wissen = WUSSTEST_DU[!istTag && ["sonnig", "wolkig"].includes(info.stimmung) ? "nacht" : info.stimmung];
  const kleidung = kleidungKarten(c.apparent_temperature, d.precipitation_probability_max[t0] ?? 0, info.stimmung, d.uv_index_max[t0] ?? 0, istTag);

  // Der Tag in vier Bildern (heute 8, 12, 16 und 20 Uhr)
  const tagesBilder = [[T("Morgens", "Πρωί"), 8], [T("Mittags", "Μεσημέρι"), 12], [T("Nachmittags", "Απόγευμα"), 16], [T("Abends", "Βράδυ"), 20]].map(([name, std]) => {
    const i = S.w.hourly.time.indexOf(d.time[t0] + "T" + String(std).padStart(2, "0") + ":00");
    if (i < 0) return "";
    const wi = wetterInfo(S.w.hourly.weather_code[i], S.w.hourly.is_day[i] === 1);
    return `<div class="kind-zeit"><span>${name}</span><div class="kind-icon">${wi.icon}</div><strong>${runde(S.w.hourly.temperature_2m[i])}°</strong></div>`;
  }).join("");

  const warnung = (S.warn?.alerts || []).length
    ? `<div class="karte kind-warnung">⚠️ <strong>${T("Achtung", "Προσοχή")}:</strong> ${T("Es gibt heute eine Wetter-Warnung. Frag einen Erwachsenen, was das bedeutet.", "Σήμερα υπάρχει προειδοποίηση για τον καιρό. Ρώτα έναν μεγάλο τι σημαίνει.")}</div>` : "";

  $("tab-kinder").innerHTML = `
    ${warnung}
    <div class="raster gleich">
      <section class="karte kind-haupt breit">
        <div class="kind-gruss">${k.gruss} ${T("Das Wetter in", "Ο καιρός σε")} <span id="kind-ort"></span>:</div>
        <div class="kind-gross">
          <div class="kind-wettericon">${info.icon}</div>
          <div><div class="kind-temp">${runde(c.temperature_2m)}°</div><div class="kind-wort">${temperaturWort(c.apparent_temperature)}</div></div>
        </div>
        <div class="figur-bereich">
          <img class="figur" src="${figur.bild}" alt="${figur.name}">
          <div class="sprechblase"><b>${figur.name} ${T("sagt", "λέει")}:</b>${k.satz}</div>
        </div>
      </section>

      <section class="karte">
        <h2>${T("Kann ich draußen spielen?", "Μπορώ να παίξω έξω;")}</h2>
        <div class="kind-ampel">
          <div class="note-kreis ${k.ampel[0]}"></div>
          <div><strong>${k.ampel[1]}</strong><p>${k.ampel[2]}</p></div>
        </div>
        <p class="kind-text">${windWort(c.wind_speed_10m)}</p>
        ${windsackHTML(c.wind_speed_10m, c.wind_gusts_10m, c.wind_direction_10m)}
      </section>

      <section class="karte">
        <h2>${T("Was ziehe ich an?", "Τι να φορέσω;")}</h2>
        <div class="kind-kleidung">
          ${kleidung.map(([bild, name]) => `<div><span>${bild}</span>${name}</div>`).join("")}
        </div>
      </section>

      <section class="karte">
        <h2>${T("So wird dein Tag", "Έτσι θα είναι η μέρα σου")}</h2>
        <div class="kind-tag">${tagesBilder}</div>
      </section>

      <section class="karte">
        <h2>${T("Und morgen?", "Και αύριο;")}</h2>
        <div class="kind-gross klein-gross">
          <div class="kind-wettericon">${k.morgenInfo.icon}</div>
          <p class="kind-text">${k.morgenSatz}</p>
        </div>
      </section>

      <section class="karte breit kind-wissen">
        <h2>${T("Wusstest du?", "Το ήξερες;")}</h2>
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
   `${k.gruss} ${T("Das Wetter in", "Ο καιρός σε")} ${S.ort.name}.`,
   k.satz, T(`Es sind ${runde(k.c.temperature_2m)} Grad.`, `Έχει ${runde(k.c.temperature_2m)} βαθμούς.`),
    windWort(k.c.wind_speed_10m),
   `${T("Kann ich draußen spielen?", "Μπορώ να παίξω έξω;")} ${k.ampel[1]}${/[!?.]$/.test(k.ampel[1]) ? "" : "."} ${k.ampel[2]}`,
   `${T("Das ziehst du an", "Φόρεσε")}: ${kleidung.join(", ")}.`,
    k.morgenSatz,
  ].join(" ");
}

// ---------- 6. Start: Knopf verbinden, gespeicherten Modus wiederherstellen ----------
$("kinder-btn").onclick = () => setzeKinderModus(!istKinderModus());
setzeKinderModus(speicher.lesen("wetter-kinder-modus", false));
