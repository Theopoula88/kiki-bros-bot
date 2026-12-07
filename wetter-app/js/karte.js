// =============================================================
// karte.js – Echtzeit-Regenradar und Satellitenbild
// Radar: RainViewer (letzte ~2 Stunden, alle 10 Minuten ein Bild)
// Satellit: NASA GIBS (Echtfarben-Aufnahme von gestern, Satellit NOAA-20)
// Beide kostenlos und ohne API-Schlüssel.
// =============================================================

let karte = null, ortMarker = null;
let radarBilder = [], radarEbenen = [], radarPos = 0, radarTimer = null, radarGeladen = 0;
let satEbene = null, zeigeRadar = true, zeigeSat = false;

async function initKarte() {
  if (typeof L === "undefined") {
    $("radar-info").textContent = T("Die Kartenbibliothek konnte nicht geladen werden – bist du online?", "Ο χάρτης δεν φόρτωσε – είσαι συνδεδεμένος;");
    return;
  }
  if (!karte) {
    karte = L.map("karte").setView([S.ort.lat, S.ort.lon], 7);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 12, attribution: T("© OpenStreetMap-Mitwirkende", "© συντελεστές OpenStreetMap"),
    }).addTo(karte);
    knoepfeVerbinden();
  } else {
    karte.setView([S.ort.lat, S.ort.lon], karte.getZoom());
  }
  // Leaflet muss wissen, dass der Reiter jetzt sichtbar ist
  setTimeout(() => karte.invalidateSize(), 50);

  if (ortMarker) ortMarker.remove();
  ortMarker = L.circleMarker([S.ort.lat, S.ort.lon], { radius: 7, color: "#fff", weight: 3, fillColor: "#6a3fd8", fillOpacity: 1 })
    .addTo(karte).bindTooltip(S.ort.name);

  figurenInUeberschriften($("tab-radar"));

  // Radar alle 10 Minuten neu holen
  if (Date.now() - radarGeladen > 10 * 60000) await ladeRadar();
}

async function ladeRadar() {
  try {
    const r = await fetch("https://api.rainviewer.com/public/weather-maps.json");
    const daten = await r.json();
    radarEbenen.forEach((e) => e.remove());
    radarBilder = [...(daten.radar.past || []), ...(daten.radar.nowcast || [])];
    radarEbenen = radarBilder.map((bild) =>
      L.tileLayer(`${daten.host}${bild.path}/256/{z}/{x}/{y}/2/1_1.png`, {
        opacity: 0, maxNativeZoom: 7, maxZoom: 12, zIndex: 10,
        attribution: '<a href="https://www.rainviewer.com/" target="_blank">RainViewer</a>',
      }));
    if (zeigeRadar) radarEbenen.forEach((e) => e.addTo(karte));
    $("radar-regler").max = radarBilder.length - 1;
    zeigeRadarBild(radarBilder.length - 1);   // neuestes Bild
    radarGeladen = Date.now();
    $("radar-info").textContent = T("Blau = leichter Regen, Gelb/Rot = starker Regen. Bilder der letzten 2 Stunden.", "Μπλε = ασθενής βροχή, κίτρινο/κόκκινο = ισχυρή βροχή. Εικόνες των τελευταίων 2 ωρών.");
  } catch {
    $("radar-info").textContent = T("Radar gerade nicht erreichbar.", "Το ραντάρ δεν είναι διαθέσιμο αυτή τη στιγμή.");
  }
}

function zeigeRadarBild(pos) {
  if (!radarEbenen.length) return;
  radarEbenen[radarPos]?.setOpacity(0);
  radarPos = pos;
  radarEbenen[radarPos].setOpacity(zeigeRadar ? 0.75 : 0);
  $("radar-regler").value = pos;
  const zeit = new Date(radarBilder[pos].time * 1000);
  $("radar-zeit").textContent = zeit.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" }) + T(" Uhr", "");
}

function knoepfeVerbinden() {
  $("radar-regler").oninput = (e) => zeigeRadarBild(+e.target.value);
  $("radar-play").onclick = () => {
    if (radarTimer) {               // läuft schon -> anhalten
      clearInterval(radarTimer); radarTimer = null;
      $("radar-play").textContent = T("▶︎ Abspielen", "▶︎ Αναπαραγωγή");
    } else {                        // Film abspielen: alle 600 ms ein Bild weiter
      radarTimer = setInterval(() => zeigeRadarBild((radarPos + 1) % radarEbenen.length), 600);
      $("radar-play").textContent = T("⏸ Pause", "⏸ Παύση");
    }
  };
  document.querySelectorAll("[data-ebene]").forEach((knopf) => {
    knopf.onclick = () => {
      if (knopf.dataset.ebene === "radar") {
        zeigeRadar = !zeigeRadar;
        radarEbenen.forEach((e) => zeigeRadar ? e.addTo(karte) : e.remove());
        zeigeRadarBild(radarPos);
      } else {
        zeigeSat = !zeigeSat;
        if (!satEbene) {
          const gestern = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
          satEbene = L.tileLayer(`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_NOAA20_CorrectedReflectance_TrueColor/default/${gestern}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`, {
            maxNativeZoom: 9, maxZoom: 12, zIndex: 5, opacity: 0.9,
            attribution: "NASA GIBS / NOAA-20 VIIRS (" + datumDE(gestern) + ")",
          });
        }
        zeigeSat ? satEbene.addTo(karte) : satEbene.remove();
      }
      knopf.classList.toggle("aktiv");
    };
  });
}
