// =====================================================================
//  Ruhige Weihnachtsmusik für Joanna kai Alfi – eigene Melodie,
//  live im Browser erzeugt (Web Audio API, keine MP3 nötig)
//
//  - Langsamer Walzer im 3/4-Takt, G-Dur (G A H C D E Fis)
//  - Sanfte Bouzouki mit Tremolo bei langen Tönen
//  - Glöckchen (Celesta-Klang) spielen die Melodie eine Oktave höher leise mit
//  - Weicher Bass auf "1", leise Akkorde auf "2" und "3", ganz leise Schlittenglöckchen
//  - Immer gleiches, gemütliches Tempo
// =====================================================================
const Musik = (() => {
  let ctx = null, haupt = null, rauschen = null;
  let an = false, uhr = null, naechsteZeit = 0, schritt = 0;
  const tempo = 76;   // Viertel pro Minute – schön langsam, bleibt immer gleich

  // Melodie: [Ton, Länge in Achteln]. Ton = Halbtöne über G, null = Pause.
  // 0=G 2=A 4=H 5=C 7=D 9=E 11=Fis 12=G' 14=A' 16=H'
  // Jede Zeile = 2 Takte (ein 3/4-Takt = 6 Achtel)
  const MELODIE = [
    // Teil A
    [12,4],[11,2],         [9,2],[7,2],[4,2],
    [9,4],[7,2],           [2,6],
    [4,2],[7,2],[12,2],    [16,4],[12,2],
    [14,2],[11,2],[9,2],   [7,6],
    // Teil B
    [11,4],[12,2],         [16,4],[12,2],
    [14,2],[12,2],[11,2],  [9,6],
    [7,2],[9,2],[12,2],    [11,4],[7,2],
    [9,4],[11,2],          [12,6],
  ];
  // Akkord pro Takt (16 Takte): G-Dur, C-Dur, D-Dur, e-Moll
  const AKKORDE = {
    G:  { grund: 0, toene: [0, 4, 7] },
    C:  { grund: 5, toene: [5, 9, 12] },
    D:  { grund: 7, toene: [7, 11, 14] },
    Em: { grund: 4, toene: [4, 7, 11] },
  };
  const TAKTE = ["G","Em","C","D","G","C","D","G", "Em","C","G","D","C","G","D","G"];
  const PRO_TAKT = 6;   // 6 Achtel pro 3/4-Takt

  // Melodie in ein Raster aus Achteln umwandeln (6 pro Takt, 96 gesamt)
  const RASTER = [];
  { let pos = 0; for (const [ton, lang] of MELODIE) { RASTER[pos] = { ton, lang }; pos += lang; } }
  const LAENGE = TAKTE.length * PRO_TAKT;

  const hz = (basis, halbtoene) => basis * Math.pow(2, halbtoene / 12);
  const G4 = 392.0, G3 = 196.0, G2 = 98.0;

  // ---------- Instrumente ----------
  function huelle(t, laut, dauer, anschlag = 0.006) {   // Lautstärke: an, dann langsam aus
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut, t + anschlag);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    g.connect(haupt);
    return g;
  }
  function bouzouki(f, t, laut, dauer) {        // sanfter als im ersten Spiel
    const g = huelle(t, laut, dauer);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(3200, t);
    filter.frequency.exponentialRampToValueAtTime(900, t + 0.25);
    filter.connect(g);
    for (const [typ, verstimmt] of [["sawtooth", 1], ["triangle", 1.004], ["triangle", 2.003]]) {
      const o = ctx.createOscillator();
      o.type = typ; o.frequency.value = f * verstimmt;
      o.connect(filter); o.start(t); o.stop(t + dauer + 0.05);
    }
  }
  function glocke(f, t, laut, dauer) {          // Glöckchen: Sinus + leiser Oberton
    for (const [mal, anteil] of [[1, 1], [2.76, 0.25], [5.4, 0.08]]) {
      const o = ctx.createOscillator();
      o.type = "sine"; o.frequency.value = f * mal;
      o.connect(huelle(t, laut * anteil, dauer / mal ** 0.3, 0.003));
      o.start(t); o.stop(t + dauer + 0.05);
    }
  }
  function ton(typ, f, t, laut, dauer, anschlag) {
    const o = ctx.createOscillator();
    o.type = typ; o.frequency.value = f;
    o.connect(huelle(t, laut, dauer, anschlag)); o.start(t); o.stop(t + dauer + 0.05);
  }
  function schellen(t, laut) {                   // ganz leise Schlittenglöckchen
    const q = ctx.createBufferSource(); q.buffer = rauschen;
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 7000;
    q.connect(f); f.connect(huelle(t, laut, 0.12)); q.start(t); q.stop(t + 0.15);
  }

  // ---------- Ein Achtel spielen ----------
  function spiele(s, t) {
    const d = 60 / tempo / 2;                  // Dauer eines Achtels in Sekunden
    const takt = Math.floor(s / PRO_TAKT), pos = s % PRO_TAKT;
    const akk = AKKORDE[TAKTE[takt]];

    const n = RASTER[s];
    if (n && n.ton !== null) {
      const f = hz(G4, n.ton);
      if (n.lang >= 4) {                       // lange Töne: weiches Bouzouki-Tremolo
        const schritte = n.lang * 3;
        for (let i = 0; i < schritte; i++)
          bouzouki(f, t + i * d / 3, i === 0 ? 0.26 : 0.11, d / 3 * 1.6);
      } else bouzouki(f, t, 0.26, d * n.lang + 0.2);
      glocke(f * 2, t, 0.07, d * n.lang + 0.8); // Glöckchen eine Oktave höher
    }
    if (pos === 0) {                           // "Umm": weicher Bass auf der 1
      ton("triangle", hz(G2, akk.grund), t, 0.5, d * 2.6, 0.02);
      schellen(t, 0.05);
    }
    if (pos === 2 || pos === 4) {              // "pa, pa": leise Akkorde auf 2 und 3
      for (const a of akk.toene) ton("sine", hz(G3, a), t, 0.06, d * 1.4, 0.02);
      schellen(t, 0.03);
    }
  }

  // Immer ein kleines Stück im Voraus planen, damit nichts ruckelt
  function planen() {
    while (naechsteZeit < ctx.currentTime + 0.15) {
      spiele(schritt, naechsteZeit);
      naechsteZeit += 60 / tempo / 2;
      if (++schritt >= LAENGE) schritt = 0;   // von vorne, gleiches Tempo
    }
  }

  let effektAusgang = null;   // eigene Lautstärke für Soundeffekte
  function vorbereiten() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const kompressor = ctx.createDynamicsCompressor();
    kompressor.connect(ctx.destination);
    haupt = ctx.createGain(); haupt.gain.value = 0.22; haupt.connect(kompressor);
    effektAusgang = ctx.createGain(); effektAusgang.gain.value = 0.5; effektAusgang.connect(kompressor);
    rauschen = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const daten = rauschen.getChannelData(0);
    for (let i = 0; i < daten.length; i++) daten[i] = Math.random() * 2 - 1;
    // Handy: Ton pausieren, wenn man die App verlässt
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) ctx.suspend();
      else ctx.resume().then(() => (naechsteZeit = ctx.currentTime + 0.05));
    });
  }

  // =====================================================================
  //  Soundeffekte beim Spielen
  // =====================================================================
  function effektHuelle(t, laut, dauer) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    g.connect(effektAusgang);
    return g;
  }
  // Rauschen durch einen Filter = "Wisch"- und "Klatsch"-Geräusche von Papier
  function papier(t, dauer, laut, vonHz, bisHz) {
    const q = ctx.createBufferSource(); q.buffer = rauschen;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(vonHz, t);
    f.frequency.exponentialRampToValueAtTime(bisHz, t + dauer);
    q.connect(f); f.connect(effektHuelle(t, laut, dauer));
    q.start(t); q.stop(t + dauer + 0.02);
  }
  function piep(typ, f, t, laut, dauer, bisF) {
    const o = ctx.createOscillator(); o.type = typ;
    o.frequency.setValueAtTime(f, t);
    if (bisF) o.frequency.exponentialRampToValueAtTime(bisF, t + dauer);
    o.connect(effektHuelle(t, laut, dauer)); o.start(t); o.stop(t + dauer + 0.02);
  }
  // Töne der G-Dur-Tonleiter – Ass klingt tief, König hoch
  const LEITER = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21];   // G-Dur

  const EFFEKTE = {
    legen(t) {                    // Karte klatscht auf eine andere Karte
      papier(t, 0.07, 0.9, 3000, 1200);
      piep("sine", 180, t, 0.35, 0.06, 90);
    },
    ziel(t, wert = 1) {           // Karte auf die Ablage: Klatsch + heller Glockenton
      EFFEKTE.legen(t);
      const f = hz(392, LEITER[(wert - 1) % 13]);
      piep("sine", f, t + 0.02, 0.35, 0.35);
      piep("triangle", f * 2, t + 0.02, 0.12, 0.2);
    },
    ziehen(t) { papier(t, 0.12, 0.6, 900, 4500); },      // Karte vom Stapel wischen
    mischen(t) {                                          // Karten zurück / neu mischen
      for (let i = 0; i < 5; i++) papier(t + i * 0.05, 0.08, 0.45, 1500 + i * 400, 4000);
    },
    aufdecken(t) { papier(t, 0.05, 0.4, 5000, 2500); piep("sine", 900, t, 0.08, 0.05, 1300); },
    nein(t) {                     // Zug nicht erlaubt: zwei tiefe Töne
      piep("square", 220, t, 0.12, 0.09);
      piep("square", 165, t + 0.1, 0.12, 0.14);
    },
    gewonnen(t) {                 // kleine Weihnachts-Fanfare
      [0, 4, 7, 12, 7, 12, 16, 19].forEach((n, i) => {
        piep("sawtooth", hz(392, n), t + i * 0.11, 0.18, 0.25);
        piep("triangle", hz(392, n + 12), t + i * 0.11, 0.08, 0.2);
      });
    },
  };

  let effekteAn = localStorage.getItem("joanna-toene") !== "aus";
  // effekt("legen"), effekt("ziel", 13) … – darf jederzeit aufgerufen werden
  function effekt(name, ...mehr) {
    if (!effekteAn || !EFFEKTE[name]) return;
    vorbereiten();
    if (ctx.state !== "running") ctx.resume();
    EFFEKTE[name](ctx.currentTime + 0.01, ...mehr);
  }
  function effekteUmschalten() {
    effekteAn = !effekteAn;
    localStorage.setItem("joanna-toene", effekteAn ? "an" : "aus");
    return effekteAn;
  }

  // Muss aus einem Klick/Antippen heraus aufgerufen werden (iPhone & Android verlangen das)
  function starten() {
    vorbereiten();
    ctx.resume();
    if (an) return;
    an = true;
    naechsteZeit = ctx.currentTime + 0.08;
    uhr = setInterval(planen, 25);
  }
  function stoppen() {
    an = false;
    clearInterval(uhr);   // nur die Musik hört auf – Soundeffekte gehen weiter
  }
  return { starten, stoppen, laeuft: () => an, effekt, effekteUmschalten, effekteAn: () => effekteAn };
})();
