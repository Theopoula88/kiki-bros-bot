// =====================================================================
//  Micks AutoMix – Teile-Lexikon
// ---------------------------------------------------------------------
//  Für jede Teil-Art steht hier:
//   kat     = Kategorie (für die Teile-Liste)
//   was     = Was ist das? (kurz und verständlich)
//   tipp    = Wartung / Reparatur-Hinweis
//   wichtig = true -> wird beim Zerlegen automatisch beschriftet,
//             weil man es oft selbst prüfen oder reparieren lassen muss.
//  Alles andere (z. B. Fensterheber) bleibt "im Hintergrund" und
//  erscheint erst, wenn man mit der Maus darauf zeigt.
// =====================================================================

export const KATEGORIEN = ['Karosserie', 'Motor & Antrieb', 'Fahrwerk & Bremsen', 'Innenraum', 'Licht & Elektrik', 'Bodykit'];

export const LEXIKON = {
  // ---------- Karosserie ----------
  rohbau: { kat: 'Karosserie', was: 'Das Grundgerüst des Autos: Bodenblech, Schweller und Spritzwand. Alle anderen Teile werden daran geschraubt oder geschweißt.', tipp: 'Schweller und Radläufe regelmäßig auf Rost prüfen – vor allem bei älteren Autos.' },
  saeulen: { kat: 'Karosserie', was: 'Dachrahmen mit A-, B- und C-Säule. Sie tragen das Dach und schützen die Insassen bei einem Überschlag.', tipp: 'Nach einem Unfall nur von der Fachwerkstatt richten lassen.' },
  stossfaenger: { kat: 'Karosserie', was: 'Kunststoff-Verkleidung vorne bzw. hinten. Dahinter sitzt ein Querträger aus Metall, der Aufprallenergie aufnimmt.', tipp: 'Parksensoren stecken oft im Stoßfänger – nach Remplern auf Funktion prüfen.' },
  haube: { kat: 'Karosserie', was: 'Deckel vorne. Beim Frontmotor liegt darunter der Motorraum, bei Heck- und Mittelmotor ein Kofferraum.', tipp: 'Unter der Motorhaube prüfst du Ölstand, Kühlwasser und Scheibenwaschwasser.' },
  kotfluegel: { kat: 'Karosserie', was: 'Seitliches Blech über dem Vorderrad. Meistens nur angeschraubt.', tipp: 'Kann nach Blechschäden einzeln getauscht werden.' },
  tuer: { kat: 'Karosserie', was: 'Tür mit Schloss, Seitenaufprallschutz, Lautsprecher und Fensterheber.', tipp: 'Türdichtungen im Winter mit Gummipflege einreiben, dann frieren sie nicht fest.' },
  seitenteil: { kat: 'Karosserie', was: 'Seitenwand hinten über dem Hinterrad. Sie ist fest mit der Karosserie verschweißt.', tipp: 'Schäden hier sind teurer als an Türen, weil geschweißt werden muss.' },
  dach: { kat: 'Karosserie', was: 'Dachblech. Darunter liegt der Dachhimmel (Stoffverkleidung innen).', tipp: 'Bei Hagelschaden können Dellen oft ohne Lackieren herausgedrückt werden.' },
  heck: { kat: 'Karosserie', was: 'Heckklappe bzw. Kofferraum- oder Motordeckel hinten. Gasdruckfedern halten ihn offen.', tipp: 'Bleibt die Klappe nicht mehr oben, sind die Gasdruckfedern verschlissen – einfacher Tausch.' },
  frontscheibe: { kat: 'Karosserie', was: 'Windschutzscheibe aus Verbundglas: Bei Steinschlag zerspringt sie nicht in Stücke.', tipp: 'Steinschlag schnell reparieren lassen, bevor ein Riss entsteht – oft zahlt die Teilkasko.' },
  heckscheibe: { kat: 'Karosserie', was: 'Heckscheibe mit eingebauten Heizdrähten gegen Beschlagen.', tipp: 'Innen nicht mit Klingen kratzen – sonst reißen die Heizdrähte.' },
  seitenscheibe: { kat: 'Karosserie', was: 'Seitenscheibe aus Einscheiben-Sicherheitsglas: Sie zerfällt bei Bruch in kleine, stumpfe Krümel.', tipp: 'Tönungsfolie vorne ist in Deutschland nur sehr eingeschränkt erlaubt, hinten mit Prüfzeichen ja.' },
  spiegel: { kat: 'Karosserie', was: 'Außenspiegel, meist mit Heizung, elektrischer Verstellung und Blinker.', tipp: 'Das Spiegelglas lässt sich meistens einzeln austauschen.' },
  wischer: { kat: 'Karosserie', was: 'Scheibenwischer mit Gummi-Wischblättern.', tipp: 'Wischblätter etwa einmal im Jahr wechseln – Schlieren sind das Zeichen dafür.' },
  sideblade: { kat: 'Karosserie', was: 'Sideblade: das farblich abgesetzte Seitenteil hinter der Tür. Es leitet Luft zum Mittelmotor.', tipp: 'Lässt sich in Kontrastfarbe oder Carbon bestellen – reine Optik plus Luftführung.' },
  clinie: { kat: 'Karosserie', was: 'C-Linie: die geschwungene Leiste an der Flanke, ein Erkennungszeichen des Designs.', tipp: 'Meist aus poliertem Aluminium oder Carbon – mit weichem Tuch pflegen.' },
  lufthutze: { kat: 'Karosserie', was: 'Lufthutzen auf dem Dach: saugen viel Luft für den Motor und die Kühlung an.', tipp: 'Gitter regelmäßig von Laub und Insekten befreien.' },
  grill: { kat: 'Karosserie', was: 'Kühlergrill: lässt den Fahrtwind an den Kühler.', tipp: 'Insekten und Laub vor dem Kühler regelmäßig entfernen.' },

  // ---------- Motor & Antrieb ----------
  motorblock: { kat: 'Motor & Antrieb', wichtig: true, was: 'Das Herz des Verbrenners: Hier bewegen sich Kolben in den Zylindern und drehen die Kurbelwelle.', tipp: 'Ölstand regelmäßig mit dem Ölmessstab prüfen – er muss zwischen Min und Max liegen.' },
  zylinderkopf: { kat: 'Motor & Antrieb', was: 'Sitzt oben auf dem Motorblock und enthält Ventile und Nockenwellen.', tipp: 'Weißer Rauch und Kühlwasserverlust? Dann die Zylinderkopfdichtung prüfen lassen.' },
  ventildeckel: { kat: 'Motor & Antrieb', wichtig: true, was: 'Deckel oben auf dem Motor mit Öl-Einfülldeckel und Zündspulen.', tipp: 'Hier wird Motoröl nachgefüllt. Zündkerzen (Benziner) etwa alle 30.000–60.000 km wechseln.' },
  oelwanne: { kat: 'Motor & Antrieb', was: 'Auffangbecken für das Motoröl ganz unten am Motor.', tipp: 'Ölflecken unter dem Auto? Dichtung der Ölwanne prüfen lassen.' },
  oelablass: { kat: 'Motor & Antrieb', wichtig: true, was: 'Die Schraube ganz unten an der Ölwanne. Beim Ölwechsel wird sie herausgedreht, dann läuft das alte Öl ab.', tipp: 'Dichtring jedes Mal erneuern und mit Drehmomentschlüssel anziehen. Ölwechsel ca. alle 15.000–30.000 km oder einmal im Jahr.' },
  oelfilter: { kat: 'Motor & Antrieb', wichtig: true, was: 'Filtert Schmutz und Metallabrieb aus dem Motoröl.', tipp: 'Wird bei jedem Ölwechsel mitgetauscht.' },
  getriebe: { kat: 'Motor & Antrieb', was: 'Übersetzt die Motordrehzahl in die passende Raddrehzahl (die Gänge).', tipp: 'Bei Automatikgetrieben verlängert ein Getriebeölwechsel die Lebensdauer deutlich.' },
  lichtmaschine: { kat: 'Licht & Elektrik', wichtig: true, was: 'Generator, der vom Riemen angetrieben wird und während der Fahrt die Batterie lädt.', tipp: 'Leuchtet die Batterie-Warnleuchte während der Fahrt: Lichtmaschine oder Riemen prüfen lassen.' },
  luftfilter: { kat: 'Motor & Antrieb', wichtig: true, was: 'Luftfilterkasten: Darin sitzt der Filter, der die angesaugte Luft reinigt.', tipp: 'Luftfilter etwa alle 30.000 km wechseln – geht oft ganz ohne Werkzeug.' },
  kuehler: { kat: 'Motor & Antrieb', wichtig: true, was: 'Kühlt das Kühlmittel mit Fahrtwind herunter.', tipp: 'Kühlmittel nur bei kaltem Motor prüfen! Frostschutz vor dem Winter testen lassen.' },
  luefter: { kat: 'Motor & Antrieb', was: 'Elektrischer Lüfter: Er hilft dem Kühler im Stand und im Stau.', tipp: 'Läuft er nach dem Abstellen noch kurz nach, ist das normal.' },
  tank: { kat: 'Motor & Antrieb', was: 'Kraftstofftank aus Kunststoff, meist unter der Rückbank.', tipp: 'Nicht dauerhaft auf Reserve fahren – die Kraftstoffpumpe wird vom Sprit gekühlt.' },
  kruemmer: { kat: 'Motor & Antrieb', was: 'Abgaskrümmer: sammelt die heißen Abgase aller Zylinder.', tipp: 'Wird sehr heiß – nach der Fahrt nicht anfassen.' },
  kat: { kat: 'Motor & Antrieb', was: 'Katalysator: wandelt giftige Abgase in harmlosere Stoffe um.', tipp: 'Nur den vorgeschriebenen Kraftstoff tanken, sonst kann der Kat kaputtgehen.' },
  schalldaempfer: { kat: 'Motor & Antrieb', wichtig: true, was: 'Schalldämpfer mit Endrohr: macht den Auspuff leiser.', tipp: 'Lautes Brummen oder Klappern? Rost, Löcher oder kaputte Gummihalter prüfen.' },
  kardanwelle: { kat: 'Motor & Antrieb', was: 'Lange Welle vom Getriebe zur Hinterachse.', tipp: 'Vibrationen bei hohem Tempo können vom Mittellager der Kardanwelle kommen.' },
  differential: { kat: 'Motor & Antrieb', was: 'Ausgleichsgetriebe: Es lässt das kurveninnere und das kurvenäußere Rad unterschiedlich schnell drehen.', tipp: 'Hat ein eigenes Öl – Wechsel laut Wartungsplan.' },
  antriebswelle: { kat: 'Motor & Antrieb', wichtig: true, was: 'Überträgt die Kraft vom Getriebe zum Rad.', tipp: 'Gummimanschetten prüfen: Reißen sie, läuft Fett aus und das Gelenk knackt beim Lenken.' },
  emotor: { kat: 'Motor & Antrieb', wichtig: true, was: 'Elektromotor: treibt die Räder an und gewinnt beim Bremsen Strom zurück (Rekuperation).', tipp: 'Fast wartungsfrei – ein Ölwechsel am Motor ist nicht nötig.' },
  leistungselektronik: { kat: 'Licht & Elektrik', was: 'Wechselrichter: macht aus dem Gleichstrom der Batterie Wechselstrom für den Motor.', tipp: '⚠️ Hochvolt! Arbeiten daran nur durch geschultes Fachpersonal.' },
  hvbatterie: { kat: 'Licht & Elektrik', wichtig: true, was: 'Hochvoltbatterie (Akku): der große Energiespeicher für den Elektroantrieb.', tipp: '⚠️ Mehrere hundert Volt – niemals selbst öffnen! Orange Kabel bedeuten Hochvolt.' },

  // ---------- Fahrwerk & Bremsen ----------
  reifen: { kat: 'Fahrwerk & Bremsen', wichtig: true, was: 'Die einzige Verbindung des Autos zur Straße.', tipp: 'Gesetzlich mind. 1,6 mm Profil (empfohlen: Sommer 3 mm, Winter 4 mm). Luftdruck einmal im Monat prüfen.' },
  felge: { kat: 'Fahrwerk & Bremsen', was: 'Trägt den Reifen. Die Größe wird in Zoll angegeben.', tipp: 'Bordsteinschäden können zu schleichendem Luftverlust führen.' },
  radschrauben: { kat: 'Fahrwerk & Bremsen', wichtig: true, was: 'Radschrauben halten das Rad an der Radnabe.', tipp: 'Nach jedem Radwechsel nach 50–100 km nachziehen (Drehmoment steht im Bordbuch).' },
  bremsscheibe: { kat: 'Fahrwerk & Bremsen', wichtig: true, was: 'Dreht sich mit dem Rad. Die Bremsbeläge reiben daran und bremsen so das Auto.', tipp: 'Die Mindestdicke ist eingeprägt. Meist bei jedem zweiten Belagwechsel mittauschen.' },
  bremssattel: { kat: 'Fahrwerk & Bremsen', wichtig: true, was: 'Bremssattel mit Bremsbelägen: drückt die Beläge mit Hydraulik gegen die Scheibe.', tipp: 'Beläge halten ca. 30.000–60.000 km. Bremsflüssigkeit alle 2 Jahre wechseln.' },
  federbein: { kat: 'Fahrwerk & Bremsen', wichtig: true, was: 'Federbein aus Feder und Stoßdämpfer: federt Unebenheiten ab und hält das Rad am Boden.', tipp: 'Schaukelt das Auto nach dem Einfedern nach, sind die Dämpfer verschlissen.' },
  querlenker: { kat: 'Fahrwerk & Bremsen', wichtig: true, was: 'Führt das Rad und verbindet es beweglich mit der Karosserie.', tipp: 'Poltern über Bodenwellen? Oft sind die Gummilager ausgeschlagen.' },
  lenkgetriebe: { kat: 'Fahrwerk & Bremsen', wichtig: true, was: 'Lenkgetriebe mit Spurstangen: macht aus dem Drehen am Lenkrad eine Bewegung der Räder.', tipp: 'Spurstangenköpfe sind Verschleißteile – nach dem Tausch die Achse vermessen lassen.' },

  // ---------- Innenraum ----------
  sitz: { kat: 'Innenraum', was: 'Sitz mit Gestell, Polsterung und Bezug.', tipp: '⚠️ Im Sitz steckt oft ein Seitenairbag. Stecker unter dem Sitz nur bei abgeklemmter Batterie lösen.' },
  rueckbank: { kat: 'Innenraum', was: 'Rücksitzbank, oft umklappbar.', tipp: 'Darunter liegen häufig Tank, Kraftstoffpumpe oder die Hybrid-Batterie.' },
  lenkrad: { kat: 'Innenraum', wichtig: true, was: 'Lenkrad mit Fahrerairbag in der Mitte.', tipp: '⚠️ Den Airbag nur in der Fachwerkstatt ausbauen lassen.' },
  lenksaeule: { kat: 'Innenraum', was: 'Verbindet das Lenkrad mit dem Lenkgetriebe. Bei einem Unfall schiebt sie sich zusammen.', tipp: 'Spiel im Lenkrad? Lenksäule und Kreuzgelenke prüfen lassen.' },
  armaturen: { kat: 'Innenraum', was: 'Armaturenbrett mit Tacho, Lüftung, Radio und Beifahrerairbag.', tipp: 'Leuchtende Warnlampen im Tacho nie ignorieren – rot heißt: anhalten!' },
  mittelkonsole: { kat: 'Innenraum', was: 'Mittelkonsole mit Schalthebel, Ablagen und Bedienelementen.', tipp: 'Krümel und Flüssigkeiten fernhalten – darunter liegen Kabel.' },

  // ---------- Licht & Elektrik ----------
  scheinwerfer: { kat: 'Licht & Elektrik', wichtig: true, was: 'Scheinwerfer für Abblend- und Fernlicht, meist mit Tagfahrlicht.', tipp: 'Halogenlampen kann man oft selbst wechseln, LED-Scheinwerfer nur als ganze Einheit. Einstellung beim Licht-Test prüfen lassen.' },
  rueckleuchte: { kat: 'Licht & Elektrik', wichtig: true, was: 'Rückleuchte mit Rück-, Brems- und Blinklicht.', tipp: 'Bremslichter regelmäßig prüfen – am besten mit einer Helferin oder einem Helfer.' },
  fensterheber: { kat: 'Licht & Elektrik', was: 'Elektromotor mit Seilzug, der die Seitenscheibe hoch- und runterfährt.', tipp: 'Fährt die Scheibe nicht mehr hoch, ist oft der Seilzug gerissen – Reparatursätze gibt es günstig.' },
  batterie: { kat: 'Licht & Elektrik', wichtig: true, was: '12-Volt-Starterbatterie: versorgt den Anlasser und das Bordnetz.', tipp: 'Hält ca. 4–6 Jahre. Abklemmen: zuerst Minus (−). Anklemmen: zuerst Plus (+).' },

  // ---------- Bodykit ----------
  spoiler: { kat: 'Bodykit', was: 'Heckspoiler bzw. Heckflügel: erzeugt Abtrieb und drückt das Heck bei hohem Tempo auf die Straße.', tipp: 'Nachgerüstete Spoiler brauchen ein Gutachten oder eine ABE.' },
  splitter: { kat: 'Bodykit', was: 'Frontsplitter: Lippe unter dem Stoßfänger für weniger Auftrieb vorne.', tipp: 'Vorsicht an Bordsteinen und Rampen – hier setzt man leicht auf.' },
  schweller: { kat: 'Bodykit', was: 'Seitenschweller-Verkleidung: lenkt die Luft an der Seite entlang.', tipp: 'Wer tieferlegt, sollte die Bodenfreiheit im Blick behalten.' },
  diffusor: { kat: 'Bodykit', was: 'Heckdiffusor: beruhigt die Luft unter dem Auto und erzeugt Abtrieb.', tipp: 'Rein optische Diffusoren sind am häufigsten – echte Wirkung erst bei hohem Tempo.' },
};
