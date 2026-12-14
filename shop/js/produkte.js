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
  kleinunternehmer: true,
  // Solange true, wird NICHTS bezahlt und NICHTS verschickt (Test-Kasse).
  testmodus: true,
  // Versand für genähte Sachen (nur wenn Genähtes im Korb liegt), Beispielwert
  versandkosten: 4.90,
  // Ab diesem Warenwert ist der Versand gratis (0 = nie gratis)
  versandfreiAb: 50,
};

/* Die 9 Kacheln auf der Startseite (Reihenfolge = Reihenfolge im Shop)
   bild = runder Kopf in der Kachel (ohne bild wird das icon gezeigt) */
const KATEGORIEN = [
  { id: 'spiele',       titel: 'Digitale Spiele',     icon: '🎮', bild: 'bilder/koepfe/mick.webp', farbe: 'tuerkis',    text: 'Spielspaß für Groß & Klein' },
  { id: 'wochenplaner', titel: 'Planer & Kalender',   icon: '📅', bild: 'bilder/koepfe/kiki.webp', farbe: 'flieder',    text: 'Deine Woche, zuckersüß sortiert' },
  { id: 'finanzplaner', titel: 'Finanzplaner',        icon: '💰', bild: 'bilder/koepfe/joti.webp', farbe: 'minze',   text: 'Den Überblick behalten' },
  { id: 'genaehtes',    titel: 'Genähte Beutel',      icon: '👜', bild: 'bilder/koepfe/kiki-zwei-dutts.webp', farbe: 'aqua',     text: 'Handgenäht von unserer Familie' },
  { id: 'printables',   titel: 'Printables',          icon: '🖨️', farbe: 'lavendel',    text: 'Ausdrucken & loslegen' },
  { id: 'malvorlagen',  titel: 'Malvorlagen',         icon: '🎨', bild: 'bilder/koepfe/kiki-zwinkern.webp', farbe: 'aqua', text: 'Kiki & Co. zum Ausmalen' },
  { id: 'helfer',       titel: 'Kleine Helfer-Apps',  icon: '🤖', bild: 'bilder/koepfe/biskoti.webp', farbe: 'flieder',    text: 'Von Biskoti persönlich gebaut' },
  { id: 'geschenke',    titel: 'Gutscheine',          icon: '🎁', bild: 'bilder/koepfe/percy.webp', farbe: 'minze',   text: 'Freude verschenken' },
  { id: 'ueberraschung',titel: 'Überraschung',        icon: '🎀', farbe: 'lavendel',    text: 'Psst … kommt bald!' },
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
    id: 'tic-tac-toe', kat: 'spiele', icon: '⭕', kopf: 'mick-2',
    name: 'Tic-Tac-Toe mit Figuren',
    preis: 1.90,
    text: 'Der Klassiker, aber mit den süßesten Spielfiguren der Welt.',
    vorschau: '../tic-tac-toe/',
  },
  {
    // Sobald das Spiel online ist: bald entfernen, vorschau: '../ordnername/' ergänzen, Preis prüfen
    id: 'mensch-aergere-dich-nicht', kat: 'spiele', icon: '🎲', kopf: 'joti',
    name: 'Mensch ärgere dich nicht',
    preis: 2.90,
    text: 'Würfeln, rausschmeißen, lachen, mit der ganzen Familie als Spielfiguren.',
    bald: true,
  },
  {
    id: '3-gewinnt', kat: 'spiele', icon: '💎', kopf: 'kiki-schmetterling',
    name: '3 gewinnt',
    preis: 2.90,
    text: 'Drei gleiche in eine Reihe, und es glitzert und funkelt.',
    bald: true,
  },
  {
    id: 'wochenplaner-digital', kat: 'wochenplaner', icon: '🗓️', kopf: 'kiki-zwinkern',
    name: 'Wochenplaner digital',
    preis: 4.90,
    text: 'Planen am Handy, Tablet oder PC, bunt, einfach, motivierend.',
    vorschau: '../wochenplaner/',
  },
  {
    id: 'wochenplaner-druck', kat: 'wochenplaner', icon: '📄', kopf: 'joanna',
    name: 'Wochenplaner zum Ausdrucken',
    preis: 2.90,
    text: 'PDF-Vorlage zum Ausdrucken, für Kühlschrank, Schreibtisch & Co.',
    bald: true,
  },
  {
    id: 'finanzplaner', kat: 'finanzplaner', icon: '📊',
    name: 'Finanzplaner',
    preis: 5.90,
    text: 'Einnahmen, Ausgaben und Sparziele, auf Deutsch und Griechisch.',
    vorschau: '../finanzplaner/',
    motive: ['mick-2', 'joti', 'kiki-zopf', 'kiki-schmetterling'],  // 2 Jungs, 2 Mädchen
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
    // GENÄHTE BEUTEL, Name, Preis, Maße und Stoff bitte anpassen.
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
];
