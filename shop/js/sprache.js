/* =====================================================================
   SPRACHEN: Deutsch (de), Englisch (en), Griechisch (el)
   ---------------------------------------------------------------------
   - Die gewählte Sprache merkt sich der Browser (localStorage "kikiSprache").
   - Deutsch steht direkt in den HTML-Seiten und in produkte.js.
   - Hier stehen nur die englischen und griechischen Texte.
   - Texte in HTML-Seiten: Element bekommt data-t="schluessel",
     die Übersetzung steht unten in SEITE.en / SEITE.el.
   - Rechtstexte: eigene Blöcke mit data-sprachblock="en" / "el" direkt in der Seite.
   ===================================================================== */

const SPRACHEN = [
  { id: 'de', name: 'Deutsch' },
  { id: 'en', name: 'English' },
  { id: 'el', name: 'Ελληνικά' },
];
let SPRACHE = localStorage.getItem('kikiSprache');
if (!SPRACHEN.some((s) => s.id === SPRACHE)) SPRACHE = 'de';
document.documentElement.lang = SPRACHE;

function spracheWaehlen(id) {
  localStorage.setItem('kikiSprache', id);
  location.reload();
}

/* ---------- Fahnen (gezeichnet, weil Windows Fahnen-Emojis nicht anzeigt) ---------- */
const FAHNEN = {
  de: '<svg viewBox="0 0 5 3" aria-hidden="true"><rect width="5" height="1" fill="#000"/><rect y="1" width="5" height="1" fill="#DD0000"/><rect y="2" width="5" height="1" fill="#FFCE00"/></svg>',
  en: '<svg viewBox="0 0 60 30" aria-hidden="true"><clipPath id="uk-s"><path d="M0,0 v30 h60 v-30 z"/></clipPath><clipPath id="uk-t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath><g clip-path="url(#uk-s)"><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#uk-t)" stroke="#C8102E" stroke-width="4"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></g></svg>',
  el: '<svg viewBox="0 0 27 18" aria-hidden="true"><rect width="27" height="18" fill="#0D5EAF"/><g fill="#fff"><rect y="2" width="27" height="2"/><rect y="6" width="27" height="2"/><rect y="10" width="27" height="2"/><rect y="14" width="27" height="2"/></g><rect width="10" height="10" fill="#0D5EAF"/><g fill="#fff"><rect x="4" width="2" height="10"/><rect y="4" width="10" height="2"/></g></svg>',
};

/* ---------- Kurze Texte für Menü, Knöpfe, Warenkorb und Kasse ---------- */
const T = {
  de: {
    sprunglink: 'Zum Inhalt springen', vorlesen: 'Seite vorlesen', vorlesenStopp: 'Vorlesen beenden',
    vorlesenTipp: 'Seite vorlesen (oder vorher Text markieren, dann wird nur dieser gelesen)',
    keineStimme: 'Auf diesem Gerät ist leider keine deutsche Vorlesestimme installiert.',
    sprachwahl: 'Sprache wählen',
    testband: '🧪 Testmodus, hier wird noch nichts wirklich verkauft',
    hauptmenue: 'Hauptmenü', shop: 'Shop', ueberUns: 'Über uns', korb: 'Korb', warenkorb: 'Warenkorb',
    fussText: 'Familienbetrieb: Genähtes, digitale Spiele, Planer und kleine Glücksmomente, gemacht mit viel Liebe von Kiki, Joti, Mick, Biskoti, Joanna, Alfi, Percy und Tea.',
    insta: '📸 Folge uns auf Instagram', alleKacheln: 'Alle Kacheln', rechtliches: 'Rechtliches',
    impressum: 'Impressum', datenschutz: 'Datenschutz', agb: 'AGB', widerrufsbelehrung: 'Widerrufsbelehrung',
    widerrufKnopf: '↩️ Vertrag widerrufen', gebacken: 'mit 💜 gebacken',
    steuerKlein: 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.', steuerMwst: 'inkl. gesetzl. MwSt.',
    bald: 'bald', baldErhaeltlich: 'Bald erhältlich', kostenlosOeffnen: 'Kostenlos öffnen', inDenKorb: 'In den Korb 🛒',
    motivAussuchen: 'Motiv aussuchen', motivTitel: 'Such dir ein Motiv aus:', motiv: 'Motiv', ansehen: 'Ansehen 👀',
    etikettBald: 'Bald da', etikettGeschenk: 'Geschenk', gratis: 'Gratis',
    zzglVersand: ' Zzgl. Versand, handgemacht.', keinVersand: ' Digitaler Artikel, kein Versand.',
    zurueckKacheln: '← zurück zu allen Kacheln', leerTitel: 'Hier wird gerade gebacken!',
    leerText: (insta) => `Bald gibt es in dieser Kachel etwas Süßes. Schau auf ${insta} vorbei, dort erfährst du es zuerst.`,
    toast: (name, motiv) => `🍭 „${name}“${motiv ? ` mit ${motiv}` : ''} ist in den Korb gehüpft!`,
    schritte: ['1 · Korb', '2 · Kasse', '3 · Fertig'],
    korbLeer: 'Dein Korb ist noch leer.', korbLeerText: 'Such dir in den Kacheln etwas Süßes aus!', zumShop: 'Zum Shop 🍭',
    deinKorb: 'Dein Warenkorb 🛒', proStueck: 'pro Stück', versandArt: '📦 Versand', downloadArt: '💾 Download',
    weniger: 'Eins weniger', mehr: 'Eins mehr', zusammenfassung: 'Zusammenfassung', zwischensumme: 'Zwischensumme',
    versand: 'Versand', gesamt: 'Gesamt', digital: 'digital', versandGratis: 'gratis 🎉',
    versandfreiAb: (b) => `📦 Ab ${b} versandkostenfrei (nur Deutschland)`, zurKasse: 'Zur Kasse 💖',
    angaben: 'Deine Angaben 💌',
    testHinweis: '🧪 <strong>Testmodus:</strong> Bitte nur erfundene Testdaten eingeben (z. B. „Test Person“, test@example.com). Nichts wird gespeichert oder verschickt.',
    vorname: 'Vorname *', nachname: 'Nachname *', email: 'E-Mail-Adresse *',
    emailDownload: 'dorthin kommt dein Download-Link', emailBestaetigung: 'für die Bestellbestätigung',
    lieferadresse: '📦 Lieferadresse', strasse: 'Straße und Hausnummer *', plz: 'PLZ und Ort *',
    nurDeutschland: 'Wir versenden zurzeit nur innerhalb Deutschlands.', bezahlart: 'Bezahlart', karte: 'Kredit-/Debitkarte',
    testkarte: 'TESTKARTE', testkarteAria: 'Beispiel einer Testkarte',
    testkarteText: 'So sieht später eine Testkarte aus. Im Testmodus wird <strong>nichts</strong> abgebucht, die echte Zahlung übernimmt später ein Zahlungsanbieter (z. B. Stripe oder PayPal).',
    bestellung: 'Deine Bestellung',
    agbHaken: 'Ich habe die <a href="agb.html" target="_blank">AGB</a> und die <a href="datenschutz.html" target="_blank">Datenschutzerklärung</a> gelesen und bin einverstanden. *',
    digitalHaken: 'Für die digitalen Artikel: Ich stimme ausdrücklich zu, dass ihr vor Ablauf der Widerrufsfrist mit der Ausführung des Vertrags beginnt (Bereitstellung des Downloads). Mir ist bekannt, dass ich dadurch mein <a href="widerruf.html" target="_blank">Widerrufsrecht</a> für diese Artikel verliere. *',
    genaehtHinweis: '📦 Für genähte Artikel gilt das 14-tägige Widerrufsrecht ab Erhalt der Ware.',
    bestellenTest: 'Testweise zahlungspflichtig bestellen', bestellen: 'Zahlungspflichtig bestellen',
    pflichtfeld: '* Pflichtfeld', zurueckKorb: '← zurück zum Korb',
    danke: 'Juhuu, danke für deine Testbestellung!', bestellnummer: 'Bestellnummer',
    dankeMail: 'Im echten Shop käme jetzt eine E-Mail mit deinem Download-Link.',
    dankeTest: '<strong>Testmodus:</strong> Es wurde nichts bezahlt und nichts verschickt.', weiterStoebern: 'Weiter stöbern 🍭',
    widerrufErhalten: '✅ <strong>Widerruf erhalten.</strong>',
    widerrufTest: 'Testmodus: Es wurde nichts verschickt. Später bekommst du hier sofort eine Eingangsbestätigung per E-Mail.',
    widerrufEcht: 'Du erhältst gleich eine Eingangsbestätigung per E-Mail.',
  },

  en: {
    sprunglink: 'Skip to content', vorlesen: 'Read page aloud', vorlesenStopp: 'Stop reading',
    vorlesenTipp: 'Read page aloud (or select some text first to hear only that)',
    keineStimme: 'Sorry, no English voice is installed on this device.',
    sprachwahl: 'Choose language',
    testband: '🧪 Test mode, nothing is really being sold here yet',
    hauptmenue: 'Main menu', shop: 'Shop', ueberUns: 'About us', korb: 'Basket', warenkorb: 'Shopping basket',
    fussText: 'Family business: sewn goods, digital games, planners and little moments of happiness, made with lots of love by Kiki, Joti, Mick, Biskoti, Joanna, Alfi, Percy and Tea.',
    insta: '📸 Follow us on Instagram', alleKacheln: 'All tiles', rechtliches: 'Legal',
    impressum: 'Legal notice', datenschutz: 'Privacy policy', agb: 'Terms and conditions', widerrufsbelehrung: 'Right of withdrawal',
    widerrufKnopf: '↩️ Withdraw from contract', gebacken: 'baked with 💜',
    steuerKlein: 'No VAT is charged (small business rule, § 19 UStG, Germany).', steuerMwst: 'incl. VAT',
    bald: 'soon', baldErhaeltlich: 'Coming soon', kostenlosOeffnen: 'Open for free', inDenKorb: 'Add to basket 🛒',
    motivAussuchen: 'Choose a design', motivTitel: 'Pick your design:', motiv: 'Design', ansehen: 'Take a look 👀',
    etikettBald: 'Coming soon', etikettGeschenk: 'Gift', gratis: 'Free',
    zzglVersand: ' Plus shipping, handmade.', keinVersand: ' Digital item, no shipping.',
    zurueckKacheln: '← back to all tiles', leerTitel: 'Something is baking here!',
    leerText: (insta) => `Soon there will be something sweet in this tile. Drop by on ${insta}, that's where you'll hear about it first.`,
    toast: (name, motiv) => `🍭 "${name}"${motiv ? ` with ${motiv}` : ''} hopped into your basket!`,
    schritte: ['1 · Basket', '2 · Checkout', '3 · Done'],
    korbLeer: 'Your basket is still empty.', korbLeerText: 'Pick something sweet from the tiles!', zumShop: 'Go to the shop 🍭',
    deinKorb: 'Your shopping basket 🛒', proStueck: 'each', versandArt: '📦 Shipping', downloadArt: '💾 Download',
    weniger: 'One less', mehr: 'One more', zusammenfassung: 'Summary', zwischensumme: 'Subtotal',
    versand: 'Shipping', gesamt: 'Total', digital: 'digital', versandGratis: 'free 🎉',
    versandfreiAb: (b) => `📦 Free shipping from ${b} (Germany only)`, zurKasse: 'Go to checkout 💖',
    angaben: 'Your details 💌',
    testHinweis: '🧪 <strong>Test mode:</strong> Please only enter made up test data (e.g. "Test Person", test@example.com). Nothing is saved or sent.',
    vorname: 'First name *', nachname: 'Last name *', email: 'Email address *',
    emailDownload: 'your download link will be sent there', emailBestaetigung: 'for your order confirmation',
    lieferadresse: '📦 Delivery address', strasse: 'Street and house number *', plz: 'Postcode and town *',
    nurDeutschland: 'At the moment we only ship within Germany.', bezahlart: 'Payment method', karte: 'Credit or debit card',
    testkarte: 'TEST CARD', testkarteAria: 'Example of a test card',
    testkarteText: 'This is what a test card will look like later. In test mode <strong>nothing</strong> is charged, the real payment will later be handled by a payment provider (e.g. Stripe or PayPal).',
    bestellung: 'Your order',
    agbHaken: 'I have read the <a href="agb.html" target="_blank">terms and conditions</a> and the <a href="datenschutz.html" target="_blank">privacy policy</a> and I agree. *',
    digitalHaken: 'For the digital items: I expressly agree that you start performing the contract before the withdrawal period ends (providing the download). I understand that I thereby lose my <a href="widerruf.html" target="_blank">right of withdrawal</a> for these items. *',
    genaehtHinweis: '📦 For sewn items, the 14 day right of withdrawal applies from receipt of the goods.',
    bestellenTest: 'Test order with obligation to pay', bestellen: 'Order with obligation to pay',
    pflichtfeld: '* Required field', zurueckKorb: '← back to the basket',
    danke: 'Yay, thank you for your test order!', bestellnummer: 'Order number',
    dankeMail: 'In the real shop you would now receive an email with your download link.',
    dankeTest: '<strong>Test mode:</strong> Nothing was paid and nothing was sent.', weiterStoebern: 'Keep browsing 🍭',
    widerrufErhalten: '✅ <strong>Withdrawal received.</strong>',
    widerrufTest: 'Test mode: Nothing was sent. Later you will receive a confirmation of receipt by email right away.',
    widerrufEcht: 'You will receive a confirmation of receipt by email shortly.',
  },

  el: {
    sprunglink: 'Μετάβαση στο περιεχόμενο', vorlesen: 'Ανάγνωση σελίδας', vorlesenStopp: 'Διακοπή ανάγνωσης',
    vorlesenTipp: 'Ανάγνωση σελίδας (ή επίλεξε πρώτα κείμενο για να ακούσεις μόνο αυτό)',
    keineStimme: 'Δυστυχώς σε αυτή τη συσκευή δεν υπάρχει εγκατεστημένη ελληνική φωνή.',
    sprachwahl: 'Επιλογή γλώσσας',
    testband: '🧪 Λειτουργία δοκιμής, εδώ δεν πωλείται ακόμα τίποτα πραγματικά',
    hauptmenue: 'Κύριο μενού', shop: 'Κατάστημα', ueberUns: 'Ποιοι είμαστε', korb: 'Καλάθι', warenkorb: 'Καλάθι αγορών',
    fussText: 'Οικογενειακή επιχείρηση: ραμμένα, ψηφιακά παιχνίδια, πλάνα και μικρές στιγμές ευτυχίας, φτιαγμένα με πολλή αγάπη από την Kiki, τον Joti, τον Mick, τον Biskoti, την Joanna, τον Alfi, τον Percy και την Tea.',
    insta: '📸 Ακολούθησέ μας στο Instagram', alleKacheln: 'Όλες οι κατηγορίες', rechtliches: 'Νομικά',
    impressum: 'Στοιχεία ταυτότητας', datenschutz: 'Προστασία δεδομένων', agb: 'Όροι πώλησης', widerrufsbelehrung: 'Δικαίωμα υπαναχώρησης',
    widerrufKnopf: '↩️ Υπαναχώρηση από τη σύμβαση', gebacken: 'ψημένο με 💜',
    steuerKlein: 'Δεν χρεώνεται ΦΠΑ (μικρή επιχείρηση, § 19 UStG, Γερμανία).', steuerMwst: 'συμπ. ΦΠΑ',
    bald: 'σύντομα', baldErhaeltlich: 'Έρχεται σύντομα', kostenlosOeffnen: 'Άνοιξέ το δωρεάν', inDenKorb: 'Στο καλάθι 🛒',
    motivAussuchen: 'Διάλεξε σχέδιο', motivTitel: 'Διάλεξε το σχέδιό σου:', motiv: 'Σχέδιο', ansehen: 'Δες το 👀',
    etikettBald: 'Σύντομα', etikettGeschenk: 'Δώρο', gratis: 'Δωρεάν',
    zzglVersand: ' Συν μεταφορικά, χειροποίητο.', keinVersand: ' Ψηφιακό προϊόν, χωρίς αποστολή.',
    zurueckKacheln: '← πίσω σε όλες τις κατηγορίες', leerTitel: 'Εδώ κάτι ψήνεται!',
    leerText: (insta) => `Σύντομα θα βρεις εδώ κάτι γλυκό. Πέρνα από το ${insta}, εκεί θα το μάθεις πρώτα.`,
    toast: (name, motiv) => `🍭 «${name}»${motiv ? ` με ${motiv}` : ''} μπήκε στο καλάθι σου!`,
    schritte: ['1 · Καλάθι', '2 · Ταμείο', '3 · Τέλος'],
    korbLeer: 'Το καλάθι σου είναι ακόμα άδειο.', korbLeerText: 'Διάλεξε κάτι γλυκό από τις κατηγορίες!', zumShop: 'Στο κατάστημα 🍭',
    deinKorb: 'Το καλάθι σου 🛒', proStueck: 'το τεμάχιο', versandArt: '📦 Αποστολή', downloadArt: '💾 Λήψη',
    weniger: 'Ένα λιγότερο', mehr: 'Ένα ακόμα', zusammenfassung: 'Σύνοψη', zwischensumme: 'Υποσύνολο',
    versand: 'Μεταφορικά', gesamt: 'Σύνολο', digital: 'ψηφιακό', versandGratis: 'δωρεάν 🎉',
    versandfreiAb: (b) => `📦 Δωρεάν μεταφορικά από ${b} (μόνο εντός Γερμανίας)`, zurKasse: 'Στο ταμείο 💖',
    angaben: 'Τα στοιχεία σου 💌',
    testHinweis: '🧪 <strong>Λειτουργία δοκιμής:</strong> Γράψε μόνο φανταστικά στοιχεία (π.χ. «Test Person», test@example.com). Τίποτα δεν αποθηκεύεται ούτε αποστέλλεται.',
    vorname: 'Όνομα *', nachname: 'Επώνυμο *', email: 'Διεύθυνση email *',
    emailDownload: 'εκεί θα λάβεις τον σύνδεσμο λήψης', emailBestaetigung: 'για την επιβεβαίωση της παραγγελίας',
    lieferadresse: '📦 Διεύθυνση αποστολής', strasse: 'Οδός και αριθμός *', plz: 'Τ.Κ. και πόλη *',
    nurDeutschland: 'Προς το παρόν στέλνουμε μόνο εντός Γερμανίας.', bezahlart: 'Τρόπος πληρωμής', karte: 'Πιστωτική ή χρεωστική κάρτα',
    testkarte: 'ΔΟΚΙΜΗ', testkarteAria: 'Παράδειγμα δοκιμαστικής κάρτας',
    testkarteText: 'Έτσι θα μοιάζει αργότερα μια δοκιμαστική κάρτα. Στη λειτουργία δοκιμής δεν χρεώνεται <strong>τίποτα</strong>, την πραγματική πληρωμή θα την αναλάβει αργότερα ένας πάροχος πληρωμών (π.χ. Stripe ή PayPal).',
    bestellung: 'Η παραγγελία σου',
    agbHaken: 'Διάβασα τους <a href="agb.html" target="_blank">όρους πώλησης</a> και την <a href="datenschutz.html" target="_blank">πολιτική απορρήτου</a> και συμφωνώ. *',
    digitalHaken: 'Για τα ψηφιακά προϊόντα: Συμφωνώ ρητά να ξεκινήσετε την εκτέλεση της σύμβασης πριν λήξει η προθεσμία υπαναχώρησης (διάθεση της λήψης). Γνωρίζω ότι έτσι χάνω το <a href="widerruf.html" target="_blank">δικαίωμα υπαναχώρησης</a> για αυτά τα προϊόντα. *',
    genaehtHinweis: '📦 Για τα ραμμένα προϊόντα ισχύει δικαίωμα υπαναχώρησης 14 ημερών από την παραλαβή.',
    bestellenTest: 'Δοκιμαστική παραγγελία με υποχρέωση πληρωμής', bestellen: 'Παραγγελία με υποχρέωση πληρωμής',
    pflichtfeld: '* Υποχρεωτικό πεδίο', zurueckKorb: '← πίσω στο καλάθι',
    danke: 'Γιούπι, ευχαριστούμε για τη δοκιμαστική σου παραγγελία!', bestellnummer: 'Αριθμός παραγγελίας',
    dankeMail: 'Στο πραγματικό κατάστημα θα λάμβανες τώρα ένα email με τον σύνδεσμο λήψης.',
    dankeTest: '<strong>Λειτουργία δοκιμής:</strong> Δεν πληρώθηκε και δεν στάλθηκε τίποτα.', weiterStoebern: 'Συνέχισε να ψάχνεις 🍭',
    widerrufErhalten: '✅ <strong>Η υπαναχώρηση ελήφθη.</strong>',
    widerrufTest: 'Λειτουργία δοκιμής: Δεν στάλθηκε τίποτα. Αργότερα θα λαμβάνεις αμέσως επιβεβαίωση παραλαβής με email.',
    widerrufEcht: 'Σε λίγο θα λάβεις επιβεβαίωση παραλαβής με email.',
  },
};

// Text holen: t('schluessel') oder bei Funktionen t('toast', name, motiv)
function t(schluessel, ...werte) {
  const v = T[SPRACHE][schluessel] ?? T.de[schluessel] ?? schluessel;
  return typeof v === 'function' ? v(...werte) : v;
}

/* ---------- Kacheln, Produkte und Motive (Deutsch steht in produkte.js) ---------- */
const DATEN = {
  en: {
    kat: {
      spiele: ['Digital Games', 'Fun for big & small'],
      wochenplaner: ['Planners & Calendars', 'Your week, sweetly sorted'],
      finanzplaner: ['Budget Planner', 'Keep track of your money'],
      genaehtes: ['Sewn Bags', 'Handmade by our family'],
      printables: ['Printables', 'Sewing patterns for our bags'],
      werkstatt: ['Kiki\'s Fun Workshop', 'Joke of the day & excuse generator'],
      helfer: ['Little Helper Apps', 'Built by Biskoti himself'],
      geschenke: ['Gift Vouchers', 'Give joy as a gift'],
      ueberraschung: ['Surprise', 'Psst … coming soon!'],
    },
    produkt: {
      'avatar-solitaer': ['Avatar Solitaire', 'The classic card game with Kiki, Joti, Mick and Biskoti, with music!'],
      'tic-tac-toe': ['Tic Tac Toe with figures', 'The classic, but with the sweetest game pieces in the world.'],
      'mensch-aergere-dich-nicht': ['Ludo', 'Roll the dice, knock others out, laugh, with the whole family as game pieces.'],
      '3-gewinnt': ['Match 3', 'Three of a kind in a row, and everything sparkles and shines.'],
      'wochenplaner-digital': ['Digital Weekly Planner', 'Plan on your phone, tablet or computer: colourful, easy, motivating.'],
      'bastelbogen': ['Craft Sheet', 'Paper figures of Kiki, Joti, Mick and Biskoti and a laurel crown to cut out. As a PDF to print.'],
      'biskoti-sucht': ['Where is Biskoti?', 'Where is Biskoti hiding? A hidden picture puzzle for the whole family. As a PDF to print.'],
      'briefpapier': ['Letter Paper', 'With delicate blossoms and our characters in the corners, for sweet greetings. As a PDF to print.'],
      'spielbretter': ['Printable Game Boards', 'Dice Trouble and Tic Tac Toe on paper, with Kiki, Joti, Mick and Biskoti as game pieces. As a PDF to print.'],
      'urkunden': ['Certificates', 'Little certificates for big moments, like “Hero of the Day” or “Super Tidy”. As a PDF to print.'],
      'merksatzkarten': ["Motto Cards", "60 little words of encouragement from kiki.bros.bot to cut out, one for every day. As a PDF to print."],
      'schnittmuster': ["Bag Sewing Pattern", "Sew your own bag, just like ours. With instructions, as a PDF to print."],
      'geschenkanhaenger': ["Gift Tags & Labels", "Sweet tags and labels with our characters, like “Handmade with love”. As a PDF to print."],
      'glasetiketten': ["Jar Labels", "Pretty labels for your jars, for example for Mick's Candy Mix, cookies or tea. As a PDF to print."],
      'tuerschilder': ["Door Signs", "Door signs for the kids' room with Kiki, Mick or Percy. As a PDF to print."],
      'lesezeichen': ["Bookmarks", "Bookmarks with our characters, so you never lose your page again. As a PDF to print."],
      'belohnungstafel': ["Reward Chart", "A sticker or a tick for every task done. As a PDF to print."],
      'einkaufszettel': ["Shopping List", "Shopping lists with Biskoti or one of our avatars in the corner. As a PDF to print."],
      'jahreskalender': ["Year Calendar", "Twelve sweet monthly pages with lots of room for your birthdays, holidays and favourite dates. As a PDF to print."],
      'aemterplan': ["Our Family Plan", "Who sets the table, who feeds Percy and Alfi? Fill in names and tasks, stick it on the fridge, done. As a PDF to print."],
      'raetselheft': ["Puzzle Book", "Mazes, spot the difference and dot to dot pictures with our characters. As a PDF to print."],
      'wochenplaner-druck': ['Printable Weekly Planner', 'PDF template to print, for the fridge, your desk and more.'],
      finanzplaner: ['Budget Planner', 'Income, expenses and savings goals, in German and Greek.'],
      'wetter-app': ['kiki.bros.bot Weather', 'A little gift from Biskoti: the weather app, free!'],
      'gutschein-10': ['Gift voucher €10', 'To give away, redeemable for everything in the shop. Pick your favourite design!'],
      'gutschein-25': ['Gift voucher €25', 'For very special people, with your favourite design from our family.'],
      'gutschein-50': ['Gift voucher €50', 'The big joy to give away, with your favourite design.'],
      'beutel-1': ['Sewn Bag', 'Handmade with lots of love, every bag one of a kind. [add fabric, size, colour]'],
    },
    motiv: {
      'kiki-zopf': 'Kiki with braid', 'kiki-zwinkern': 'Kiki winking', 'kiki-schmetterling': 'Kiki with butterfly',
      'kiki-dutt': 'Kiki with bun', 'kiki-zwei-dutts': 'Kiki with two buns', 'mick-2': 'Mick laughing',
      'joanna-zopf': 'Joanna with braid', 'biskoti-kopfhoerer': 'Biskoti with headphones',
    },
  },
  el: {
    kat: {
      spiele: ['Ψηφιακά παιχνίδια', 'Διασκέδαση για μικρούς και μεγάλους'],
      wochenplaner: ['Πλάνα & ημερολόγια', 'Η εβδομάδα σου, γλυκά οργανωμένη'],
      finanzplaner: ['Οικονομικός προγραμματιστής', 'Έχε πάντα την εικόνα'],
      genaehtes: ['Ραμμένες τσάντες', 'Ραμμένες στο χέρι από την οικογένειά μας'],
      printables: ['Για εκτύπωση', 'Πατρόν για τις τσάντες μας'],
      werkstatt: ['Το εργαστήρι διασκέδασης της Kiki', 'Ανέκδοτο της ημέρας & γεννήτρια δικαιολογιών'],
      helfer: ['Μικρές βοηθητικές εφαρμογές', 'Φτιαγμένες από τον ίδιο τον Biskoti'],
      geschenke: ['Δωροκάρτες', 'Χάρισε χαρά'],
      ueberraschung: ['Έκπληξη', 'Σςς … έρχεται σύντομα!'],
    },
    produkt: {
      'avatar-solitaer': ['Πασιέντζα με άβαταρ', 'Το κλασικό παιχνίδι με τράπουλα με την Kiki, τον Joti, τον Mick και τον Biskoti, με μουσική!'],
      'tic-tac-toe': ['Τρίλιζα με φιγούρες', 'Το κλασικό παιχνίδι, αλλά με τις πιο γλυκές φιγούρες του κόσμου.'],
      'mensch-aergere-dich-nicht': ['Γκρινιάρης', 'Ρίξε το ζάρι, βγάλε τους άλλους εκτός, γέλασε, με όλη την οικογένεια για πιόνια.'],
      '3-gewinnt': ['Τρία στη σειρά', 'Τρία ίδια στη σειρά, και όλα λάμπουν και αστράφτουν.'],
      'wochenplaner-digital': ['Ψηφιακό εβδομαδιαίο πλάνο', 'Οργάνωσε την εβδομάδα σου σε κινητό, tablet ή υπολογιστή, πολύχρωμα, εύκολα, με κέφι.'],
      'bastelbogen': ['Φύλλο χειροτεχνίας', 'Χάρτινες φιγούρες της Kiki, του Joti, του Mick και του Biskoti και ένα δάφνινο στεφάνι για να τα κόψεις. Σε PDF για εκτύπωση.'],
      'biskoti-sucht': ['Πού είναι ο Biskoti;', 'Πού κρύφτηκε ο Biskoti; Μια εικόνα αναζήτησης για όλη την οικογένεια. Σε PDF για εκτύπωση.'],
      'briefpapier': ['Χαρτί αλληλογραφίας', 'Με τρυφερά λουλούδια και τις φιγούρες μας στις γωνίες, για γλυκούς χαιρετισμούς. Σε PDF για εκτύπωση.'],
      'spielbretter': ['Ταμπλό παιχνιδιών για εκτύπωση', 'Würfel Ärger και Τρίλιζα σε χαρτί, με την Kiki, τον Joti, τον Mick και τον Biskoti για πιόνια. Σε PDF για εκτύπωση.'],
      'urkunden': ['Διπλώματα', 'Μικρά διπλώματα για μεγάλες στιγμές, όπως «Ήρωας της ημέρας» ή «Σούπερ τακτοποιημένος». Σε PDF για εκτύπωση.'],
      'merksatzkarten': ["Κάρτες με ρητά", "60 μικρά ενθαρρυντικά λόγια από το kiki.bros.bot για να τα κόψεις, για κάθε μέρα. Σε PDF για εκτύπωση."],
      'schnittmuster': ["Πατρόν για τσάντα", "Ράψε τη δική σου τσάντα, ακριβώς σαν τις δικές μας. Με οδηγίες, σε PDF για εκτύπωση."],
      'geschenkanhaenger': ["Καρτελάκια δώρων & ετικέτες", "Γλυκά καρτελάκια και ετικέτες με τις φιγούρες μας, όπως «Φτιαγμένο με αγάπη». Σε PDF για εκτύπωση."],
      'glasetiketten': ["Ετικέτες για βάζα", "Όμορφες ετικέτες για τα βάζα σας, για παράδειγμα για το Candy Mix του Mick, μπισκότα ή τσάι. Σε PDF για εκτύπωση."],
      'tuerschilder': ["Πινακίδες πόρτας", "Πινακίδες για την πόρτα του παιδικού δωματίου με την Kiki, τον Mick ή τον Percy. Σε PDF για εκτύπωση."],
      'lesezeichen': ["Σελιδοδείκτες", "Σελιδοδείκτες με τις φιγούρες μας, για να μη χάνεις ποτέ ξανά τη σελίδα σου. Σε PDF για εκτύπωση."],
      'belohnungstafel': ["Πίνακας επιβράβευσης", "Για κάθε δουλειά που τελειώνει, ένα αυτοκόλλητο ή ένα τικ. Σε PDF για εκτύπωση."],
      'einkaufszettel': ["Λίστα για ψώνια", "Λίστες για ψώνια με τον Biskoti ή έναν από τους avatar μας στη γωνία. Σε PDF για εκτύπωση."],
      'jahreskalender': ["Ετήσιο ημερολόγιο", "Δώδεκα γλυκές μηνιαίες σελίδες με πολύ χώρο για τα γενέθλιά σας, τις γιορτές και τις αγαπημένες σας ημερομηνίες. Σε PDF για εκτύπωση."],
      'aemterplan': ["Το οικογενειακό μας πρόγραμμα", "Ποιος στρώνει το τραπέζι, ποιος ταΐζει τον Percy και τον Alfi; Γράψτε ονόματα και δουλειές, κολλήστε το στο ψυγείο, έτοιμο! Σε PDF για εκτύπωση."],
      'raetselheft': ["Βιβλίο με γρίφους", "Λαβύρινθοι, βρες τις διαφορές και ένωσε τις τελείες με τις φιγούρες μας. Σε PDF για εκτύπωση."],
      'wochenplaner-druck': ['Εβδομαδιαίο πλάνο για εκτύπωση', 'Πρότυπο PDF για εκτύπωση, για το ψυγείο, το γραφείο και αλλού.'],
      finanzplaner: ['Οικονομικός προγραμματιστής', 'Έσοδα, έξοδα και στόχοι αποταμίευσης, στα γερμανικά και στα ελληνικά.'],
      'wetter-app': ['kiki.bros.bot Καιρός', 'Ένα μικρό δώρο από τον Biskoti: η εφαρμογή καιρού, δωρεάν!'],
      'gutschein-10': ['Δωροκάρτα 10 €', 'Για δώρο, εξαργυρώνεται για όλα στο κατάστημα. Διάλεξε το αγαπημένο σου σχέδιο!'],
      'gutschein-25': ['Δωροκάρτα 25 €', 'Για πολύ ξεχωριστούς ανθρώπους, με το αγαπημένο σου σχέδιο από την οικογένειά μας.'],
      'gutschein-50': ['Δωροκάρτα 50 €', 'Η μεγάλη χαρά για δώρο, με το αγαπημένο σου σχέδιο.'],
      'beutel-1': ['Ραμμένη τσάντα', 'Ραμμένη στο χέρι με πολλή αγάπη, κάθε τσάντα μοναδική. [ύφασμα, διαστάσεις, χρώμα]'],
    },
    motiv: {
      'kiki-zopf': 'Kiki με κοτσίδα', 'kiki-zwinkern': 'Kiki κλείνει το μάτι', 'kiki-schmetterling': 'Kiki με πεταλούδα',
      'kiki-dutt': 'Kiki με κότσο', 'kiki-zwei-dutts': 'Kiki με δύο κότσους', 'mick-2': 'Mick γελάει',
      'joanna-zopf': 'Joanna με κοτσίδα', 'biskoti-kopfhoerer': 'Biskoti με ακουστικά',
    },
  },
};
const katTitel = (k) => DATEN[SPRACHE]?.kat[k.id]?.[0] ?? k.titel;
const katText = (k) => DATEN[SPRACHE]?.kat[k.id]?.[1] ?? k.text;
const produktName = (p) => DATEN[SPRACHE]?.produkt[p.id]?.[0] ?? p.name;
const produktText = (p) => DATEN[SPRACHE]?.produkt[p.id]?.[1] ?? p.text;
const motivName = (m) => DATEN[SPRACHE]?.motiv[m.id] ?? m.name;

/* ---------- Texte der HTML-Seiten (data-t="..." / data-t-alt / data-t-ph) ---------- */
const SEITE = {
  en: {
    // Seitentitel
    'titel-start': 'kiki.bros.bot, the sweetest little shop',
    'titel-warenkorb': 'Shopping basket, kiki.bros.bot', 'titel-impressum': 'Legal notice, kiki.bros.bot',
    'titel-datenschutz': 'Privacy policy, kiki.bros.bot', 'titel-agb': 'Terms and conditions, kiki.bros.bot',
    'titel-widerruf': 'Right of withdrawal, kiki.bros.bot',
    // Startseite
    'h1': 'Hi, I\'m <span class="bunt">Kiki</span>! 🍭',
    'hero': 'Welcome to our little family business! We love sewing, selling and creating digital treasures like games and calendars, together with Kiki, Joti, Mick, Biskoti, Joanna, Percy and Tea.',
    'zum-shop': 'Go to the shop 🛍️', 'kennenlernen': 'Get to know us 💜',
    'sticker1': '🧵 handmade & digital', 'sticker2': '💙 made with love',
    'shop-h2': 'What would you like? 🍬', 'shop-p': 'Tap a tile, we are filling them bit by bit with sweet things.',
    'panorama': 'Kiki, Mick, Joanna and Alfi, with lots of sunshine in their hearts ☀️💙',
    'alltag-h2': 'From our family life 💜', 'alltag-p': 'Little moments we would love to share with you.',
    'joanna-alfi': 'Joanna and Alfi 🤍',
    'familie-h2': 'This is us! 💜',
    'familie-p': 'kiki.bros.bot is a real family business, and there is always something going on: we sew, plan and tinker together. Kiki has the ideas, Joti and Mick test every game (thoroughly!), Biskoti does the programming, and Alfi and Percy make sure there are cuddle breaks.',
    'f-kiki': 'Ideas & lollipops', 'f-joti': 'the big one · game tester', 'f-mick': 'puzzle pro',
    'f-joanna': 'heart of the family', 'f-biskoti': 'programs everything', 'f-alfi': 'chief cuddler',
    'f-percy': 'Tea\'s soul dog, 11 years old', 'f-tea': 'founded kiki.bros.bot',
    'ki-h2': 'Kiki explains AI 💡',
    'ki-p': 'Biskoti, our little bot, is curious about everything, and Kiki explains the world of artificial intelligence to him. Simple, and without any jargon.',
    'sprech1': '🤖 <strong>Biskoti:</strong> "Kiki, how do I use AI?"',
    'sprech2': '🌸 <strong>Kiki:</strong> "Easy! You ask a question, say what you need, and the AI helps you."',
    'ki-mehr': 'There are more comics on Instagram, and maybe soon here in the shop too. ✨',
    'percy-h2': 'And this is Percy 🐾',
    'percy-p': 'Percy is my black and white soul dog, eleven years old, with one ear that always stands up and one real floppy ear. 🐾 He makes sure nobody sits at the screen for too long, and that there are always enough treats in the house.',
    'herz-vor': 'A little message from the heart 💙', 'herz-h2': 'You are precious, just the way you are.',
    'herz-p': 'That is what we would like to give you, whether you find something here or just drop by. We are so glad you are here!',
    'tea-h2': 'Behind kiki.bros.bot 🌳',
    'tea-p1': 'Hi! I\'m <strong>Tea</strong> and I created kiki.bros.bot. Kiki, Joti, Mick, Biskoti, Joanna, Percy and I are our family\'s avatars. Everything you find here I developed myself, with lots of love for detail and a good portion of AI magic. ✨',
    'tea-p2': 'With us, everything is a family affair: we sew with all our hearts, design games and calendars and sell everything here in the shop. <em class="platzhalter">[A few personal sentences from you here]</em>',
    'insta-h2': 'Come and visit us on Instagram! 📸',
    'insta-p': 'That is where we show new things first, and lots of everyday life with Kiki & co.',
    // Bildbeschreibungen
    'alt-kiki': 'Kiki with blue and blonde curly hair, a lilac hoodie and a rainbow lollipop',
    'alt-schaukel': 'Kiki, Mick, Joanna and Alfi cuddle in a boat swing under blossoms, with the blue sea and a white church in Greece behind them',
    'alt-joanna-alfi': 'Joanna in a white lace dress with Alfi on a swing full of white roses',
    'alt-familie': 'The kiki.bros.bot family on the sofa: Kiki, her brothers Joti and Mick, Joanna, Biskoti the bot with a beanie, and Alfi, the white Maltese',
    'alt-comic': 'Comic: Biskoti the bot asks Kiki how to use AI, and Kiki explains it to him',
    'alt-percy': 'Percy, a black and white dog with one standing ear and one floppy ear, looks lovingly at Tea',
    'alt-wertvoll': 'A boy with curls and glasses smiles and points forward, the speech bubble says: You are precious just the way you are',
    'alt-macherin': 'The creator of kiki.bros.bot with dark curls, glasses and a green jumper',
    'alt-kiki-bros': 'Kiki in a pink hoodie between Joti and Mick in blue hoodies',
    // Widerrufsformular
    'w-h2': '↩️ Withdraw from the contract here', 'w-p': 'With this form you can easily withdraw from your contract online.',
    'w-test': '🧪 Test mode: Please only enter made up test data, nothing will be sent.',
    'w-name': 'Name *', 'w-mail': 'Email address *', 'w-nr': 'Order number *', 'w-nr-ph': 'e.g. KBB-123456',
    'w-text': 'Which contract / which items? (optional)', 'w-knopf': 'Confirm withdrawal',
  },
  el: {
    'titel-start': 'kiki.bros.bot, το πιο γλυκό μαγαζάκι',
    'titel-warenkorb': 'Καλάθι αγορών, kiki.bros.bot', 'titel-impressum': 'Στοιχεία ταυτότητας, kiki.bros.bot',
    'titel-datenschutz': 'Προστασία δεδομένων, kiki.bros.bot', 'titel-agb': 'Όροι πώλησης, kiki.bros.bot',
    'titel-widerruf': 'Δικαίωμα υπαναχώρησης, kiki.bros.bot',
    'h1': 'Γεια, είμαι η <span class="bunt">Kiki</span>! 🍭',
    'hero': 'Καλώς ήρθες στη μικρή οικογενειακή μας επιχείρηση! Μας αρέσει να ράβουμε, να πουλάμε και να δημιουργούμε ψηφιακούς θησαυρούς, όπως παιχνίδια και ημερολόγια, μαζί με την Kiki, τον Joti, τον Mick, τον Biskoti, την Joanna, τον Percy και την Tea.',
    'zum-shop': 'Στο κατάστημα 🛍️', 'kennenlernen': 'Γνώρισέ μας 💜',
    'sticker1': '🧵 χειροποίητο & ψηφιακό', 'sticker2': '💙 φτιαγμένο με αγάπη',
    'shop-h2': 'Τι θα σου έκανε κέφι; 🍬', 'shop-p': 'Πάτησε σε μια κατηγορία, τις γεμίζουμε σιγά σιγά με γλυκά πράγματα.',
    'panorama': 'Η Kiki, ο Mick, η Joanna και ο Alfi, με πολύ ήλιο στην καρδιά ☀️💙',
    'alltag-h2': 'Από την καθημερινότητά μας 💜', 'alltag-p': 'Μικρές στιγμές που θέλουμε να μοιραστούμε μαζί σου.',
    'joanna-alfi': 'Η Joanna και ο Alfi 🤍',
    'familie-h2': 'Αυτοί είμαστε εμείς! 💜',
    'familie-p': 'Το kiki.bros.bot είναι μια αληθινή οικογενειακή επιχείρηση, και σε εμάς πάντα κάτι γίνεται: ράβουμε, σχεδιάζουμε και μαστορεύουμε μαζί. Η Kiki έχει τις ιδέες, ο Joti και ο Mick δοκιμάζουν κάθε παιχνίδι (πολύ προσεκτικά!), ο Biskoti προγραμματίζει, και ο Alfi και ο Percy φροντίζουν για διαλείμματα με αγκαλιές.',
    'f-kiki': 'Ιδέες & γλειφιτζούρια', 'f-joti': 'ο μεγάλος · δοκιμαστής παιχνιδιών', 'f-mick': 'μάστορας στους γρίφους',
    'f-joanna': 'η καρδιά της οικογένειας', 'f-biskoti': 'προγραμματίζει τα πάντα', 'f-alfi': 'αρχηγός στις αγκαλιές',
    'f-percy': 'ο σκύλος της ψυχής της Tea, 11 ετών', 'f-tea': 'ίδρυσε το kiki.bros.bot',
    'ki-h2': 'Η Kiki εξηγεί την ΤΝ 💡',
    'ki-p': 'Ο Biskoti, το μικρό μας ρομπότ, είναι περίεργος για όλα, και η Kiki του εξηγεί τον κόσμο της τεχνητής νοημοσύνης. Πολύ απλά, χωρίς δύσκολες λέξεις.',
    'sprech1': '🤖 <strong>Biskoti:</strong> «Kiki, πώς χρησιμοποιώ την ΤΝ;»',
    'sprech2': '🌸 <strong>Kiki:</strong> «Πολύ απλά! Κάνεις μια ερώτηση, λες τι χρειάζεσαι, και η ΤΝ σε βοηθάει.»',
    'ki-mehr': 'Περισσότερα κόμικ θα βρεις στο Instagram, και σύντομα ίσως και εδώ στο κατάστημα. ✨',
    'percy-h2': 'Κι αυτός είναι ο Percy 🐾',
    'percy-p': 'Ο Percy είναι ο ενδεκάχρονος, ασπρόμαυρος σκύλος της ψυχής μου, με ένα αυτί που στέκεται πάντα όρθιο και ένα αληθινό πεσμένο αυτί. 🐾 Προσέχει να μην κάθεται κανείς πολλή ώρα μπροστά στην οθόνη και να υπάρχουν πάντα αρκετές λιχουδιές στο σπίτι.',
    'herz-vor': 'Ένα μικρό μήνυμα από καρδιάς 💙', 'herz-h2': 'Αξίζεις, ακριβώς έτσι όπως είσαι.',
    'herz-p': 'Αυτό θέλουμε να σου δώσουμε, είτε βρεις κάτι εδώ είτε απλώς περνάς για μια ματιά. Χαιρόμαστε πολύ που είσαι εδώ!',
    'tea-h2': 'Πίσω από το kiki.bros.bot 🌳',
    'tea-p1': 'Γεια! Είμαι η <strong>Tea</strong> και δημιούργησα το kiki.bros.bot. Η Kiki, ο Joti, ο Mick, ο Biskoti, η Joanna, ο Percy κι εγώ είμαστε τα άβαταρ της οικογένειάς μας. Όλα όσα βρίσκεις εδώ τα ανέπτυξα μόνη μου, με πολλή αγάπη για τη λεπτομέρεια και μια γερή δόση μαγείας ΤΝ. ✨',
    'tea-p2': 'Σε εμάς όλα είναι οικογενειακή υπόθεση: ράβουμε με πολλή καρδιά, σχεδιάζουμε παιχνίδια και ημερολόγια και τα πουλάμε όλα εδώ στο κατάστημα. <em class="platzhalter">[Εδώ λίγες προσωπικές προτάσεις από σένα]</em>',
    'insta-h2': 'Έλα να μας βρεις στο Instagram! 📸',
    'insta-p': 'Εκεί δείχνουμε πρώτα τα καινούργια, και πολλή καθημερινότητα με την Kiki και την παρέα της.',
    'alt-kiki': 'Η Kiki με μπλε και ξανθές μπούκλες, λιλά φούτερ και ένα πολύχρωμο γλειφιτζούρι',
    'alt-schaukel': 'Η Kiki, ο Mick, η Joanna και ο Alfi αγκαλιασμένοι σε μια κούνια βάρκα κάτω από λουλούδια, πίσω τους η γαλάζια θάλασσα και μια λευκή εκκλησία στην Ελλάδα',
    'alt-joanna-alfi': 'Η Joanna με λευκό δαντελένιο φόρεμα και ο Alfi σε μια κούνια γεμάτη λευκά τριαντάφυλλα',
    'alt-familie': 'Η οικογένεια του kiki.bros.bot στον καναπέ: η Kiki, τα αδέλφια της Joti και Mick, η Joanna, ο Biskoti το ρομπότ με σκουφάκι, και ο Alfi, το λευκό μαλτεζάκι',
    'alt-comic': 'Κόμικ: ο Biskoti το ρομπότ ρωτά την Kiki πώς χρησιμοποιείται η ΤΝ, και η Kiki του το εξηγεί',
    'alt-percy': 'Ο Percy, ένας ασπρόμαυρος σκύλος με ένα όρθιο και ένα πεσμένο αυτί, κοιτάζει με αγάπη την Tea',
    'alt-wertvoll': 'Ένα αγόρι με μπούκλες και γυαλιά χαμογελά και δείχνει μπροστά, στο συννεφάκι γράφει: Αξίζεις ακριβώς έτσι όπως είσαι',
    'alt-macherin': 'Η δημιουργός του kiki.bros.bot με σκούρες μπούκλες, γυαλιά και πράσινο πουλόβερ',
    'alt-kiki-bros': 'Η Kiki με ροζ φούτερ ανάμεσα στον Joti και τον Mick με μπλε φούτερ',
    'w-h2': '↩️ Υπαναχώρηση από τη σύμβαση εδώ', 'w-p': 'Με αυτή τη φόρμα μπορείς πολύ εύκολα να υπαναχωρήσεις online από τη σύμβασή σου.',
    'w-test': '🧪 Λειτουργία δοκιμής: Γράψε μόνο φανταστικά στοιχεία, τίποτα δεν θα σταλεί.',
    'w-name': 'Όνομα *', 'w-mail': 'Διεύθυνση email *', 'w-nr': 'Αριθμός παραγγελίας *', 'w-nr-ph': 'π.χ. KBB-123456',
    'w-text': 'Ποια σύμβαση / ποια προϊόντα; (προαιρετικό)', 'w-knopf': 'Επιβεβαίωση υπαναχώρησης',
  },
};

// Wendet die gewählte Sprache auf die fertige HTML-Seite an
function seiteUebersetzen() {
  // Rechtstexte: passenden Sprachblock zeigen, die anderen verstecken
  document.querySelectorAll('[data-sprachblock]').forEach((b) => { b.hidden = b.dataset.sprachblock !== SPRACHE; });
  if (SPRACHE === 'de') return;
  const s = SEITE[SPRACHE];
  document.querySelectorAll('[data-t]').forEach((el) => { if (s[el.dataset.t] != null) el.innerHTML = s[el.dataset.t]; });
  document.querySelectorAll('[data-t-alt]').forEach((el) => { if (s[el.dataset.tAlt] != null) el.alt = s[el.dataset.tAlt]; });
  document.querySelectorAll('[data-t-ph]').forEach((el) => { if (s[el.dataset.tPh] != null) el.placeholder = s[el.dataset.tPh]; });
  const titel = s['titel-' + document.body.dataset.seite];
  if (titel) document.title = titel;
}
