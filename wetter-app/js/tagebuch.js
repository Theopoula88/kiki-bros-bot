// =============================================================
// tagebuch.js – dein persönliches Wetter-Tagebuch
// Die Einträge bleiben NUR auf deinem Gerät (localStorage) –
// nichts wird ins Internet geschickt.
// =============================================================

const STIMMUNGEN = ["😊", "😎", "🤩", "😐", "😴", "🥶", "🥵", "☔", "🤧"];
let gewaehlteStimmung = "😊";

function ladeTagebuch() { return speicher.lesen("wetter-tagebuch", []); }

function zeigeTagebuch() {
  const eintraege = ladeTagebuch();
  const liste = eintraege.length
    ? eintraege.map((e) => `
      <div class="eintrag">
        <div class="eintrag-kopf">
          <strong>${e.stimmung} ${esc(e.datum)}</strong>
          <button class="loeschen" title="Eintrag löschen" onclick="loescheEintrag(${e.id})">🗑️</button>
        </div>
        <span class="klein">${e.icon || ""} ${esc(e.wetter || "")} · ${esc(e.ort || "")}</span>
        ${e.text ? `<p>${esc(e.text)}</p>` : ""}
      </div>`).join("")
    : "<p>Noch keine Einträge vorhanden.</p>";

  // Kleine Statistik: häufigste Stimmung
  const zaehler = {};
  eintraege.forEach((e) => { zaehler[e.stimmung] = (zaehler[e.stimmung] || 0) + 1; });
  const lieblings = Object.entries(zaehler).sort((a, b) => b[1] - a[1])[0];

  $("tab-tagebuch").innerHTML = `
    <div class="raster gleich">
      <section class="karte tagebuch-form">
        <h2>Neuer Eintrag</h2>
        <p class="klein" id="tb-wetter"></p>
        <textarea id="tb-text" maxlength="1000" placeholder="Notiz zum heutigen Wetter …"></textarea>
        <div class="stimmungen" id="tb-stimmungen">
          ${STIMMUNGEN.map((s) => `<button type="button" class="${s === gewaehlteStimmung ? "aktiv" : ""}" data-s="${s}">${s}</button>`).join("")}
        </div>
        <button class="knopf voll" id="tb-speichern">Speichern</button>
        <p class="klein">Die Einträge werden ausschließlich auf diesem Gerät gespeichert.</p>
      </section>
      <section class="karte">
        <h2>Meine Einträge (${eintraege.length})</h2>
        ${lieblings ? `<p class="klein">Häufigste Stimmung: ${lieblings[0]} (${lieblings[1]}×)</p>` : ""}
        ${liste}
        ${eintraege.length ? `<p><button class="knopf" id="tb-export">Als Textdatei exportieren</button></p>` : ""}
      </section>
    </div>`;

  figurenInUeberschriften($("tab-tagebuch"));

  // Das aktuelle Wetter wird automatisch zum Eintrag gemerkt
  if (S.w) {
    const info = wetterInfo(S.w.current.weather_code, S.w.current.is_day === 1);
    $("tb-wetter").textContent = `Wird automatisch gespeichert: ${info.icon} ${info.text}, ${runde(S.w.current.temperature_2m)} °C in ${S.ort.name}`;
  }

  $("tb-stimmungen").onclick = (e) => {
    const s = e.target.closest("button")?.dataset.s;
    if (!s) return;
    gewaehlteStimmung = s;
    document.querySelectorAll("#tb-stimmungen button").forEach((b) => b.classList.toggle("aktiv", b.dataset.s === s));
  };
  $("tb-speichern").onclick = speichereEintrag;
  if ($("tb-export")) $("tb-export").onclick = exportiereTagebuch;
}

function speichereEintrag() {
  const text = $("tb-text").value.trim();
  const jetzt = new Date();
  const eintrag = {
    id: jetzt.getTime(),
    datum: jetzt.toLocaleString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    stimmung: gewaehlteStimmung,
    text,
  };
  if (S.w) {
    const info = wetterInfo(S.w.current.weather_code, S.w.current.is_day === 1);
    Object.assign(eintrag, { ort: S.ort.name, icon: info.icon, wetter: `${info.text}, ${runde(S.w.current.temperature_2m)} °C` });
  }
  const alle = ladeTagebuch();
  alle.unshift(eintrag);
  speicher.schreiben("wetter-tagebuch", alle);
  zeigeTagebuch();
}

function loescheEintrag(id) {
  if (!confirm("Diesen Eintrag wirklich löschen?")) return;
  speicher.schreiben("wetter-tagebuch", ladeTagebuch().filter((e) => e.id !== id));
  zeigeTagebuch();
}

// Tagebuch als Textdatei herunterladen (Sicherungskopie)
function exportiereTagebuch() {
  const text = ladeTagebuch().map((e) =>
    `${e.datum}  ${e.stimmung}\n${e.icon || ""} ${e.wetter || ""} – ${e.ort || ""}\n${e.text}\n`).join("\n---\n\n");
  const datei = new Blob([text], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(datei);
  link.download = "wetter-tagebuch.txt";
  link.click();
  URL.revokeObjectURL(link.href);
}
