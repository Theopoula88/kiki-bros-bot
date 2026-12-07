// =============================================================
// astro.js – Sonne und Mond selbst berechnen
// Die Formeln stammen aus der Astronomie (vereinfacht, wie in der
// bekannten Open-Source-Bibliothek "SunCalc"). Genauigkeit: ca. 1–2 Minuten.
// Vorteil: braucht kein Internet und keinen API-Schlüssel.
// =============================================================

const ASTRO = (() => {
  const PI = Math.PI, rad = PI / 180;
  const sin = Math.sin, cos = Math.cos, tan = Math.tan, asin = Math.asin, atan = Math.atan2, acos = Math.acos;
  const TAG_MS = 86400000, J1970 = 2440588, J2000 = 2451545;
  const e = rad * 23.4397; // Neigung der Erdachse

  // Datum -> Tage seit dem Jahr 2000 (so rechnen Astronomen)
  const tage = (ms) => ms / TAG_MS - 0.5 + J1970 - J2000;

  const rektaszension = (l, b) => atan(sin(l) * cos(e) - tan(b) * sin(e), cos(l));
  const deklination   = (l, b) => asin(sin(b) * cos(e) + cos(b) * sin(e) * sin(l));
  const azimut  = (H, phi, dec) => atan(sin(H), cos(H) * sin(phi) - tan(dec) * cos(phi));
  const hoehe   = (H, phi, dec) => asin(sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(H));
  const sternzeit = (d, lw) => rad * (280.16 + 360.9856235 * d) - lw;
  const brechung = (h) => { if (h < 0) h = 0; return 0.0002967 / tan(h + 0.00312536 / (h + 0.08901179)); };

  function sonnenKoord(d) {
    const M = rad * (357.5291 + 0.98560028 * d);
    const C = rad * (1.9148 * sin(M) + 0.02 * sin(2 * M) + 0.0003 * sin(3 * M));
    const L = M + C + rad * 102.9372 + PI;
    return { dec: deklination(L, 0), ra: rektaszension(L, 0) };
  }
  function mondKoord(d) {
    const L = rad * (218.316 + 13.176396 * d);
    const M = rad * (134.963 + 13.064993 * d);
    const F = rad * (93.272 + 13.229350 * d);
    const l = L + rad * 6.289 * sin(M);
    const b = rad * 5.128 * sin(F);
    return { ra: rektaszension(l, b), dec: deklination(l, b), dist: 385001 - 20905 * cos(M) };
  }

  // Wo steht die Sonne? Höhe über dem Horizont in Grad, Richtung in Grad (0 = Nord)
  function sonne(ms, lat, lon) {
    const lw = rad * -lon, phi = rad * lat, d = tage(ms);
    const c = sonnenKoord(d), H = sternzeit(d, lw) - c.ra;
    return { hoehe: hoehe(H, phi, c.dec) / rad, richtung: (azimut(H, phi, c.dec) / rad + 180) % 360 };
  }
  // Wo steht der Mond?
  function mond(ms, lat, lon) {
    const lw = rad * -lon, phi = rad * lat, d = tage(ms);
    const c = mondKoord(d), H = sternzeit(d, lw) - c.ra;
    let h = hoehe(H, phi, c.dec);
    h += brechung(h);
    return { hoehe: h / rad, richtung: (azimut(H, phi, c.dec) / rad + 180) % 360 };
  }
  // Wie viel vom Mond ist beleuchtet? phase: 0 = Neumond, 0.5 = Vollmond
  function mondPhase(ms) {
    const d = tage(ms), s = sonnenKoord(d), m = mondKoord(d), sdist = 149598000;
    const phi = acos(sin(s.dec) * sin(m.dec) + cos(s.dec) * cos(m.dec) * cos(s.ra - m.ra));
    const inc = atan(sdist * sin(phi), m.dist - sdist * cos(phi));
    const winkel = atan(cos(s.dec) * sin(s.ra - m.ra),
      sin(s.dec) * cos(m.dec) - cos(s.dec) * sin(m.dec) * cos(s.ra - m.ra));
    return { beleuchtet: (1 + cos(inc)) / 2, phase: 0.5 + 0.5 * inc * (winkel < 0 ? -1 : 1) / PI };
  }

  // Wann überschreitet eine Höhe eine bestimmte Grenze?
  // Wir prüfen den Tag in 5-Minuten-Schritten (einfach und robust).
  function durchgaenge(funktion, start, ende, grenze) {
    const auf = [], ab = [];
    const schritt = 5 * 60000;
    let vorher = funktion(start);
    for (let t = start + schritt; t <= ende; t += schritt) {
      const jetzt = funktion(t);
      if (vorher < grenze && jetzt >= grenze) auf.push(t - schritt * (jetzt - grenze) / (jetzt - vorher));
      if (vorher >= grenze && jetzt < grenze) ab.push(t - schritt * (jetzt - grenze) / (jetzt - vorher));
      vorher = jetzt;
    }
    return { auf: auf[0] ?? null, ab: ab[ab.length - 1] ?? null, alleAuf: auf, alleAb: ab };
  }

  // Alle Sonnenzeiten eines Tages (Start = Mitternacht am Ort)
  function sonnenZeiten(start, lat, lon) {
    const ende = start + TAG_MS;
    const h = (t) => sonne(t, lat, lon).hoehe;
    const g = (grenze) => durchgaenge(h, start, ende, grenze);
    // Höchststand suchen
    let mittag = start, max = -90;
    for (let t = start; t < ende; t += 5 * 60000) { const x = h(t); if (x > max) { max = x; mittag = t; } }
    return {
      astroAuf: g(-18).auf, astroAb: g(-18).ab,     // richtige Dunkelheit endet / beginnt
      blauAuf:  g(-6).auf,  blauAb:  g(-6).ab,      // Blaue Stunde: Sonne zwischen -6° und -4°
      blauEndeMorgen: g(-4).auf, blauStartAbend: g(-4).ab,
      aufgang:  g(-0.833).auf, untergang: g(-0.833).ab,
      goldEndeMorgen: g(6).auf, goldStartAbend: g(6).ab, // Goldene Stunde: Sonne unter 6°
      mittag, maxHoehe: max,
    };
  }

  function mondZeiten(start, lat, lon) {
    const d = durchgaenge((t) => mond(t, lat, lon).hoehe, start, start + TAG_MS, 0.133);
    return { aufgang: d.alleAuf[0] ?? null, untergang: d.alleAb[0] ?? null };
  }

  // Nächster Vollmond / Neumond: in 1-Stunden-Schritten vorwärts suchen
  function naechstePhase(ms, ziel) { // ziel 0.5 = Vollmond, 1 (=0) = Neumond
    let vorher = mondPhase(ms).phase;
    for (let t = ms + 3600000; t < ms + 31 * TAG_MS; t += 3600000) {
      const p = mondPhase(t).phase;
      if (ziel === 0.5 && vorher < 0.5 && p >= 0.5) return t;
      if (ziel === 1 && p < vorher) return t;   // Phase springt von ~1 auf ~0
      vorher = p;
    }
    return null;
  }

  function phasenName(p) {
    if (p < 0.03 || p > 0.97) return [T("Neumond", "Νέα σελήνη"), "🌑"];
    if (p < 0.22) return [T("Zunehmende Sichel", "Αύξων μηνίσκος"), "🌒"];
    if (p < 0.28) return [T("Erstes Viertel", "Πρώτο τέταρτο"), "🌓"];
    if (p < 0.47) return [T("Zunehmender Mond", "Αύξουσα σελήνη"), "🌔"];
    if (p < 0.53) return [T("Vollmond", "Πανσέληνος"), "🌕"];
    if (p < 0.72) return [T("Abnehmender Mond", "Φθίνουσα σελήνη"), "🌖"];
    if (p < 0.78) return [T("Letztes Viertel", "Τελευταίο τέταρτο"), "🌗"];
    return [T("Abnehmende Sichel", "Φθίνων μηνίσκος"), "🌘"];
  }

  return { sonne, mond, mondPhase, sonnenZeiten, mondZeiten, naechstePhase, phasenName, TAG_MS };
})();
