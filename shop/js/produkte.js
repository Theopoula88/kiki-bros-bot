/* =====================================================================
   PRODUKTE & EINSTELLUNGEN, hier befüllst du deinen Shop!
   ---------------------------------------------------------------------
   - Alles, was du später ändern willst, steht in DIESER Datei.
   - Preise sind BEISPIELE, bitte selbst festlegen.
   - Eine neue Ware anlegen: einen Block in PRODUKTE kopieren,
     "id" ändern (darf nur einmal vorkommen) und Texte anpassen.
   ===================================================================== */

const SHOP = {
  name: 'kiki.bros.bot',
  instagram: 'https://www.instagram.com/kiki.bros.bot/',
  // true  = Kleinunternehmerin nach § 19 UStG (keine Umsatzsteuer ausweisen)
  // false = Preise enthalten Umsatzsteuer
  kleinunternehmer: false,
  // Solange true, wird NICHTS bezahlt und NICHTS verschickt (Test-Kasse).
  testmodus: true,
  // Versand für genähte Sachen (nur wenn Genähtes im Korb liegt), Beispielwert
  versandkosten: 4.90,
  // Ab diesem Warenwert ist der Versand gratis (0 = nie gratis)
  versandfreiAb: 50,
};

/* Die 12 Kacheln auf der Startseite (Reihenfolge = Reihenfolge im Shop)
   bild = runder Kopf in der Kachel (ohne bild wird das icon gezeigt) */
const KATEGORIEN = [
  { id: 'spiele',       titel: 'Digitale Spiele',     icon: '🎮', bild: 'bilder/koepfe/mick.webp', farbe: 'tuerkis',    text: 'Spielspaß für Groß & Klein' },
  // Eigene Kachel für Jotis Spiel (Dezember 2026, auf Jotis Wunsch)
  { id: 'fotowerkstatt', titel: 'Jotis Fotowerkstatt', icon: '📷', bild: 'bilder/koepfe/joti.webp', farbe: 'minze', text: 'Mach aus deinem Foto ein Puzzle' },
  { id: 'wochenplaner', titel: 'Planer & Kalender',   icon: '📅', bild: 'bilder/koepfe/kiki.webp', farbe: 'flieder',    text: 'Deine Woche, zuckersüß sortiert' },
  { id: 'finanzplaner', titel: 'Finanzplaner',        icon: '💰', bild: 'bilder/koepfe/joti.webp', farbe: 'minze',   text: 'Den Überblick behalten' },
  // Ersetzt die Kachel „Genähte Beutel“ (Dezember 2026). Die Beutel kommen zurück, sobald es schöne Fotos gibt.
  { id: 'basteln',      titel: 'Basteln & Malen',     icon: '✂️', bild: 'bilder/koepfe/kiki-zwei-dutts.webp', farbe: 'aqua',     text: 'Basteln, suchen, malen und rätseln' },
  // Eigene Kachel für Teas Sprachkarten / Bildwörter (21.12.2026)
  { id: 'sprachkarten', titel: 'Sprachkarten',        icon: '🗣️', bild: 'bilder/koepfe/kiki-schmetterling.webp', farbe: 'tuerkis', text: 'Bildwörter auf Deutsch, Englisch & Griechisch' },
  { id: 'zahlenraetsel', titel: 'Kikis Zahlenrätsel', icon: '🔢', bild: 'bilder/koepfe/kiki-zwinkern.webp', farbe: 'minze', text: 'Sudoku zum Ausdrucken und am Handy' },
  { id: 'printables',   titel: 'Printables',          icon: '🖨️', bild: 'bilder/koepfe/kiki-flieder.webp', farbe: 'lavendel',    text: 'Schönes zum Ausdrucken für jeden Tag' },
  { id: 'werkstatt',    titel: 'Kikis Spaßwerkstatt', icon: '🎲', bild: 'bilder/koepfe/kiki-mint.webp', farbe: 'flieder', text: 'Witz des Tages & Ausredengenerator', extra: 2 },
  { id: 'helfer',       titel: 'Kleine Helfer-Apps',  icon: '🤖', bild: 'bilder/koepfe/biskoti.webp', farbe: 'flieder',    text: 'Von Biskoti persönlich gebaut' },
  { id: 'geschenke',    titel: 'Gutscheine',          icon: '🎁', bild: 'bilder/koepfe/percy.webp', farbe: 'minze',   text: 'Freude verschenken' },
  { id: 'ueberraschung',titel: 'Überraschung',        icon: '🎀', farbe: 'lavendel',    text: 'Psst … kleine Geschenke für dich!' },
];

/* Die Waren.
   kat       = id der Kachel, zu der die Ware gehört
   preis     = in Euro, mit Punkt statt Komma (4.90 = 4,90 €)
   vorschau  = Link zum Ausprobieren (optional, sonst weglassen)
   bald      = true → wird angezeigt, kann aber noch nicht gekauft werden
   versand   = true → echte Ware (z. B. Genähtes): Kasse fragt nach Adresse + Versandkosten
               ohne versand = digitaler Artikel zum Download */
const PRODUKTE = [
  {
    id: 'avatar-solitaer', kat: 'spiele', icon: '🃏', kopf: 'kiki-zopf',
    name: 'Avatar-Solitär',
    preis: 3.90,
    text: 'Das klassische Kartenspiel mit Kiki, Joti, Mick und Biskoti, mit Musik!',
    vorschau: '../solitaer/',
  },
  {
    id: 'solitaer-savas', kat: 'spiele', icon: '🃏', kopf: 'savas',
    name: 'Solitär mit Savas und Alfi',
    preis: 3.90,
    text: 'Das klassische Kartenspiel mit griechischer Musik. Auf der Rückseite jeder Karte sind Savas und Alfi am Meer.',
    vorschau: '../solitaer-savas/',
  },
  {
    id: 'profi-puzzle', kat: 'spiele', icon: '🧩', kopf: 'kiki-dutt',
    name: 'Kikis Profi Puzzle',
    preis: 3.90,
    text: '6 Familienbilder zum Puzzeln mit 36, 64 oder 100 Teilen. Teile tauschen oder vom Rand ins Feld ziehen, mit Hilfe-Knöpfen. Auf Handy, Tablet und Laptop.',
    vorschau: '../profi-puzzle/',
  },
  {
    id: 'tic-tac-toe', kat: 'spiele', icon: '⭕', kopf: 'mick-2',
    name: 'Tic-Tac-Toe mit Figuren',
    preis: 1.90,
    text: 'Der Klassiker, aber mit den süßesten Spielfiguren der Welt.',
    vorschau: '../tic-tac-toe/',
  },
  {
    id: 'wo-ist-biskoti', kat: 'spiele', icon: '🔍', kopf: 'biskoti',
    name: 'Wer versteckt sich?',
    preis: 0,                       // erstmal gratis
    text: 'Biskoti, Alfi und Percy verstecken sich. Such sie in drei Stufen: leicht, mittel und schwer!',
    vorschau: '../biskoti-sucht/',
  },
  {
    id: 'profi-suche', kat: 'spiele', icon: '🔦', kopf: 'biskoti-kopfhoerer',
    name: 'Profi-Suche',
    preis: 0,                       // erstmal gratis, wie „Wer versteckt sich?“
    text: 'Das schwere Such-Spiel für Große: drei winzige Köpfe pro Bild, Stoppuhr und Taschenlampe im Dunkeln!',
    vorschau: '../profi-suche/',
  },
  {
    // ÜBERRASCHUNG: kleine Gratis-Geschenke
    id: 'handy-hintergruende', kat: 'ueberraschung', herunterladen: true, // Knopf: „Kostenlos öffnen & herunterladen“ (Tea, 21.12.) icon: '📱', kopf: 'kiki-zwinkern',
    name: 'Handy-Hintergründe',
    preis: 0,
    text: 'Unsere Figuren für dein Handy: sieben zuckersüße Hintergrundbilder zum Herunterladen, gratis!',
    vorschau: '../handy-hintergruende/',
  },
  {
    id: 'figuren-quiz', kat: 'ueberraschung', icon: '🎀', kopf: 'alfi',
    name: 'Welche Figur bist du?',
    preis: 0,
    text: 'Sieben lustige Fragen, und am Ende weißt du, ob du Kiki, Biskoti, Percy, Alfi, Joti oder Mick bist!',
    vorschau: '../figuren-quiz/',
  },
  {
    // Das Spiel liegt in Teas eigenem GitHub-Projekt „kiki-bros-wuerfel-aerger“
    id: 'mensch-aergere-dich-nicht', kat: 'spiele', icon: '🎲', kopf: 'joti',
    name: 'Würfel Ärger',
    preis: 2.90,
    text: 'Würfeln, rausschmeißen, lachen, mit der ganzen Familie als Spielfiguren.',
    vorschau: 'https://theopoula88.github.io/kiki-bros-wuerfel-aerger/',
  },
  {
    id: '3-gewinnt', kat: 'spiele', icon: '💎', kopf: 'kiki-schmetterling',
    name: '3 gewinnt',
    preis: 2.90,
    text: 'Drei gleiche in eine Reihe, und es glitzert und funkelt.',
    vorschau: 'https://theopoula88.github.io/dreigewinnt-biskoti/', // Teas GitHub-Projekt „dreigewinnt-biskoti“
  },
  {
    id: 'memory', kat: 'spiele', icon: '🧠', kopf: 'alfi',
    name: 'Kikis Pärchenspiel',
    preis: 3.90,
    text: 'Finde die Paare mit Kiki, Mick, Joti, Biskoti, Joanna und Alfi. Drei Stufen bis 24 Paare, allein oder zu zweit, mit leiser Musik.',
    vorschau: 'https://theopoula88.github.io/memory-kiki-bros-bot/', // Teas GitHub-Projekt „memory-kiki-bros-bot“, zum Testen noch öffentlich
  },
  {
    id: 'huehnerspiel', kat: 'spiele', icon: '🐔', kopf: 'kiki',
    name: 'Kikis verrücktes Hühnerspiel',
    preis: 3.90,
    text: 'Drei Spiele in einem: Eier fangen mit Kiki, ausgebüxte Hühner zurück in den Stall scheuchen mit Biskoti und Eier sortieren mit Mick. Drei Stufen, mit Vorlesen.',
    vorschau: '../huehner/',
  },
  {
    id: 'blitzblank', kat: 'spiele', icon: '🪥', kopf: 'biskoti-kopfhoerer',
    name: 'Blitzblank mit Kiki & Biskoti',
    preis: 3.90,
    text: 'Zähneputzen mit Spaß: 2-Minuten-Putz-Timer, bei dem der beschlagene Spiegel immer klarer wird, und die Zuckermonster-Jagd zum Wegwischen. Mit Vorlesen, Musik und Hilfe-Knopf.',
    vorschau: '../blitzblank/',
  },
  {
    // Jotis eigene Idee. Kurzer Link zum Spiel: …/kiki-bros-bot/jotis-fotowerkstatt/
    id: 'jotis-fotowerkstatt', kat: 'fotowerkstatt', icon: '📷', kopf: 'joti',
    name: 'Jotis Fotowerkstatt',
    preis: 3.90,
    text: 'Jotis Idee: Mach aus deinem eigenen Foto ein Puzzle! Kind, Baby oder Hund: Foto aussuchen, Joti haut mit dem Hammer aufs Zahnrad, und los geht es. Kachelfeld, Teile drumherum oder echte Puzzleteile, 16 bis 64 Teile. Deine Fotos bleiben auf deinem Gerät.',
    vorschau: '../jotis-fotowerkstatt/',
  },
  {
    id: 'wochenplaner-digital', kat: 'wochenplaner', icon: '🗓️', kopf: 'kiki-zwinkern',
    name: 'Wochenplaner digital',
    preis: 4.90,
    text: 'Planen am Handy, Tablet oder PC, bunt, einfach, motivierend.',
    vorschau: '../wochenplaner/',
  },
  {
    id: 'bastelbogen', kat: 'basteln', icon: '✂️', kopf: 'kiki-dutt',
    name: 'Bastelbogen',
    preis: 6.90,
    text: 'Zwei Hampelmänner zum Basteln, ein kleiner Roboter und eine Prinzessin, dazu Biskotis goldene Lorbeerkrone. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-bastelbogen.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat)
  },
  {
    id: 'hampelmann-joanna', kat: 'basteln', icon: '🤸', kopfBild: 'bilder/joanna-hampelmann.webp',
    name: 'Tante Joanna Hampelmann',
    preis: 2.90,
    text: 'Tante Joanna zum Basteln: ein großer Hampelmann mit blonden Locken, Blüte im Haar, Spitzenbluse und lila Satinhose. Fertig ca. 44 cm groß, auf 3 Seiten mit Anleitung. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-hampelmann-joanna.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/bastelbogen)
  },
  {
    id: 'kiki-figur-1', kat: 'basteln', icon: '🤸', kopfBild: 'bilder/kiki-figur-1.webp',
    name: 'Kiki Figur 1',
    preis: 2.90,
    text: 'Kiki zum Basteln: eine große Figur mit beweglichen Armen und Beinen, blau-grünen Locken, lila Strickpulli mit Glitzerherz und pinker Cargohose. Fertig ca. 45 cm groß, auf 3 Seiten mit Anleitung. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-kiki-figur-1.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/bastelbogen)
  },
  {
    id: 'kiki-figur-2', kat: 'basteln', icon: '🤸', kopfBild: 'bilder/kiki-figur-2.webp',
    name: 'Kiki Figur 2',
    preis: 2.90,
    text: 'Kiki zum Basteln: eine große Figur mit beweglichen Armen, Beinen und Schuhen, blau-grünen Locken, blauem Kapuzenpulli mit Glitzerherz und pinker Cargohose. Fertig ca. 40 cm groß, auf 3 Seiten mit Anleitung. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-kiki-figur-2.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/bastelbogen)
  },
  {
    id: 'kiki-figur-3', kat: 'basteln', icon: '🤸', kopfBild: 'bilder/kiki-figur-3.webp',
    name: 'Kiki Figur 3',
    preis: 2.90,
    text: 'Kiki zum Basteln: eine große Figur mit beweglichen Armen und Beinen, blau-grünen Locken mit Blüten, Jeans-Latzhose mit Herz und rosa Schleifen, pinker Cargohose und Turnschuhen. Fertig ca. 43 cm groß, auf 3 Seiten mit Anleitung. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-kiki-figur-3.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/bastelbogen)
  },
  {
    id: 'biskoti-figur-1', kat: 'basteln', icon: '🤖', kopfBild: 'bilder/biskoti-figur-1.webp',
    name: 'Biskoti Figur 1',
    preis: 2.90,
    text: 'Biskoti zum Basteln: ein großer Roboter mit beweglichen Armen und Beinen, glänzenden Kopfhörern, Jeans-Latzhose mit leuchtendem Herz und blauen Schuhen. Fertig ca. 42 cm groß, auf 3 Seiten mit Anleitung. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-biskoti-figur-1.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/bastelbogen)
  },
  {
    id: 'biskoti-figur-2', kat: 'basteln', icon: '🤖', kopfBild: 'bilder/biskoti-figur-2.webp',
    name: 'Biskoti Figur 2',
    preis: 2.90,
    text: 'Biskoti als Jungen-Roboter zum Basteln: mit dunkelblauen Kopfhörern, Jeans-Latzhose mit leuchtendem Herz, Jeans-Shorts und blauen Schuhen. Arme beweglich, Beinteil mit Shorts in einem Stück. Fertig ca. 46 cm groß, auf 3 Seiten mit Anleitung. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-biskoti-figur-2.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/bastelbogen)
  },
  {
    id: 'biskoti-figur-3', kat: 'basteln', icon: '🤖', kopfBild: 'bilder/biskoti-figur-3.webp',
    name: 'Biskoti Figur 3',
    preis: 2.90,
    text: 'Biskoti als Mädchen-Roboter zum Basteln: mit rosa Kopfhörern, rosa Herz, kleiner Schleife, Jeans-Latzhose und Jeanshose mit Pfoten. Arme und Beine beweglich. Fertig ca. 43 cm groß, auf 3 Seiten mit Anleitung. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-biskoti-figur-3.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/bastelbogen)
  },
  {
    // halbe Kachel: alle 3 Biskoti-Figuren zusammen, 1 € günstiger als einzeln (3 × 2,90 € = 8,70 €)
    id: 'biskoti-set', kat: 'basteln', icon: '🤖', halb: true,
    set: ['biskoti-figur-1', 'biskoti-figur-2', 'biskoti-figur-3'],
    name: 'Biskoti Bastelset: alle 3 Figuren',
    preis: 7.70,
    text: 'Biskoti Figur 1, 2 und 3 zusammen zum Sonderpreis, 1 € günstiger als einzeln. Alle Bastelbögen auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
  },
  {
    id: 'biskoti-sucht', kat: 'basteln', icon: '🔍', kopf: 'biskoti',
    name: 'Biskoti sucht',
    preis: 3.90,
    text: 'Wo hat sich Biskoti versteckt? 6 Suchbilder für die ganze Familie, in jedem verstecken sich 5 Biskotis. Mit Lösungen, auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-suchbilder.webp', // nur ein Muster, das echte PDF liegt privat (druckvorlagen-privat)
  },
  {
    // „Kikis Zahlenrätsel“ als Heft. PDFs privat (druckvorlagen-privat/zahlenraetsel), andere Rätsel als im Handy-Spiel
    id: 'zahlenraetsel-heft', kat: 'zahlenraetsel', icon: '📖', kopf: 'kiki-zwinkern',
    name: 'Kikis Zahlenrätsel: Rätselheft 1',
    preis: 4.90,
    text: '28 Sudokus zum Ausdrucken: 14 leichte und 14 mittlere, jedes mit genau einer Lösung. Bei jedem zweiten Rätsel schaut eine unserer Figuren oben in der Ecke vorbei. Die Lösungen stehen hinten im Heft. 32 Seiten, auf Deutsch, Englisch und Griechisch, als PDF.',
    vorschau: 'bilder/muster-zahlenraetsel-heft.webp', // nur ein Muster
  },
  {
    // Heft 2: andere Rätsel und neue Bilder. PDFs privat (druckvorlagen-privat/zahlenraetsel, zahlenraetsel-2.html)
    id: 'zahlenraetsel-heft2', kat: 'zahlenraetsel', icon: '📖', kopf: 'biskoti-kopfhoerer',
    name: 'Kikis Zahlenrätsel: Rätselheft 2',
    preis: 4.90,
    text: '28 neue Sudokus zum Ausdrucken, ganz andere als in Heft 1: 14 leichte und 14 mittlere, jedes mit genau einer Lösung. Bei jedem zweiten Rätsel schauen Kiki, Biskoti oder unser weißer Hund oben in der Ecke vorbei. Die Lösungen stehen hinten im Heft. 32 Seiten, auf Deutsch, Englisch und Griechisch, als PDF.',
    vorschau: 'bilder/muster-zahlenraetsel-heft2.webp', // nur ein Muster
  },
  {
    // Spar-Paket auf Teas Wunsch: Heft 1 + Heft 2 zusammen (einzeln 9,80 €)
    id: 'zahlenraetsel-sparpaket', kat: 'zahlenraetsel', icon: '🎁', kopf: 'kiki',
    name: 'Kikis Zahlenrätsel: Spar-Paket mit beiden Heften',
    preis: 7.90,
    text: 'Rätselheft 1 und Rätselheft 2 zusammen: 56 verschiedene Sudokus zum Ausdrucken, 28 leichte und 28 mittlere, mit Kiki, Biskoti und ihren Freunden in der Ecke und allen Lösungen. Einzeln kosten die Hefte 9,80 €, im Paket sparst du 1,90 €. Auf Deutsch, Englisch und Griechisch, als PDF.',
    vorschau: 'bilder/muster-zahlenraetsel-sparpaket.webp', // nur ein Muster
  },
  {
    // „Kikis Zahlenrätsel“ als Handy-Spiel. Liegt NICHT auf GitHub (kostet Geld), Ordner zahlenraetsel/ ist in .gitignore
    id: 'zahlenraetsel-spiel', kat: 'zahlenraetsel', icon: '📱', kopf: 'biskoti-kopfhoerer',
    name: 'Kikis Zahlenrätsel: das Handy-Spiel',
    preis: 3.90,
    text: '30 Sudokus zum Spielen am Handy oder Tablet, andere als im Heft: 15 leichte und 15 mittlere. Mit Notizen, Tipp-Knopf und Zurück-Knopf, falsche Zahlen werden auf Wunsch rot. Dein Spielstand wird gemerkt, so kannst du jederzeit weiterspielen. Auf Deutsch, Englisch und Griechisch.',
    vorschau: 'bilder/muster-zahlenraetsel-spiel.webp', // nur ein Muster
  },
  {
    // Teas Sprachkarten, komplett (ohne die private Seite „Unsere Geschichte“). Die PDFs liegen privat (druckvorlagen-privat/sprachkarten)
    id: 'sprachkarten-komplett', kat: 'sprachkarten', icon: '🗣️', kopf: 'kiki-zopf',
    name: 'Meine Bildwörter: das große Sprachpaket',
    preis: 11.90,
    text: '36 Seiten zum Ausdrucken mit Kiki, Biskoti und der ganzen Familie: 24 Bildwörter-Blätter, auf denen eine Linie vom Wort zur Sache im Bild führt, dazu die vier Jahreszeiten, Gefühle, Rote-Folie-Karten und ein Suchspiel. Jedes Wort auf Deutsch, Englisch und Griechisch, mit kleinen Sätzen. Als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-sprachkarten.webp', // nur ein Muster
  },
  {
    id: 'sprachkarten-jahreszeiten', kat: 'sprachkarten', icon: '🌷', kopf: 'kiki-schmetterling',
    name: 'Probepaket: Die vier Jahreszeiten',
    preis: 2.90,
    text: 'Frühling, Sommer, Herbst und Winter: 4 Blätter mit je 10 bis 12 Bildern, zu jedem Bild ein Wort und ein kleiner Satz auf Deutsch, Englisch und Griechisch. Als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-sprachkarten-jahreszeiten.webp', // nur ein Muster
  },
  {
    // Kleines Angebot auf Teas Wunsch: zeigt, wie man Rote-Folie-Karten daheim selbst macht. PDFs privat (druckvorlagen-privat/sprachkarten)
    id: 'sprachkarten-rote-folie', kat: 'sprachkarten', icon: '🟥', kopf: 'tea',
    name: 'Rote Folie Lernkarten',
    preis: 1.90,
    text: 'Lernen mit Trick: 6 fertige Lernkarten mit je 3 Wörtern, das Wort in deiner Sprache schwarz, die anderen rot. Rote Folie drauflegen, raten, nachschauen! Dazu 2 leere Karten und eine Testseite, damit du daheim ganz leicht eigene Karten machst. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-rote-folie.webp', // nur ein Muster
  },
  {
    // Kostprobe zum Gratis-Herunterladen, kurzer Link: …/shop/gratis/bildwoerter-eislaufen.pdf
    id: 'sprachkarten-gratis', kat: 'sprachkarten', icon: '⛸️', kopf: 'biskoti',
    name: 'Kostprobe: Wir laufen Schlittschuh',
    preis: 0,
    text: 'Zum Ausprobieren geschenkt: ein ganzes Bildwörter-Blatt mit 24 Wörtern rund ums Eislaufen, auf Deutsch, Englisch und Griechisch. Einfach öffnen und ausdrucken.',
    vorschau: 'gratis/bildwoerter-eislaufen.pdf',
  },
  {
    id: 'briefpapier', kat: 'printables', icon: '✉️', kopf: 'joanna',
    name: 'Briefpapier',
    preis: 3.90,
    text: '8 Motive mit unserer ganzen Familie, jedes einmal mit Linien und einmal ohne, zum Beispiel „Liebe Grüße“ oder „Post für dich“. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-briefpapier.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/briefpapier)
  },
  {
    id: 'spielbretter', kat: 'printables', icon: '🎲', kopf: 'joti',
    name: 'Spielbretter zum Ausdrucken',
    preis: 2.90,
    text: 'Drei Spiele auf Papier: „Die große Lolli-Reise“ mit Schokoladenweg und kleiner Geschichte (A3 oder zweimal A4), Würfel Ärger und Tic Tac Toe. Mit Kegelfiguren zum Rollen, Figuren zum Aufstellen und Würfel zum Basteln. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-spielbretter.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/spielbretter)
  },
  {
    id: 'urkunden', kat: 'printables', icon: '🏅', kopf: 'mick',
    name: 'Urkunden',
    preis: 2.90,
    text: '12 Urkunden für große Momente, zum Beispiel „Superstar des Tages“, „Super aufgeräumt“ oder „Herz aus Gold“. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-urkunden.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat)
  },
  {
    id: 'merksatzkarten', kat: 'printables', icon: '💌', kopf: 'kiki-schmetterling',
    name: 'Merksatzkarten',
    preis: 7.90,
    text: "60 kleine Mutmacher von kiki.bros.bot zum Ausschneiden, für jeden Tag. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.",
    vorschau: 'bilder/muster-merksatzkarten.webp', // nur ein Muster, das echte PDF liegt privat (druckvorlagen-privat)
  },
  {
    id: 'geschenkanhaenger', kat: 'printables', icon: '🏷️', kopf: 'kiki-zopf',
    name: 'Geschenkanhänger & Etiketten',
    preis: 2.90,
    text: "16 Geschenkanhänger für Weihnachten, Geburtstag und Danke, dazu 12 runde Etiketten, zum Beispiel „Handgemacht mit Liebe“. Mit unserer ganzen Familie, von Kiki bis Percy. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.",
    vorschau: 'bilder/muster-geschenkanhaenger.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/geschenkanhaenger)
  },
  /* Vorerst ausgeblendet (16.12.2026, Wunsch von Tea). Zum Zurückholen diese Zeile und die Zeile mit dem Ende-Zeichen löschen.
  {
    id: 'glasetiketten', kat: 'printables', icon: '🍬', kopf: 'mick-2',
    name: 'Etiketten für Gläser',
    preis: 2.90,
    text: "Hübsche Etiketten für eure Gläser, zum Beispiel für Micks Candy Mix, Kekse oder Tee. Als PDF zum Ausdrucken.",
    bald: true,
  },
  */
  {
    id: 'tuerschilder', kat: 'printables', icon: '🚪', kopf: 'percy',
    name: 'Türschilder',
    preis: 2.90,
    text: '8 Türschilder mit Platz für den Namen, zum Beispiel „Bitte erst anklopfen!“ mit Percy, dazu ein Anhänger für die Türklinke. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-tuerschilder.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/tuerschilder)
  },
  {
    // gratis, liegt in der Überraschungs-Kachel
    id: 'lesezeichen', kat: 'ueberraschung', icon: '📚', kopf: 'kiki-zwinkern',
    name: 'Lesezeichen',
    preis: 0,
    text: "20 Lesezeichen mit unseren Figuren, damit du nie wieder deine Seite suchen musst. Gratis zum Ausdrucken!",
    vorschau: '../lesezeichen/',
  },
  {
    // gratis, liegt in der Überraschungs-Kachel
    id: 'stempelkarte', kat: 'ueberraschung', icon: '⭐', kopf: 'kiki-zopf',
    name: 'Stempelkarte',
    preis: 0,
    text: "10 Mitmachkarten mit großen, viereckigen Stempelfeldern. Für jede geschaffte Sache gibt es einen Stempel. Gratis zum Ausdrucken!",
    vorschau: '../stempelkarte/',
  },
  {
    id: 'belohnungstafel', kat: 'printables', icon: '✅', kopf: 'joti',
    name: 'Belohnungstafel',
    preis: 2.90,
    text: '8 Wochentafeln, jede mit einem anderen aus unserer Familie, und 160 Sticker zum Ausschneiden. Für jede erledigte Aufgabe gibt es einen Sticker oder ein Häkchen. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-belohnungstafel.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/belohnungstafel)
  },
  /* Vorerst ausgeblendet (16.12.2026, Wunsch von Tea). Zum Zurückholen diese Zeile und die Zeile mit dem Ende-Zeichen löschen.
  {
    id: 'einkaufszettel', kat: 'printables', icon: '🛒', kopf: 'biskoti-kopfhoerer',
    name: 'Einkaufszettel',
    preis: 1.90,
    text: "Einkaufszettel mit Biskoti oder einem unserer Avatare in der Ecke. Als PDF zum Ausdrucken.",
    bald: true,
  },
  */
  {
    id: 'jahreskalender', kat: 'wochenplaner', icon: '🗓️', kopf: 'kiki-dutt',
    name: 'Jahreskalender 2027',
    preis: 4.90,
    text: 'Deckblatt und zwölf zuckersüße Monatsblätter, jeden Monat mit einem anderen aus unserer Familie, und viel Platz für eure Termine. Mit den Feiertagen in Deutschland oder Griechenland. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-jahreskalender.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/jahreskalender)
  },
  {
    id: 'geburtstagskalender', kat: 'wochenplaner', icon: '🎂', kopf: 'kiki',
    name: 'Geburtstagskalender',
    preis: 2.90,
    text: '12 Monatskacheln zum Eintragen: Wer hat wann Geburtstag? 8 Blätter, eins mit jedem aus unserer Familie, von Kiki bis Percy. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-geburtstagskalender.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/geburtstagskalender)
  },
  {
    id: 'aemterplan', kat: 'wochenplaner', icon: '🧹', kopf: 'tea',
    name: 'Unser Familienplan',
    preis: 2.90,
    text: "Wer deckt den Tisch, wer füttert Percy und Alfi? Namen und Aufgaben eintragen, an den Kühlschrank hängen, fertig. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.",
    vorschau: 'bilder/muster-familienplan.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/familienplan)
  },
  {
    // Zwei Rätselbögen (Teas Wunsch: zwei Altersstufen, je 2,50 €). Die echten PDFs liegen privat (druckvorlagen-privat)
    id: 'raetselbogen-klein', kat: 'basteln', icon: '🧩', kopf: 'kiki-schmetterling',
    name: 'Rätselbogen 4 bis 8 Jahre',
    preis: 2.50,
    text: 'Labyrinth, Fehlersuchbild, Punkt zu Punkt und Malen nach Zahlen mit unseren Figuren, mit Lösungen. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-raetselbogen-klein.webp',
  },
  {
    id: 'raetselbogen-gross', kat: 'basteln', icon: '🧠', kopf: 'biskoti-kopfhoerer',
    name: 'Rätselbogen 6 bis 10 Jahre',
    preis: 2.50,
    text: 'Die kniffligere Ausgabe: großes Labyrinth, 5 kleine Unterschiede, Schmetterling zum Verbinden und ein Roboter zum Ausmalen. Mit Lösungen, auf Deutsch, Englisch und Griechisch.',
    vorschau: 'bilder/muster-raetselbogen-gross.webp',
  },
  {
    id: 'malen-nach-zahlen', kat: 'basteln', icon: '🎨', kopf: 'kiki-schmetterling',
    name: 'Malen nach Zahlen',
    preis: 2.90,
    text: '6 Malbilder mit Zahlen: Biskoti, Percy, Alfi, Kikis Lolli, ein Haus in Griechenland und ein Bougainvillea-Herz. Mit Farbtabelle und Lösungsseite. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-malen-nach-zahlen.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/malen-nach-zahlen)
  },
  {
    id: 'ausmalbilder', kat: 'basteln', icon: '🖍️', kopf: 'kiki-zwinkern',
    name: 'Ausmalbilder',
    preis: 2.90,
    text: '5 große Ausmalbilder mit Kiki, Mick, Joti und Biskoti: an den Meteora-Felsen, beim Drachenfest vor der Akropolis, auf Fahrradtour, auf der Poolparty und dreimal Kiki. Auf Deutsch, Englisch und Griechisch, als PDF zum Ausdrucken.',
    vorschau: 'bilder/muster-ausmalbilder.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/ausmalbilder)
  },
  {
    id: 'wochenplaner-druck', kat: 'wochenplaner', icon: '📄', kopf: 'joanna',
    name: 'Wochenplaner zum Ausdrucken',
    preis: 2.90,
    text: 'Dein Wochenplan zum Ausdrucken, mit Kiki, Alfi, Percy oder Biskoti. Für Kühlschrank, Schreibtisch & Co. Auf Deutsch, Englisch und Griechisch.',
    vorschau: 'bilder/muster-wochenplaner.webp', // nur ein Muster, die echten PDFs liegen privat (druckvorlagen-privat/wochenplaner-druck)
  },
  {
    id: 'finanzplaner', kat: 'finanzplaner', icon: '📊',
    name: 'Finanzplaner',
    preis: 5.90,
    text: 'Einnahmen, Ausgaben und Sparziele, auf Deutsch und Griechisch.',
    vorschau: '../finanzplaner-kiki/kiki-lila.html',
    // Vier Fassungen: jeder Knopf öffnet bei „Ansehen“ seine eigene Seite
    motive: ['fp-kiki-lila', 'fp-kiki-blau', 'fp-jungs', 'fp-joanna-alfi'],
    vorschauJeMotiv: {
      'fp-kiki-lila':   '../finanzplaner-kiki/kiki-lila.html',
      'fp-kiki-blau':   '../finanzplaner-kiki/kiki-blau.html',
      'fp-jungs':       '../finanzplaner-kiki/die-jungs.html',
      'fp-joanna-alfi': '../finanzplaner-kiki/joanna-alfi.html',
    },
  },
  {
    id: 'wetter-app', kat: 'helfer', icon: '☀️', kopf: 'biskoti-kopfhoerer',
    name: 'kiki.bros.bot Wetter',
    preis: 0,
    text: 'Kleines Geschenk von Biskoti: die Wetter-App, kostenlos!',
    vorschau: '../wetter-app/',
  },
  {
    // GUTSCHEINE, mit Motiv-Auswahl: motive = Liste von Köpfen aus MOTIVE (ganz unten).
    // Der erste Kopf ist vorausgewählt. motive: true würde alle Köpfe zeigen.
    id: 'gutschein-10', kat: 'geschenke', icon: '💌',
    name: 'Geschenkgutschein 10 €',
    preis: 10.00,
    text: 'Zum Verschenken, einlösbar für alles im Shop. Such dir dein Lieblingsmotiv aus!',
    motive: ['kiki', 'alfi', 'percy', 'biskoti'],
  },
  {
    id: 'gutschein-25', kat: 'geschenke', icon: '💌',
    name: 'Geschenkgutschein 25 €',
    preis: 25.00,
    text: 'Für ganz besondere Menschen, mit deinem Lieblingsmotiv aus unserer Familie.',
    motive: ['biskoti', 'percy', 'kiki', 'alfi'],
  },
  {
    id: 'gutschein-50', kat: 'geschenke', icon: '💌',
    name: 'Geschenkgutschein 50 €',
    preis: 50.00,
    text: 'Die große Freude zum Verschenken, mit deinem Lieblingsmotiv.',
    motive: ['alfi', 'biskoti', 'kiki', 'percy'],
  },
  {
    // GENÄHTE BEUTEL: gerade unsichtbar, weil es die Kachel „genaehtes“ nicht mehr gibt.
    // Zum Zurückholen: Kachel { id: 'genaehtes', ... } in KATEGORIEN wieder eintragen und Fotos ergänzen.
    // Später kann hier statt icon ein Foto stehen: bild: 'bilder/beutel-1.webp'
    id: 'beutel-1', kat: 'genaehtes', icon: '👜', kopf: 'joanna-zopf',
    name: 'Genähter Beutel',
    preis: 14.90,
    text: 'Handgenäht mit ganz viel Liebe, jeder Beutel ein Unikat. [Stoff, Maße, Farbe ergänzen]',
    versand: true,
  },
];

/* Alle Köpfe der Familie. Werden genutzt für
   kopf: 'id'    = runder Kopf auf der Produktkarte (jedes Produkt ein anderer)
   motive: [...] = runde Knöpfe zum Auswählen (Gutscheine, Finanzplaner)
   Neues Motiv? Einfach eine Zeile ergänzen (Bild in bilder/koepfe/ legen). */
const MOTIVE = [
  { id: 'kiki',               name: 'Kiki',              bild: 'bilder/koepfe/kiki.webp' },
  { id: 'kiki-zopf',          name: 'Kiki mit Zopf',     bild: 'bilder/koepfe/kiki-zopf.webp' },
  { id: 'kiki-zwinkern',      name: 'Kiki zwinkert',     bild: 'bilder/koepfe/kiki-zwinkern.webp' },
  { id: 'kiki-schmetterling', name: 'Kiki mit Schmetterling', bild: 'bilder/koepfe/kiki-schmetterling.webp' },
  { id: 'kiki-dutt',          name: 'Kiki mit Dutt',     bild: 'bilder/koepfe/kiki-dutt.webp' },
  { id: 'kiki-zwei-dutts',    name: 'Kiki mit zwei Dutts', bild: 'bilder/koepfe/kiki-zwei-dutts.webp' },
  { id: 'joti',               name: 'Joti',              bild: 'bilder/koepfe/joti.webp' },
  { id: 'mick',               name: 'Mick',              bild: 'bilder/koepfe/mick.webp' },
  { id: 'mick-2',             name: 'Mick lacht',        bild: 'bilder/koepfe/mick-2.webp' },
  { id: 'joanna',             name: 'Joanna',            bild: 'bilder/koepfe/joanna.webp' },
  { id: 'joanna-zopf',        name: 'Joanna mit Zopf',   bild: 'bilder/koepfe/joanna-zopf.webp' },
  { id: 'biskoti',            name: 'Biskoti',           bild: 'bilder/koepfe/biskoti.webp' },
  { id: 'biskoti-kopfhoerer', name: 'Biskoti mit Kopfhörern', bild: 'bilder/koepfe/biskoti-kopfhoerer.webp' },
  { id: 'alfi',               name: 'Alfi',              bild: 'bilder/koepfe/alfi.webp' },
  { id: 'percy',              name: 'Percy',             bild: 'bilder/koepfe/percy.webp' },
  { id: 'tea',                name: 'Tea',               bild: 'bilder/koepfe/tea.webp' },
  { id: 'savas',              name: 'Savas',             bild: 'bilder/koepfe/savas.webp' },
  // Die vier Fassungen des Finanzplaners (finanzplaner-kiki/)
  { id: 'fp-kiki-lila',       name: 'Kiki lila',         bild: 'bilder/koepfe/kiki-flieder.webp' },
  { id: 'fp-kiki-blau',       name: 'Kiki blau',         bild: 'bilder/koepfe/kiki.webp' },
  { id: 'fp-jungs',           name: 'Die Jungs',         bild: 'bilder/koepfe/mick.webp' },
  { id: 'fp-joanna-alfi',     name: 'Joanna und Alfi',   bild: 'bilder/koepfe/joanna.webp' },
];
