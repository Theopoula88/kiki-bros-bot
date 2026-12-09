// =====================================================================
//  Peppige griechische Musik – eine eigene Melodie, live im Browser erzeugt
//  (Web Audio API: der Browser baut die Töne selbst, keine MP3 nötig)
//
//  - Tonleiter "Ousak" auf D (D Es F G A B C) – typisch für griechische Musik
//  - Bouzouki: helles Zupfen, lange Töne mit schnellem "Tremolo" (Wiederholen)
//  - Bass + Akkorde im Wechsel ("Umm-ta, Umm-ta") wie bei einem Tanz
//  - Immer gleiches Tempo
// =====================================================================
const Musik = (() => {
  let ctx = null, haupt = null, rauschen = null;
  let an = false, uhr = null, naechsteZeit = 0, schritt = 0;
  const tempo = 112;   // Schläge pro Minute – bleibt immer gleich

  // Melodie: [Ton, Länge in Sechzehnteln]. Ton = Halbtöne über D, null = Pause.
  // 0=D 1=Es 3=F 5=G 7=A 8=B 10=C 12=D' 13=Es'
  // Jede Zeile = 2 Takte (ein Takt = 8 Sechzehntel)
  const MELODIE = [
    // Teil A
    [0,2],[3,2],[5,2],[7,2],    [8,3],[7,1],[5,4],
    [7,2],[5,2],[3,2],[5,2],    [1,4],[0,4],
    [3,2],[5,2],[7,2],[10,2],   [8,2],[7,2],[8,2],[10,2],
    [7,3],[5,1],[3,2],[1,2],    [0,6],[null,2],
    // Teil B (höher)
    [12,2],[12,2],[10,2],[8,2], [10,3],[8,1],[7,4],
    [8,2],[7,2],[5,2],[7,2],    [8,4],[5,4],
    [7,2],[8,2],[10,2],[12,2],  [13,3],[12,1],[10,4],
    [8,2],[7,2],[5,2],[3,2],    [1,2],[3,2],[0,4],
  ];
  // Akkord pro Takt (16 Takte): d-Moll, g-Moll, Es-Dur (klingt sehr griechisch)
  const AKKORDE = {
    Dm: { grund: 0, toene: [0, 3, 7] },
    Gm: { grund: 5, toene: [5, 8, 12] },
    Es: { grund: 1, toene: [1, 5, 8] },
  };
  const TAKTE = ["Dm","Gm","Dm","Es","Dm","Gm","Es","Dm", "Gm","Dm","Gm","Gm","Dm","Es","Gm","Dm"];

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
  // Töne der griechischen Tonleiter – Ass klingt tief, König hoch
  const LEITER = [0, 1, 3, 5, 7, 8, 10, 12, 13, 15, 17, 19, 20];

  const EFFEKTE = {
    legen(t) {                    // Karte klatscht auf eine andere Karte
      papier(t, 0.07, 0.9, 3000, 1200);
      piep("sine", 180, t, 0.35, 0.06, 90);
    },
    ziel(t, wert = 1) {           // Karte auf die Ablage: Klatsch + heller Glockenton
      EFFEKTE.legen(t);
      const f = hz(587.33, LEITER[(wert - 1) % 13]);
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
    gewonnen(t) {                 // kleine Bouzouki-Fanfare
      [0, 3, 7, 12, 7, 12, 15, 19].forEach((n, i) => {
        piep("sawtooth", hz(587.33, n), t + i * 0.11, 0.18, 0.25);
        piep("triangle", hz(587.33, n + 12), t + i * 0.11, 0.08, 0.2);
      });
    },
  };

  let effekteAn = localStorage.getItem("solitaer-toene") !== "aus";
  // effekt("legen"), effekt("ziel", 13) … – darf jederzeit aufgerufen werden
  function effekt(name, ...mehr) {
    if (!effekteAn || !EFFEKTE[name]) return;
    vorbereiten();
    if (ctx.state !== "running") ctx.resume();
    EFFEKTE[name](ctx.currentTime + 0.01, ...mehr);
  }
  function effekteUmschalten() {
    effekteAn = !effekteAn;
    localStorage.setItem("solitaer-toene", effekteAn ? "an" : "aus");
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
