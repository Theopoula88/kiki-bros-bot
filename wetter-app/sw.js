// Service Worker: speichert die App-Dateien auf dem Gerät,
// damit sie schnell startet und auch ohne Internet aufgeht.
// Wetterdaten selbst werden NICHT hier gespeichert (die merkt sich die App im localStorage).

const CACHE = "kiki-wetter-v11";
const DATEIEN = [
  "./", "./index.html", "./style.css", "./manifest.json", "./icon-192.png", "./icon-512.png",
  "./js/sprache.js", "./js/grundlagen.js", "./js/astro.js", "./js/ansichten.js", "./js/karte.js", "./js/tagebuch.js", "./js/kinder.js", "./js/app.js", "./js/vorlesen.js", "./js/installieren.js",
  "./figuren/kiki.png", "./figuren/mick.png", "./figuren/joti.png", "./figuren/boskoti.png",
];

// Beim Installieren: alle App-Dateien in den Speicher legen
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN)));
  self.skipWaiting();
});

// Alte Speicher-Versionen aufräumen
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((namen) =>
    Promise.all(namen.filter((n) => n !== CACHE).map((n) => caches.delete(n)))));
  self.clients.claim();
});

// Anfragen: eigene Dateien zuerst aus dem Netz holen (immer aktuell), sonst aus dem Speicher
self.addEventListener("fetch", (e) => {
  if (new URL(e.request.url).origin !== location.origin) return; // API-Anfragen normal durchlassen
  e.respondWith(
    fetch(e.request)
      .then((antwort) => {
        const kopie = antwort.clone();
        caches.open(CACHE).then((c) => c.put(e.request, kopie));
        return antwort;
      })
      .catch(() => caches.match(e.request))
  );
});
