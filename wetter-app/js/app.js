// =============================================================
// app.js – die Steuerzentrale
// Lädt die Daten, verbindet Suche und Reiter, startet die App.
// =============================================================

// ---------- 1. Fehler oben anzeigen ----------
function zeigeFehler(text) {
  $("fehler").textContent = text;
  $("fehler").style.display = text ? "block" : "none";
}

// ---------- 2. Zuletzt gesuchte Orte ----------
function ladeVerlauf() { return speicher.lesen("wetter-verlauf", []); }
function merkeOrt(ort) {
  const liste = ladeVerlauf().filter((o) => o.name !== ort.name);
  liste.unshift(ort);
  speicher.schreiben("wetter-verlauf", liste.slice(0, 6));
  speicher.schreiben("wetter-letzter-ort", ort);
  zeigeChips();
}
function zeigeChips() {
  const box = $("chips");
  box.innerHTML = "";
  for (const ort of ladeVerlauf()) {
    const b = document.createElement("button");
    b.className = "chip";
    b.textContent = ort.name;
    b.onclick = () => ladeWetter(ort);
    box.appendChild(b);
  }
}

// ---------- 3. Daten laden ----------
// Drei Quellen gleichzeitig: Wetter, Luft/Pollen, Warnungen. Alle ohne API-Schlüssel.
async function ladeWetter(ort) {
  zeigeFehler("");
  const pos = `latitude=${ort.lat}&longitude=${ort.lon}`;
  const wetterUrl = `https://api.open-meteo.com/v1/forecast?${pos}`
    + "&current=temperature_2m,apparent_temperature,relative_humidity_2m,dew_point_2m,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,is_day,precipitation,surface_pressure,cloud_cover,visibility,uv_index"
    + "&hourly=temperature_2m,apparent_temperature,weather_code,precipitation_probability,precipitation,is_day,surface_pressure,cloud_cover,cloud_cover_low,visibility,wind_speed_10m,wind_gusts_10m,cape,relative_humidity_2m,dew_point_2m,uv_index"
    + "&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_sum,precipitation_probability_max,sunrise,sunset,uv_index_max,daylight_duration,sunshine_duration,wind_speed_10m_max,wind_gusts_10m_max"
    + "&minutely_15=precipitation&forecast_minutely_15=8&past_minutely_15=0"
    + "&past_days=7&forecast_days=8&timezone=auto";
  const luftUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?${pos}`
    + "&current=european_aqi,pm10,pm2_5,ozone,nitrogen_dioxide," + POLLEN.map((p) => p.key).join(",")
    + "&hourly=european_aqi," + POLLEN.map((p) => p.key).join(",")
    + "&forecast_days=3&timezone=auto";
  const warnUrl = `https://api.brightsky.dev/alerts?lat=${ort.lat}&lon=${ort.lon}`;

  const holen = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); };
  const [wetter, luft, warn] = await Promise.allSettled([holen(wetterUrl), holen(luftUrl), holen(warnUrl)]);

  if (wetter.status === "fulfilled") {
    const paket = { ort, w: wetter.value, luft: luft.value || null, warn: warn.value || null };
    speicher.schreiben("wetter-cache", paket);   // für den Offline-Fall merken
    merkeOrt(ort);
    uebernehmeDaten(paket);
  } else {
    // Kein Internet? Dann zeigen wir die zuletzt gespeicherten Daten
    const cache = speicher.lesen("wetter-cache", null);
    if (cache) {
      uebernehmeDaten(cache);
      zeigeFehler(T("Keine Verbindung – du siehst die zuletzt geladenen Daten.", "Χωρίς σύνδεση – βλέπεις τα τελευταία αποθηκευμένα δεδομένα."));
    } else {
      zeigeFehler(T("Wetter konnte nicht geladen werden. Bist du online?", "Ο καιρός δεν φόρτωσε. Είσαι συνδεδεμένος στο ίντερνετ;"));
    }
  }
}

// Daten in den gemeinsamen Zustand S legen und alle Reiter neu zeichnen
function uebernehmeDaten({ ort, w, luft, warn }) {
  Object.assign(S, { ort, w, luft, warn, archiv: null });
  S.off = w.utc_offset_seconds || 0;
  S.heute = Math.max(0, w.daily.time.indexOf(w.current.time.slice(0, 10)));
  S.jetztStd = Math.max(0, w.hourly.time.indexOf(w.current.time.slice(0, 13) + ":00"));
  document.title = `${runde(w.current.temperature_2m)}° ${ort.name} – kiki.bros.bot Wetter`;

  // Hintergrund-Stimmung (nachts bei klarem/wolkigem Himmel: Nacht-Farben)
  const info = wetterInfo(w.current.weather_code, w.current.is_day === 1);
  const stimmung = (w.current.is_day !== 1 && ["sonnig", "wolkig"].includes(info.stimmung)) ? "nacht" : info.stimmung;
  document.body.className = stimmung;
  starteEffekte(stimmung);

  // Jeden Reiter einzeln zeichnen – geht einer schief, laufen die anderen weiter
  const ansichten = { zeigeKinder, zeigeJetzt, zeigeMorgen, zeigeFuerDich, zeigeLuft, zeigeAstro, zeigeRadarExtras, zeigeWarnungen, zeigeHistorie, zeigeTagebuch };
  for (const [name, fn] of Object.entries(ansichten)) {
    try { fn(); } catch (fehler) { console.error(name, fehler); }
  }

  figurenInUeberschriften();   // kleine Figur vor jede Karten-Überschrift

  // Roter Punkt am Warnungen-Reiter, wenn der DWD etwas meldet
  const warnKnopf = document.querySelector('[data-tab="warnungen"]');
  warnKnopf.innerHTML = T("Warnungen", "Προειδοποιήσεις") + (S.warn?.alerts?.length ? '<span class="punkt"></span>' : "");

  if (aktiverReiter === "radar") initKarte();
}

// ---------- 4. Reiter umschalten ----------
let aktiverReiter = "jetzt";
function oeffneReiter(name) {
  if (!$("tab-" + name)) name = "jetzt";
  aktiverReiter = name;
  document.querySelectorAll("#reiter button").forEach((b) => b.classList.toggle("aktiv", b.dataset.tab === name));
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("aktiv", t.id === "tab-" + name));
  history.replaceState(null, "", "#" + name);   // Reiter in der Adresse merken
  document.querySelector(`#reiter [data-tab="${name}"]`).scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  if (name === "radar" && S.w) initKarte();
}
$("reiter").onclick = (e) => {
  const knopf = e.target.closest("button");
  if (knopf) oeffneReiter(knopf.dataset.tab);
};

// ---------- 5. Stadtsuche mit Vorschlägen ----------
let suchTimer, treffer = [], markiert = -1;
$("such-feld").addEventListener("input", (e) => {
  clearTimeout(suchTimer);
  const text = e.target.value.trim();
  if (text.length < 2) return schliesseVorschlaege();
  suchTimer = setTimeout(() => sucheStadt(text), 300);   // erst suchen, wenn 300 ms nicht getippt wurde
});
$("such-feld").addEventListener("keydown", async (e) => {
  // Enter gedrückt, aber die Vorschläge sind noch nicht da? Dann sofort suchen und den ersten Treffer nehmen.
  if (e.key === "Enter" && !treffer.length && e.target.value.trim().length >= 2) {
    clearTimeout(suchTimer);
    await sucheStadt(e.target.value.trim());
    if (treffer.length) waehleTreffer(treffer[0]);
    return;
  }
  if (!treffer.length) return;
  if (e.key === "ArrowDown") { markiert = (markiert + 1) % treffer.length; e.preventDefault(); }
  else if (e.key === "ArrowUp") { markiert = (markiert - 1 + treffer.length) % treffer.length; e.preventDefault(); }
  else if (e.key === "Enter") { waehleTreffer(treffer[Math.max(markiert, 0)]); return; }
  else if (e.key === "Escape") { return schliesseVorschlaege(); }
  zeigeVorschlaege();
});
document.addEventListener("click", (e) => { if (!e.target.closest(".suche")) schliesseVorschlaege(); });

// Wir fragen ZWEI Ortsverzeichnisse gleichzeitig:
//  1. Open-Meteo (GeoNames) – gut für Städte, liefert Land und Bundesland
//  2. Photon (OpenStreetMap) – findet auch kleine Dörfer, Gemeinden und Postleitzahlen
// Beide sind kostenlos und brauchen keinen API-Schlüssel.
const ORTS_ARTEN = ["city", "town", "village", "hamlet", "suburb", "municipality", "administrative",
  "postcode", "locality", "borough", "quarter", "neighbourhood", "isolated_dwelling"];

async function sucheOpenMeteo(text) {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(text)}&count=6&language=${SPRACHE}`);
  return (await r.json()).results || [];
}
async function suchePhoton(text) {
  const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(text)}&lang=${IST_EL ? "default" : "de"}&limit=10`);
  const d = await r.json();
  return (d.features || [])
    .filter((f) => ORTS_ARTEN.includes(f.properties.osm_value))   // nur Orte, keine Straßen oder Tankstellen
    .map((f) => {
      const p = f.properties;
      const istPLZ = p.osm_value === "postcode";
      return {
        name: istPLZ ? `${T("PLZ", "Τ.Κ.")} ${p.name}` : p.name,
        admin1: [p.county, p.state].filter(Boolean).join(", "),
        country: p.country,
        latitude: +f.geometry.coordinates[1].toFixed(4),    // GeoJSON speichert [Länge, Breite]
        longitude: +f.geometry.coordinates[0].toFixed(4),
      };
    });
}

async function sucheStadt(text) {
  const [a, b] = await Promise.allSettled([sucheOpenMeteo(text), suchePhoton(text)]);
  if (a.status === "rejected" && b.status === "rejected") return zeigeFehler(T("Suche gerade nicht möglich.", "Η αναζήτηση δεν είναι δυνατή αυτή τη στιγμή."));
  const liste = [...(a.value || [])];
  // Photon-Treffer nur dazunehmen, wenn derselbe Ort nicht schon in der Liste ist (gleicher Name, < ~5 km entfernt)
  for (const t of b.value || []) {
    const doppelt = liste.some((x) => x.name === t.name &&
      Math.abs(x.latitude - t.latitude) < 0.05 && Math.abs(x.longitude - t.longitude) < 0.05);
    if (!doppelt) liste.push(t);
  }
  treffer = liste.slice(0, 8);
  markiert = -1;
  zeigeVorschlaege();
}
function zeigeVorschlaege() {
  const liste = $("vorschlaege");
  liste.innerHTML = "";
  if (!treffer.length) {
    const li = document.createElement("li");
    li.textContent = T("Nichts gefunden 🤔", "Δεν βρέθηκε τίποτα 🤔");
    liste.appendChild(li);
  }
  treffer.forEach((t, i) => {
    const li = document.createElement("li");
    li.className = i === markiert ? "markiert" : "";
    li.textContent = t.name + " ";
    const klein = document.createElement("small");
    klein.textContent = [t.admin1, t.country].filter(Boolean).join(", ");
    li.appendChild(klein);
    li.onclick = () => waehleTreffer(t);
    liste.appendChild(li);
  });
  liste.style.display = "block";
}
function schliesseVorschlaege() { treffer = []; $("vorschlaege").style.display = "none"; }
function waehleTreffer(t) {
  schliesseVorschlaege();
  $("such-feld").value = "";
  $("such-feld").blur();   // Handy-Tastatur einklappen
  ladeWetter({ name: t.name, lat: t.latitude, lon: t.longitude });
}

// ---------- 6. "Mein Standort" – der Browser fragt um Erlaubnis ----------
$("standort-btn").onclick = () => {
  if (!navigator.geolocation) return zeigeFehler(T("Dein Browser kann den Standort nicht bestimmen.", "Ο browser σου δεν μπορεί να βρει την τοποθεσία."));
  $("standort-btn").textContent = "⏳";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      $("standort-btn").textContent = "📍";
      ladeWetter({ name: T("Mein Standort", "Η τοποθεσία μου"), lat: +pos.coords.latitude.toFixed(3), lon: +pos.coords.longitude.toFixed(3) });
    },
    () => {
      $("standort-btn").textContent = "📍";
      zeigeFehler(T("Standort nicht freigegeben – such einfach oben nach deiner Stadt.", "Δεν δόθηκε άδεια τοποθεσίας – αναζήτησε την πόλη σου επάνω."));
    },
    { timeout: 10000 }
  );
};

// ---------- 7. Animierter Hintergrund: Regen, Schnee, Sterne, Blitze ----------
const leinwand = $("effekte");
const pinsel = leinwand.getContext("2d");
let teilchen = [], effektArt = "", animId;
const wenigerBewegung = matchMedia("(prefers-reduced-motion: reduce)").matches;

function groesseAnpassen() { leinwand.width = innerWidth; leinwand.height = innerHeight; }
addEventListener("resize", groesseAnpassen);
groesseAnpassen();

function starteEffekte(stimmung) {
  effektArt = stimmung;
  cancelAnimationFrame(animId);
  const W = leinwand.width, H = leinwand.height;
  const anzahl = { regen: 140, gewitter: 160, schnee: 110, nacht: 90 }[stimmung] || 0;
  teilchen = Array.from({ length: anzahl }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    v: stimmung === "schnee" ? 0.5 + Math.random() * 1.2 : 7 + Math.random() * 6,
    r: stimmung === "schnee" ? 1.5 + Math.random() * 3 : Math.random() * 1.6,
    p: Math.random() * Math.PI * 2,
  }));
  pinsel.clearRect(0, 0, W, H);
  if (anzahl) zeichne(wenigerBewegung);   // bei "weniger Bewegung" nur ein Standbild
}
function zeichne(einmal) {
  const W = leinwand.width, H = leinwand.height;
  pinsel.clearRect(0, 0, W, H);
  for (const t of teilchen) {
    if (effektArt === "regen" || effektArt === "gewitter") {
      pinsel.strokeStyle = "rgba(200,225,255,.45)";
      pinsel.lineWidth = 1.2;
      pinsel.beginPath(); pinsel.moveTo(t.x, t.y); pinsel.lineTo(t.x - 2, t.y + 14); pinsel.stroke();
      t.y += t.v; t.x -= 0.6;
      if (t.y > H) { t.y = -20; t.x = Math.random() * W; }
    } else if (effektArt === "schnee") {
      pinsel.fillStyle = "rgba(255,255,255,.9)";
      pinsel.beginPath(); pinsel.arc(t.x, t.y, t.r, 0, Math.PI * 2); pinsel.fill();
      t.p += 0.02; t.y += t.v; t.x += Math.sin(t.p) * 0.6;
      if (t.y > H) { t.y = -5; t.x = Math.random() * W; }
    } else if (effektArt === "nacht") {
      t.p += 0.03;
      pinsel.fillStyle = `rgba(255,255,255,${0.35 + Math.sin(t.p) * 0.35})`;
      pinsel.beginPath(); pinsel.arc(t.x, t.y * 0.7, t.r + 0.3, 0, Math.PI * 2); pinsel.fill();
    }
  }
  if (!einmal) animId = requestAnimationFrame(() => zeichne(false));
}

// ---------- 8. Start ----------
zeigeChips();
zeigeTagebuch();                               // Tagebuch geht auch ohne Wetterdaten
oeffneReiter(location.hash.slice(1) || "jetzt");
ladeWetter(speicher.lesen("wetter-letzter-ort", null) || (IST_EL ? { name: "Αθήνα", lat: 37.98, lon: 23.728 } : { name: "Berlin", lat: 52.52, lon: 13.405 }));

// Service Worker = App startet schneller, geht offline auf und ist installierbar.
// (Klappt nur über http(s), nicht beim Doppelklick auf die Datei – das ist normal.)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js");
}
