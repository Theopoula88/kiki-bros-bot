/* =====================================================================
   Offline-Speicher für Jotis Fotowerkstatt (Service Worker)
   Beim ersten Öffnen merkt sich das Handy alle Dateien des Spiels.
   Danach startet die App auch ohne Internet.
   WICHTIG: Nach jeder Änderung am Spiel die Zahl bei VERSION erhöhen,
   dann holen sich die Handys beim nächsten Öffnen mit Internet den neuen Stand.
   Eigene Fotos laufen NICHT hier durch, sie bleiben nur im Browser.
   ===================================================================== */
const VERSION = 'fotowerkstatt-v2';
const DATEIEN = [
  './', './index.html', './manifest.json',
  './bilder/kiki.webp', './bilder/joti.webp',
  './app/symbol-192.png', './app/symbol-512.png', './app/apple-symbol-180.png', './app/favicon-32.png',
];

// 1. Installieren: alle Dateien in den Speicher legen
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

// 2. Aufräumen: alte Speicher-Versionen löschen
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((namen) => Promise.all(namen.filter((n) => n.startsWith('fotowerkstatt-') && n !== VERSION).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// 3. Laden: die Seite selbst zuerst aus dem Internet (dann ist sie aktuell), ohne Internet aus dem Speicher.
//    Bilder und Symbole direkt aus dem Speicher (schnell).
self.addEventListener('fetch', (e) => {
  const anfrage = e.request;
  if (anfrage.method !== 'GET' || new URL(anfrage.url).origin !== location.origin) return;
  if (anfrage.mode === 'navigate') {
    e.respondWith(fetch(anfrage)
      .then((antwort) => {
        if (antwort.ok) { const kopie = antwort.clone(); caches.open(VERSION).then((c) => c.put('./index.html', kopie)); }
        return antwort;
      })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(anfrage).then((gemerkt) => gemerkt || fetch(anfrage)));
});
