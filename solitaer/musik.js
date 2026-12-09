// =====================================================================
//  Peppige griechische Musik – eine eigene Melodie, live im Browser erzeugt
//  (Web Audio API: der Browser baut die Töne selbst, keine MP3 nötig)
//
//  - Tonleiter "Hijaz" auf D (D Es Fis G A B C) – typisch für griechische Musik
//  - Bouzouki: helles Zupfen, lange Töne mit schnellem "Tremolo" (Wiederholen)
//  - Bass + Akkorde im Wechsel ("Umm-ta, Umm-ta") wie bei einem Tanz
//  - Jede Runde wird ein bisschen schneller – wie beim Sirtaki
// =====================================================================
const Musik = (() => {
  let ctx = null, haupt = null, rauschen = null;
  let an = false, uhr = null, naechsteZeit = 0, schritt = 0;
  const START_TEMPO = 112, MAX_TEMPO = 136;   // Schläge pro Minute
  let tempo = START_TEMPO;

  // Melodie: [Ton, Länge in Sechzehnteln]. Ton = Halbtöne über D, null = Pause.
  // 0=D 1=Es 4=Fis 5=G 7=A 8=B 10=C 12=D' 13=Es'
  const MELODIE = [
    // Teil A
    [7,2],[8,2],[7,2],[5,2],   [4,2],[5,2],[7,4],
    [7,2],[8,2],[10,2],[8,2],  [7,4],[5,2],[4,2],
    [5,2],[4,2],[1,2],[4,2],   [5,2],[7,2],[5,2],[4,2],
    [1,2],[4,2],[1,2],[0,2],   [0,8],
    // Teil B (höher)
    [12,2],[10,2],[8,2],[10,2], [12,4],[12,2],[13,2],
    [12,2],[10,2],[8,2],[7,2],  [8,4],[7,4],
    [7,2],[8,2],[7,2],[5,2],    [4,2],[5,2],[7,2],[5,2],
    [4,2],[1,2],[4,2],[5,2],    [0,4],[null,4],
  ];
  // Akkord pro Takt (16 Takte): D-Dur, g-Moll, c-Moll
  const AKKORDE = {
    D:  { grund: 0,  toene: [0, 4, 7] },
    Gm: { grund: 5,  toene: [5, 8, 12] },
    Cm: { grund: -2, toene: [-2, 1, 5] },
  };
  const TAKTE = ["D","D","Cm","D","Gm","Gm","D","D", "Cm","D","Cm","Gm","D","Gm","D","D"];

  // Melodie in ein Raster aus Sechzehnteln umwandeln (8 pro Takt, 128 gesamt)
  const RASTER = [];
  { let pos = 0; for (const [ton, lang] of MELODIE) { RASTER[pos] = { ton, lang }; pos += lang; } }
  const LAENGE = TAKTE.length * 8;

  const hz = (basis, halbtoene) => basis * Math.pow(2, halbtoene / 12);
  const D5 = 587.33, D3 = 146.83, D2 = 73.42;

  // ---------- Instrumente ----------
  function huelle(t, laut, dauer) {           // Lautstärke: schnell an, langsam aus
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    g.connect(haupt);
    return g;
  }
  function bouzouki(f, t, laut, dauer) {
    const g = huelle(t, laut, dauer);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(5000, t);
    filter.frequency.exponentialRampToValueAtTime(1600, t + 0.15);
    filter.connect(g);
    // Bouzouki = Doppelsaiten: zwei leicht verstimmte Saiten + eine Oktave höher (metallischer Glanz)
    for (const [typ, verstimmt] of [["sawtooth", 1], ["square", 1.004], ["triangle", 2.003]]) {
      const o = ctx.createOscillator();
      o.type = typ; o.frequency.value = f * verstimmt;
      o.connect(filter); o.start(t); o.stop(t + dauer + 0.05);
    }
  }
  function ton(typ, f, t, laut, dauer) {
    const o = ctx.createOscillator();
    o.type = typ; o.frequency.value = f;
    o.connect(huelle(t, laut, dauer)); o.start(t); o.stop(t + dauer + 0.05);
  }
  function trommel(t) {                        // tiefer "Bumm"
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    o.connect(huelle(t, 0.7, 0.16)); o.start(t); o.stop(t + 0.2);
  }
  function tsak(t) {                           // heller "Tsak" (Rauschen)
    const q = ctx.createBufferSource(); q.buffer = rauschen;
    const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 5000;
    q.connect(f); f.connect(huelle(t, 0.18, 0.06)); q.start(t); q.stop(t + 0.08);
  }

  // ---------- Ein Sechzehntel spielen ----------
  function spiele(s, t) {
    const d = 60 / tempo / 4;                  // Dauer eines Sechzehntels in Sekunden
    const takt = Math.floor(s / 8), pos = s % 8;
    const akk = AKKORDE[TAKTE[takt]];

    const n = RASTER[s];
    if (n && n.ton !== null) {
      const f = hz(D5, n.ton);
      if (n.lang >= 4) {                       // lange Töne: Bouzouki-Tremolo
        for (let i = 0; i < n.lang; i++) bouzouki(f, t + i * d, i === 0 ? 0.32 : 0.2, d * 1.3);
      } else bouzouki(f, t, 0.32, d * n.lang + 0.12);
    }
    if (pos === 0 || pos === 4) {              // "Umm": Bass + Trommel
      ton("triangle", hz(D2, akk.grund + (pos === 4 ? 7 : 0)), t, 0.55, 0.28);
      trommel(t);
    }
    if (pos === 2 || pos === 6) {              // "ta": Akkord + Tsak
      for (const a of akk.toene) ton("square", hz(D3, a), t, 0.045, 0.13);
      tsak(t);
    }
  }

  // Immer ein kleines Stück im Voraus planen, damit nichts ruckelt
  function planen() {
    while (naechsteZeit < ctx.currentTime + 0.15) {
      spiele(schritt, naechsteZeit);
      naechsteZeit += 60 / tempo / 4;
      if (++schritt >= LAENGE) { schritt = 0; tempo = tempo >= MAX_TEMPO ? START_TEMPO : tempo + 4; }
    }
  }

  function vorbereiten() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    haupt = ctx.createGain(); haupt.gain.value = 0.22;
    const kompressor = ctx.createDynamicsCompressor();
    haupt.connect(kompressor); kompressor.connect(ctx.destination);
    rauschen = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const daten = rauschen.getChannelData(0);
    for (let i = 0; i < daten.length; i++) daten[i] = Math.random() * 2 - 1;
    // Handy: Musik pausieren, wenn man die App verlässt
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) ctx.suspend();
      else if (an) ctx.resume().then(() => (naechsteZeit = ctx.currentTime + 0.05));
    });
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
    clearInterval(uhr);
    if (ctx) ctx.suspend();
  }
  return { starten, stoppen, laeuft: () => an };
})();
