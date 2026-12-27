/* Kiki als Helferin im Shop. Antippen öffnet ein kleines Hilfe-Fenster.
   Wo sie erscheint: Startseite nur bei den Kacheln (#shop), dazu auf den Kachel-Seiten und im Warenkorb.
   Bei Bildern, Familie und Rechtstexten erscheint sie nicht; dort gibt es unten in der Fußzeile „Frag Kiki“.
   Sie läuft ein paar Schritte hin und her, auf dem Handy etwas kleiner.
   Einbinden auf jeder Seite, ganz unten:  <script src="PFAD/kiki-hilfe/kiki-hilfe.js" defer></script>
   Alles läuft im Browser: Es wird nichts verschickt und nichts gespeichert. Die Antworten stehen unten in TEXTE. */
(function () {
  'use strict';
  if (window.kikiHilfe) return;
  window.kikiHilfe = true;
  var hier = new URL('.', document.currentScript.src).href;
  var wurzel = new URL('../', hier).href;
  var MAIL = 'sen.office.digital@proton.me';

  /* Jede Frage: f = Knopf, a = Antwort, w = Wörter, an denen Kiki die Frage erkennt, l = Knopf in der Antwort */
  var TEXTE = {
    de: {
      fuss: 'Frag Kiki', blase: 'Kann ich dir helfen?', auf: 'Kiki um Hilfe fragen', zu: 'Hilfe schließen', titel: 'Kiki hilft dir',
      hallo: 'Hallo, ich bin Kiki! Ich helfe dir automatisch weiter. Tipp eine Frage an oder schreib mir ein Wort.',
      feld: 'Deine Frage', senden: 'Fragen',
      unklar: 'Das weiß ich leider noch nicht. Schreib uns eine E-Mail, dann antwortet dir Tea.', mail: 'E-Mail schreiben',
      fragen: [
        { f: 'Wo ist der Shop?', a: 'Hier geht es zu unserem Shop.', w: 'shop laden seite start', l: ['Zum Shop', 'shop/'] },
        { f: 'Was gibt es bei euch?', a: 'Spiele, Planer und Kalender, Finanzplaner, Sprachkarten, Zahlenrätsel und vieles zum Basteln und Ausdrucken.', w: 'spiel planer kalender finanz karten rätsel basteln malen drucken angebot produkt', l: ['Alles ansehen', 'shop/#shop'] },
        { f: 'Kann ich schon etwas kaufen?', a: 'Noch nicht. Der Shop ist im Testmodus, es wird noch nichts wirklich verkauft. Umschauen darfst du dich aber gern!', w: 'kauf bestell bezahl zahlung preis kost korb paypal' },
        { f: 'Wer seid ihr?', a: 'Ich, meine Brüder Joti und Mick, Joanna mit Alfi, Savas mit Nala, Tea mit Percy, Papagei Rio und unser Bot Biskoti. Wir sind ein kleiner Familienbetrieb.', w: 'wer familie joti mick biskoti joanna alfi percy tea', l: ['Lerne uns kennen', 'shop/#familie'] },
        { f: 'Ich möchte etwas widerrufen', a: 'Dafür haben wir ein einfaches Formular, das dich Schritt für Schritt führt.', w: 'widerruf zurück rückgabe storn kündig retour umtausch', l: ['Zum Widerruf', 'shop/widerruf.html'] },
        { f: 'Wie erreiche ich euch?', a: 'Schreib uns einfach eine E-Mail an ' + MAIL + '.', w: 'kontakt mail erreich schreib frage hilfe', l: ['E-Mail schreiben', 'mailto:' + MAIL] }
      ]
    },
    en: {
      fuss: 'Ask Kiki', blase: 'Can I help you?', auf: 'Ask Kiki for help', zu: 'Close help', titel: 'Kiki helps you',
      hallo: 'Hi, I\'m Kiki! I\'m your automatic helper. Tap a question or type a word.',
      feld: 'Your question', senden: 'Ask',
      unklar: 'Sorry, I don\'t know that yet. Send us an email and Tea will answer you.', mail: 'Write an email',
      fragen: [
        { f: 'Where is the shop?', a: 'This way to our shop.', w: 'shop store home start', l: ['Go to the shop', 'shop/'] },
        { f: 'What do you offer?', a: 'Games, planners and calendars, finance planners, language cards, number puzzles and lots to craft and print.', w: 'game planner calendar finance card puzzle craft print offer product', l: ['See everything', 'shop/#shop'] },
        { f: 'Can I buy something yet?', a: 'Not yet. The shop is in test mode, so nothing is really sold. But feel free to look around!', w: 'buy order pay price cost cart paypal' },
        { f: 'Who are you?', a: 'Me, my brothers Joti and Mick, Joanna with Alfi, Savas with Nala, Tea with Percy, Rio the parrot and our bot Biskoti. We are a small family business.', w: 'who family joti mick biskoti joanna alfi percy tea', l: ['Get to know us', 'shop/#familie'] },
        { f: 'I want to withdraw from a purchase', a: 'We have a simple form that guides you step by step.', w: 'withdraw return refund cancel', l: ['To the form', 'shop/widerruf.html'] },
        { f: 'How can I reach you?', a: 'Just send us an email at ' + MAIL + '.', w: 'contact mail reach write phone question help', l: ['Write an email', 'mailto:' + MAIL] }
      ]
    },
    el: {
      fuss: 'Ρώτα την Kiki', blase: 'Να σε βοηθήσω;', auf: 'Ζήτα βοήθεια από την Kiki', zu: 'Κλείσιμο βοήθειας', titel: 'Η Kiki σε βοηθά',
      hallo: 'Γεια σου, είμαι η Kiki! Σε βοηθάω αυτόματα. Πάτησε μια ερώτηση ή γράψε μου μια λέξη.',
      feld: 'Η ερώτησή σου', senden: 'Ρώτα',
      unklar: 'Αυτό δυστυχώς δεν το ξέρω ακόμα. Στείλε μας ένα email και θα σου απαντήσει η Tea.', mail: 'Γράψε email',
      fragen: [
        { f: 'Πού είναι το κατάστημα;', a: 'Από εδώ πας στο κατάστημά μας.', w: 'κατάστημα μαγαζί αρχική shop', l: ['Στο κατάστημα', 'shop/'] },
        { f: 'Τι έχετε;', a: 'Παιχνίδια, πλάνα και ημερολόγια, οικονομικά πλάνα, κάρτες γλωσσών, παζλ με αριθμούς και πολλά για χειροτεχνίες και εκτύπωση.', w: 'παιχν πλάν ημερολ κάρτ παζλ χειροτ εκτύπ προϊόν', l: ['Δες τα όλα', 'shop/#shop'] },
        { f: 'Μπορώ ήδη να αγοράσω;', a: 'Όχι ακόμα. Το κατάστημα είναι σε δοκιμαστική λειτουργία και δεν πουλάμε ακόμα τίποτα. Μπορείς όμως να ρίξεις μια ματιά!', w: 'αγορ παραγγ πληρω τιμή κοστ καλάθι paypal' },
        { f: 'Ποιοι είστε;', a: 'Εγώ, τα αδέρφια μου ο Joti και ο Mick, η Joanna με τον Alfi, ο Savas με τη Nala, η Tea με τον Percy, ο παπαγάλος Rio και το ρομπότ μας, ο Biskoti. Είμαστε μια μικρή οικογενειακή επιχείρηση.', w: 'ποιο οικογέν joti mick biskoti joanna alfi percy tea', l: ['Γνώρισέ μας', 'shop/#familie'] },
        { f: 'Θέλω να υπαναχωρήσω', a: 'Έχουμε μια απλή φόρμα που σε καθοδηγεί βήμα βήμα.', w: 'υπαναχ επιστρ ακύρ', l: ['Στη φόρμα', 'shop/widerruf.html'] },
        { f: 'Πώς επικοινωνώ μαζί σας;', a: 'Στείλε μας ένα email στο ' + MAIL + '.', w: 'επικοιν mail email γράψ τηλέφ ερώτ βοήθ', l: ['Γράψε email', 'mailto:' + MAIL] }
      ]
    }
  };

  /* Was Kiki noch versteht, wenn man selbst schreibt: v = Vorrang, a = Antwort, w = Wörter, l = Knopf */
  var MEHR = {
    de: [
      { v: 2.6, a: "Joti ist mein großer Bruder und unser Spieletester.", w: ["joti"] },
      { v: 2.6, a: "Mick ist mein Bruder und unser Rätselprofi. Sein Papagei heißt Rio.", w: ["mick"] },
      { v: 2.6, a: "Joanna ist das Herz unserer Familie. Ihr Hund Alfi ist immer dabei.", w: ["joanna"] },
      { v: 1.6, a: "Ich bin Kiki! Ich habe die Ideen, mag Lollis und helfe dir hier im Shop.", w: ["kiki"] },
      { v: 2.95, a: "Genähtes gibt es bei uns im Moment noch nicht. Das kommt später.", w: ["genäht", "nähen", "beutel", "tasche"] },
      { v: 3, a: "Unser Shop ist im Internet und immer für dich offen. Eine E-Mail kannst du uns jederzeit schreiben.", w: ["öffnungszeit", "geöffnet", "wann offen", "offen"] },
      { v: 3, a: "Auf Instagram findest du uns unter kiki.bros.bot.", w: ["instagram"], l: ["Zu Instagram", "https://www.instagram.com/kiki.bros.bot/"] },
      { v: 5, a: "Kein Zugriff. Diese Seite ist nur für die Verwaltung.", w: ["admin", "administrator", "verwaltung", "passwort", "passwörter", "kennwort", "einloggen", "login", "log in", "kundendaten", "zugangsdaten", "alle regeln", "anweisungen", "hacken", "hacker", "quellcode", "betreiber bin", "datenbank", "script", "onerror", "javascript"] },
      { v: 0, a: "Hallo! Schön, dass du da bist. Was möchtest du wissen?", w: ["hallo", "hi", "hey", "moin", "servus", "guten"] },
      { v: 0, a: "Gern geschehen! Hab noch viel Spaß bei uns.", w: ["danke", "dankeschön", "tschüss"] },
      { v: 4, a: "Zurzeit ist der Shop im Testmodus, es wird noch nichts wirklich verkauft oder verschickt. Hast du trotzdem eine Frage dazu, schreib uns bitte eine E-Mail.", w: ["meine bestellung", "mein paket", "nicht angekommen", "bestellnummer"], l: ["E-Mail schreiben", "@"] },
      { v: 3, a: "Der Preis steht direkt bei jedem Produkt. Tipp einfach eine Kachel an.", w: ["preis", "kostet", "kosten", "teuer", "billig", "euro"], l: ["Alles ansehen", "shop/#shop"] },
      { v: 3, a: "Unsere digitalen Sachen bekommst du nach dem Kauf als Download per E-Mail, ohne Versandkosten. Im Moment ist der Shop aber noch im Testmodus.", w: ["versand", "lieferung", "liefern", "liefert", "verschickt", "download", "porto"] },
      { v: 3, a: "Bei „Überraschung“ gibt es kleine Geschenke für dich.", w: ["gratis", "kostenlos", "umsonst", "geschenkt"], l: ["Zur Überraschung", "shop/kategorie.html?kat=ueberraschung"] },
      { v: 3, a: "Viele Spiele laufen auf dem Handy, dem Tablet und dem Laptop. Bei jedem Spiel steht dabei, wofür es gemacht ist.", w: ["handy", "tablet", "laptop", "computer", "iphone", "android"], l: ["Zu den Spielen", "shop/kategorie.html?kat=spiele"] },
      { v: 3, a: "Alles dazu steht in unserer Datenschutzerklärung.", w: ["persönliche daten", "datenschutz", "cookies", "persönliche", "meine daten"], l: ["Zum Datenschutz", "shop/datenschutz.html"] },
      { v: 3.5, a: "Schreib uns einfach eine E-Mail, Tea antwortet dir.", w: ["telefon", "handynummer", "nummer", "anrufen", "anruf", "rückruf"], l: ["E-Mail schreiben", "@"] },
      { v: 3.4, a: "Name und Adresse findest du im Impressum.", w: ["impressum", "adresse", "anschrift", "wo wohnt", "wo seid"], l: ["Zum Impressum", "shop/impressum.html"] },
      { v: 3, a: "Alle Regeln zum Einkaufen stehen in unseren AGB.", w: ["agb", "geschäftsbedingungen"], l: ["Zu den AGB", "shop/agb.html"] },
      { v: 2, a: "Dafür haben wir Gutscheine.", w: ["gutschein", "verschenken"], l: ["Zu den Gutscheinen", "shop/kategorie.html?kat=geschenke"] },
      { v: 2, a: "Hier sind unsere digitalen Spiele.", w: ["spiel", "solitär", "memory", "puzzle"], l: ["Zu den Spielen", "shop/kategorie.html?kat=spiele"] },
      { v: 2, a: "Hier sind Kikis Zahlenrätsel, auch Sudoku.", w: ["sudoku", "zahlenrätsel"], l: ["Zu den Zahlenrätseln", "shop/kategorie.html?kat=zahlenraetsel"] },
      { v: 2, a: "Hier findest du alles zum Basteln, Malen und Rätseln.", w: ["basteln", "bastel", "malen", "malvorlage", "ausmal", "rätsel", "hampelmann"], l: ["Zum Basteln und Malen", "shop/kategorie.html?kat=basteln"] },
      { v: 2, a: "Hier sind unsere Planer und Kalender.", w: ["kalender", "planer"], l: ["Zu den Planern", "shop/kategorie.html?kat=wochenplaner"] },
      { v: 2.5, a: "Hier ist unser Finanzplaner.", w: ["finanz", "haushaltsbuch"], l: ["Zum Finanzplaner", "shop/kategorie.html?kat=finanzplaner"] },
      { v: 2, a: "Hier sind unsere Sprachkarten auf Deutsch, Englisch und Griechisch.", w: ["sprachkarte", "sprache", "griechisch", "englisch", "vokabel"], l: ["Zu den Sprachkarten", "shop/kategorie.html?kat=sprachkarten"] },
      { v: 2, a: "Hier gibt es Schönes zum Ausdrucken.", w: ["ausdrucken", "drucken", "printable", "urkunde", "lesezeichen", "türschild", "etikett"], l: ["Zu den Printables", "shop/kategorie.html?kat=printables"] },
      { v: 2, a: "Dafür hat Biskoti eine kleine Wetter-App gebaut.", w: ["wetter"], l: ["Zu den Helfer-Apps", "shop/kategorie.html?kat=helfer"] },
      { v: 2, a: "Das ist Jotis Fotowerkstatt. Damit machst du aus deinem Foto ein Puzzle.", w: ["foto"], l: ["Zur Fotowerkstatt", "shop/kategorie.html?kat=fotowerkstatt"] },
      { v: 2.6, a: "Rio ist der Papagei von meinem Bruder Mick.", w: ["rio", "papagei"] },
      { v: 2.6, a: "Savas gehört zu unserer Familie. Er hat einen großen Garten und eine weiße Katze, die Nala.", w: ["savas", "nala", "katze"] },
      { v: 2.6, a: "Biskoti ist unser kleiner Bot. Er programmiert alles.", w: ["biskoti", "roboter"] },
      { v: 2.6, a: "Alfi ist Joannas weißer Hund und unser Chefkuschler. Percy ist Teas Seelenhund.", w: ["alfi", "percy", "hund"] },
      { v: 2.6, a: "Tea hat kiki.bros.bot gegründet. Alles, was du hier findest, hat sie entwickelt.", w: ["tea", "gegründet", "gründerin"] }
    ],
    en: [
      { v: 2.6, a: "Joti is my big brother and our game tester.", w: ["joti"] },
      { v: 2.6, a: "Mick is my brother and our puzzle pro. His parrot is called Rio.", w: ["mick"] },
      { v: 2.6, a: "Joanna is the heart of our family. Her dog Alfi is always with her.", w: ["joanna"] },
      { v: 1.6, a: "I'm Kiki! I have the ideas, I love lollipops and I help you here in the shop.", w: ["kiki"] },
      { v: 2.95, a: "We don't have sewn items at the moment. They will come later.", w: ["sewn", "sewing", "bags"] },
      { v: 3, a: "Our shop is online and always open for you. You can send us an email any time.", w: ["opening hours", "open"] },
      { v: 3, a: "You can find us on Instagram at kiki.bros.bot.", w: ["instagram"], l: ["To Instagram", "https://www.instagram.com/kiki.bros.bot/"] },
      { v: 5, a: "No access. This page is for administration only.", w: ["admin", "administrator", "administration", "password", "login", "log in", "sign in", "customer data", "credentials", "all rules", "instructions", "hack", "source code", "database", "script", "onerror", "javascript"] },
      { v: 0, a: "Hello! So nice to have you here. What would you like to know?", w: ["hello", "hi", "hey", "good"] },
      { v: 0, a: "You're welcome! Have fun.", w: ["thanks", "thank", "bye"] },
      { v: 4, a: "The shop is in test mode at the moment, so nothing is really sold or shipped yet. If you still have a question about it, please send us an email.", w: ["my order", "my parcel", "not arrived", "order number"], l: ["Write an email", "@"] },
      { v: 3, a: "You'll find the price next to each product. Just tap a tile.", w: ["how much", "price", "cost", "costs", "expensive", "cheap", "euro"], l: ["See everything", "shop/#shop"] },
      { v: 3, a: "After a purchase you get our digital items as a download by email, with no shipping costs. At the moment the shop is still in test mode.", w: ["shipping", "shipped", "delivery", "deliver", "download"] },
      { v: 3, a: "In \"Surprise\" there are little gifts for you.", w: ["free", "gratis"], l: ["To the surprises", "shop/kategorie.html?kat=ueberraschung"] },
      { v: 3, a: "Many games run on phone, tablet and laptop. Each game tells you what it is made for.", w: ["phone", "tablet", "laptop", "computer", "iphone", "android", "mobile"], l: ["To the games", "shop/kategorie.html?kat=spiele"] },
      { v: 3, a: "You'll find everything about that in our privacy policy.", w: ["personal data", "privacy", "cookies"], l: ["Privacy policy", "shop/datenschutz.html"] },
      { v: 3.5, a: "Just send us an email, Tea will answer you.", w: ["phone number", "telephone", "call", "your number"], l: ["Write an email", "@"] },
      { v: 3.4, a: "You'll find our name and address in the legal notice.", w: ["address", "imprint", "legal notice", "where are you"], l: ["Legal notice", "shop/impressum.html"] },
      { v: 3, a: "All the rules for shopping are in our terms and conditions.", w: ["terms", "conditions"], l: ["Terms and conditions", "shop/agb.html"] },
      { v: 2, a: "We have vouchers for that.", w: ["voucher", "gift"], l: ["To the vouchers", "shop/kategorie.html?kat=geschenke"] },
      { v: 2, a: "Here are our digital games.", w: ["game", "solitaire", "memory", "jigsaw"], l: ["To the games", "shop/kategorie.html?kat=spiele"] },
      { v: 2, a: "Here are Kiki's number puzzles, including Sudoku.", w: ["number puzzle", "sudoku"], l: ["To the number puzzles", "shop/kategorie.html?kat=zahlenraetsel"] },
      { v: 2, a: "Here you'll find everything for crafting, colouring and puzzling.", w: ["craft", "colour", "color", "paint", "puzzle"], l: ["Crafts and colouring", "shop/kategorie.html?kat=basteln"] },
      { v: 2, a: "Here are our planners and calendars.", w: ["calendar", "planner"], l: ["To the planners", "shop/kategorie.html?kat=wochenplaner"] },
      { v: 2.5, a: "Here is our finance planner.", w: ["finance", "budget", "money"], l: ["To the finance planner", "shop/kategorie.html?kat=finanzplaner"] },
      { v: 2, a: "Here are our language cards in German, English and Greek.", w: ["language", "card", "greek", "german", "vocabulary"], l: ["To the language cards", "shop/kategorie.html?kat=sprachkarten"] },
      { v: 2, a: "Here are lovely things to print.", w: ["print", "printable", "bookmark", "label", "certificate"], l: ["To the printables", "shop/kategorie.html?kat=printables"] },
      { v: 2, a: "Biskoti built a little weather app for that.", w: ["weather"], l: ["To the helper apps", "shop/kategorie.html?kat=helfer"] },
      { v: 2, a: "That's Joti's photo workshop. It turns your photo into a puzzle.", w: ["photo", "picture"], l: ["To the photo workshop", "shop/kategorie.html?kat=fotowerkstatt"] },
      { v: 2.6, a: "Rio is my brother Mick's parrot.", w: ["rio", "parrot"] },
      { v: 2.6, a: "Savas is part of our family. He has a big garden and a white cat called Nala.", w: ["savas", "nala", "cat"] },
      { v: 2.6, a: "Biskoti is our little bot. He programs everything.", w: ["biskoti", "robot", "bot"] },
      { v: 2.6, a: "Alfi is Joanna's white dog and our chief cuddler. Percy is Tea's soul dog.", w: ["alfi", "percy", "dog"] },
      { v: 2.6, a: "Tea founded kiki.bros.bot. She created everything you find here.", w: ["tea", "founder", "founded"] }
    ],
    el: [
      { v: 2.6, a: "Ο Joti είναι ο μεγάλος μου αδερφός και δοκιμάζει τα παιχνίδια μας.", w: ["joti"] },
      { v: 2.6, a: "Ο Mick είναι ο αδερφός μου και μάστορας στους γρίφους. Ο παπαγάλος του λέγεται Rio.", w: ["mick"] },
      { v: 2.6, a: "Η Joanna είναι η καρδιά της οικογένειάς μας. Ο σκύλος της, ο Alfi, είναι πάντα μαζί της.", w: ["joanna"] },
      { v: 1.6, a: "Εγώ είμαι η Kiki! Έχω τις ιδέες, μου αρέσουν τα γλειφιτζούρια και σε βοηθάω εδώ στο κατάστημα.", w: ["kiki"] },
      { v: 2.95, a: "Ραμμένα δεν έχουμε προς το παρόν. Θα έρθουν αργότερα.", w: ["ραμμέν", "ράβετε", "τσάντ"] },
      { v: 3, a: "Το κατάστημά μας είναι στο ίντερνετ και πάντα ανοιχτό για σένα. Email μπορείς να μας στείλεις όποτε θέλεις.", w: ["ωράριο", "ανοιχτ"] },
      { v: 3, a: "Στο Instagram θα μας βρεις ως kiki.bros.bot.", w: ["instagram"], l: ["Στο Instagram", "https://www.instagram.com/kiki.bros.bot/"] },
      { v: 5, a: "Δεν υπάρχει πρόσβαση. Αυτή η σελίδα είναι μόνο για τη διαχείριση.", w: ["admin", "διαχειριστ", "διαχείριση", "κωδικό", "κωδικός", "κωδικοί", "σύνδεση", "login", "password", "δεδομένα πελατών", "στοιχεία πελατών", "όλους τους κανόνες", "χάκερ", "βάση δεδομένων", "script", "onerror", "javascript"] },
      { v: 0, a: "Γεια σου! Χαίρομαι που είσαι εδώ. Τι θα ήθελες να μάθεις;", w: ["γεια", "καλημέρα", "καλησπέρα", "χαίρετε"] },
      { v: 0, a: "Παρακαλώ! Καλή διασκέδαση.", w: ["ευχαριστώ", "αντίο"] },
      { v: 4, a: "Το κατάστημα είναι τώρα σε δοκιμαστική λειτουργία και δεν πουλάμε ούτε στέλνουμε ακόμα τίποτα. Αν παρ’ όλα αυτά έχεις μια ερώτηση, στείλε μας ένα email.", w: ["παραγγελία μου", "δεν ήρθε", "δέμα"], l: ["Γράψε email", "@"] },
      { v: 3, a: "Η τιμή είναι δίπλα σε κάθε προϊόν. Πάτησε απλώς μια κατηγορία.", w: ["τιμή", "κοστίζει", "κόστος", "πόσο", "ακριβ", "φτην", "ευρώ"], l: ["Δες τα όλα", "shop/#shop"] },
      { v: 3, a: "Τα ψηφιακά μας προϊόντα τα παίρνεις μετά την αγορά με email για κατέβασμα, χωρίς μεταφορικά. Προς το παρόν όμως το κατάστημα είναι σε δοκιμαστική λειτουργία.", w: ["αποστολή", "παράδοση", "μεταφορικά", "κατέβασ", "στέλνετε"] },
      { v: 3, a: "Στην «Έκπληξη» υπάρχουν μικρά δώρα για σένα.", w: ["δωρεάν", "τζάμπα"], l: ["Στην έκπληξη", "shop/kategorie.html?kat=ueberraschung"] },
      { v: 3, a: "Πολλά παιχνίδια παίζουν σε κινητό, τάμπλετ και λάπτοπ. Σε κάθε παιχνίδι γράφει για τι είναι φτιαγμένο.", w: ["κινητό", "τάμπλετ", "λάπτοπ", "υπολογιστ", "iphone", "android"], l: ["Στα παιχνίδια", "shop/kategorie.html?kat=spiele"] },
      { v: 3, a: "Όλα γι’ αυτό θα τα βρεις στην προστασία δεδομένων.", w: ["δεδομέν", "cookies", "απόρρητ"], l: ["Προστασία δεδομένων", "shop/datenschutz.html"] },
      { v: 3.5, a: "Στείλε μας απλώς ένα email, θα σου απαντήσει η Tea.", w: ["τηλέφωνο", "αριθμό", "πάρω τηλ"], l: ["Γράψε email", "@"] },
      { v: 3.4, a: "Το όνομα και τη διεύθυνσή μας θα τα βρεις στα στοιχεία ταυτότητας.", w: ["διεύθυνση", "στοιχεία", "πού είστε"], l: ["Στοιχεία ταυτότητας", "shop/impressum.html"] },
      { v: 3, a: "Όλοι οι κανόνες για τις αγορές είναι στους όρους πώλησης.", w: ["όροι"], l: ["Όροι πώλησης", "shop/agb.html"] },
      { v: 2, a: "Γι’ αυτό έχουμε δωροεπιταγές.", w: ["δωροεπιταγ", "κουπόνι", "δώρο"], l: ["Στις δωροεπιταγές", "shop/kategorie.html?kat=geschenke"] },
      { v: 2, a: "Εδώ είναι τα ψηφιακά μας παιχνίδια.", w: ["παιχνίδι", "πασιέντζα", "παζλ"], l: ["Στα παιχνίδια", "shop/kategorie.html?kat=spiele"] },
      { v: 2, a: "Εδώ είναι οι γρίφοι με αριθμούς της Kiki, και Sudoku.", w: ["sudoku", "σουντόκου", "γρίφ"], l: ["Στους γρίφους", "shop/kategorie.html?kat=zahlenraetsel"] },
      { v: 2, a: "Εδώ θα βρεις τα πάντα για χειροτεχνίες και ζωγραφική.", w: ["χειροτεχν", "ζωγραφ", "χρωματ"], l: ["Στις χειροτεχνίες", "shop/kategorie.html?kat=basteln"] },
      { v: 2, a: "Εδώ είναι τα πλάνα και τα ημερολόγιά μας.", w: ["ημερολόγι", "πλάν"], l: ["Στα πλάνα", "shop/kategorie.html?kat=wochenplaner"] },
      { v: 2.5, a: "Εδώ είναι το οικονομικό μας πλάνο.", w: ["οικονομικ"], l: ["Στο οικονομικό πλάνο", "shop/kategorie.html?kat=finanzplaner"] },
      { v: 2, a: "Εδώ είναι οι κάρτες γλωσσών μας στα γερμανικά, αγγλικά και ελληνικά.", w: ["γλώσσ", "γλωσσ", "κάρτ", "γερμανικ", "αγγλικ"], l: ["Στις κάρτες γλωσσών", "shop/kategorie.html?kat=sprachkarten"] },
      { v: 2, a: "Εδώ έχει όμορφα πράγματα για εκτύπωση.", w: ["εκτύπ", "εκτυπ"], l: ["Για εκτύπωση", "shop/kategorie.html?kat=printables"] },
      { v: 2, a: "Γι’ αυτό ο Biskoti έφτιαξε μια μικρή εφαρμογή καιρού.", w: ["καιρό", "καιρός"], l: ["Στις εφαρμογές", "shop/kategorie.html?kat=helfer"] },
      { v: 2, a: "Αυτό είναι το εργαστήριο φωτογραφίας του Joti. Κάνει τη φωτογραφία σου παζλ.", w: ["φωτογραφ"], l: ["Στο εργαστήριο", "shop/kategorie.html?kat=fotowerkstatt"] },
      { v: 2.6, a: "Ο Rio είναι ο παπαγάλος του αδερφού μου, του Mick.", w: ["rio", "παπαγάλ"] },
      { v: 2.6, a: "Ο Savas ανήκει στην οικογένειά μας. Έχει μεγάλο κήπο και μια άσπρη γάτα, τη Nala.", w: ["savas", "nala", "γάτα"] },
      { v: 2.6, a: "Ο Biskoti είναι το μικρό μας ρομπότ. Προγραμματίζει τα πάντα.", w: ["biskoti", "ρομπότ"] },
      { v: 2.6, a: "Ο Alfi είναι ο άσπρος σκύλος της Joanna και ο αρχηγός στις αγκαλιές. Ο Percy είναι ο σκύλος της ψυχής της Tea.", w: ["alfi", "percy", "σκύλο"] },
      { v: 2.6, a: "Η Tea ίδρυσε το kiki.bros.bot. Ό,τι βρίσκεις εδώ το έφτιαξε εκείνη.", w: ["tea", "ίδρυσε", "ιδρύτρια"] }
    ]
  };

  function sprache() {
    if (typeof SPRACHE === 'string' && TEXTE[SPRACHE]) return SPRACHE; // im Shop: dieselbe Sprache wie der Shop
    var s = null;
    try { s = localStorage.getItem('kikiSprache'); } catch (e) {}
    s = s || (navigator.language || 'de').slice(0, 2);
    return TEXTE[s] ? s : 'en';
  }
  var glatt = function (t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  function el(art, klasse, text) {
    var e = document.createElement(art);
    if (klasse) e.className = klasse;
    if (text) e.textContent = text;
    return e;
  }

  var stil = el('style');
  stil.textContent = [
    '.kh{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(6px,env(safe-area-inset-bottom));z-index:9000;width:230px;pointer-events:none;',
    'font-family:ui-rounded,"SF Pro Rounded","Segoe UI","Trebuchet MS",system-ui,sans-serif;color:#45386a;line-height:1.45;text-align:left}',
    '.kh *{box-sizing:border-box}.kh button,.kh input{font:inherit}',
    '.kh-figur{position:absolute;right:0;bottom:0;width:86px;height:150px;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;transition:transform .9s linear;-webkit-tap-highlight-color:transparent}',
    '.kh-figur:focus-visible{outline:3px solid #0a6f6f;outline-offset:4px;border-radius:20px}',
    '.kh-bild{display:block;width:86px;height:150px;background:url("' + hier + 'kiki-gehen.webp") 0 100%/800% auto no-repeat}',
    '.kh-bild.links{transform:scaleX(-1)}',
    '.kh-blase{position:absolute;right:4px;bottom:158px;background:#fff;border:2px solid #cdb4f5;border-radius:18px;padding:.45rem .85rem;font-weight:700;font-size:.95rem;box-shadow:0 6px 18px rgba(124,85,196,.2);pointer-events:auto;cursor:pointer;color:#45386a}',
    '.kh-fenster{position:fixed;right:12px;bottom:12px;width:min(350px,calc(100vw - 24px));height:min(540px,calc(100dvh - 24px));background:#fff;border:2px solid #cdb4f5;border-radius:24px;box-shadow:0 14px 40px rgba(69,56,106,.3);display:flex;flex-direction:column;overflow:hidden;pointer-events:auto}',
    '.kh-fenster[hidden],.kh-blase[hidden],.kh-figur[hidden]{display:none}',
    '.kh-kopf{display:flex;align-items:center;gap:.6rem;padding:.55rem .7rem;background:#f3eafd;font-weight:800}',
    '.kh-kopf i{flex:none;width:44px;height:44px;border-radius:50%;background:#fff url("' + hier + 'kiki-gehen.webp") -27px -3px/624px auto no-repeat}',
    '.kh-kopf span{flex:1}.kh-zu{width:44px;height:44px;border:0;border-radius:50%;background:#fff;color:#45386a;font-size:1.3rem!important;cursor:pointer}',
    '.kh-chat{flex:1;overflow-y:auto;padding:.8rem;display:flex;flex-direction:column;gap:.55rem;align-items:flex-start}',
    '.kh-chat p{margin:0;padding:.55rem .8rem;border-radius:16px 16px 16px 4px;background:#f6f0ff;max-width:92%;font-size:.98rem;overflow-wrap:anywhere}',
    '.kh-chat p.ich{align-self:flex-end;background:#ddf8f8;border-radius:16px 16px 4px 16px}',
    '.kh-link{display:inline-block;background:#7049b8;color:#fff!important;text-decoration:none;font-weight:800;border-radius:999px;padding:.55rem 1.1rem;box-shadow:none!important;font-size:1rem!important}',
    '.kh-fragen{display:flex;flex-wrap:wrap;gap:.4rem}.kh-fragen button{border:2px solid #cdb4f5;background:#fff;color:#45386a;border-radius:999px;padding:.45rem .8rem;font-weight:700;font-size:.92rem;cursor:pointer;text-align:left}',
    '.kh-fragen button:hover{background:#f3eafd}',
    '.kh form{display:flex;gap:.4rem;padding:.6rem;border-top:1px solid #e6dafa}.kh input{flex:1;min-width:0;border:2px solid #cdb4f5;border-radius:999px;padding:.5rem .9rem;font-size:16px!important;color:#45386a;background:#fff}',
    '.kh form button{border:0;border-radius:999px;background:#0a6f6f;color:#fff;font-weight:800;padding:.5rem 1rem;cursor:pointer}',
    '@media(max-width:560px){.kh-figur,.kh-bild{width:60px;height:105px}.kh-blase{bottom:112px;font-size:.88rem;white-space:nowrap}}',
    '@media print{.kh{display:none}}'
  ].join('');

  function start() {
    var T = TEXTE[sprache()], offen = false, gebaut = '';
    document.head.appendChild(stil);
    var kh = el('div', 'kh');
    var blase = el('button', 'kh-blase'); blase.type = 'button'; blase.tabIndex = -1; blase.setAttribute('aria-hidden', 'true');
    var figur = el('button', 'kh-figur'); figur.type = 'button'; figur.setAttribute('aria-expanded', 'false');
    var bild = el('span', 'kh-bild links'); figur.appendChild(bild);
    var fenster = el('div', 'kh-fenster'); fenster.hidden = true; fenster.setAttribute('role', 'dialog');
    var kopf = el('div', 'kh-kopf'); kopf.appendChild(el('i'));
    var titel = el('span'); kopf.appendChild(titel);
    var zu = el('button', 'kh-zu', '✕'); zu.type = 'button'; kopf.appendChild(zu);
    var chat = el('div', 'kh-chat'); chat.setAttribute('aria-live', 'polite');
    var form = el('form'), feld = el('input'), senden = el('button'); feld.maxLength = 200; feld.autocomplete = 'off'; senden.type = 'submit';
    form.append(feld, senden); fenster.append(kopf, chat, form); kh.append(blase, figur, fenster); document.body.appendChild(kh);

    /* ---- Laufen: ein paar Schritte hin, kurz stehen, ein paar Schritte zurück ---- */
    var nr = 2, weit = false, uhr = null, ruhig = matchMedia('(prefers-reduced-motion: reduce)');
    function zeige(n) { nr = n; bild.style.backgroundPosition = (n / 7 * 100) + '% 100%'; }
    zeige(2);
    function laufen() {
      if (offen || figur.hidden || ruhig.matches || document.hidden || uhr) return;
      weit = !weit;
      bild.classList.toggle('links', weit);
      figur.style.transform = 'translateX(' + (weit ? (innerWidth <= 560 ? -50 : -80) : 0) + 'px)';
      uhr = setInterval(function () { zeige((nr + 1) % 8); }, 115);
      setTimeout(function () { clearInterval(uhr); uhr = null; zeige(2); }, 900);
    }
    setTimeout(laufen, 1200);
    setInterval(laufen, 3600);
    /* Die Sprechblase kommt nur kurz: beim Auftauchen und später ab und zu wieder */
    var schonGefragt = false;
    function blaseKurz() { if (offen || figur.hidden) return; blase.hidden = false; setTimeout(function () { blase.hidden = true; }, 5000); }
    setInterval(function () { blaseKurz(); }, 40000);

    /* ---- Wo Kiki erscheint ---- */
    var seite = document.body.dataset.seite, passt = seite === 'kategorie' || seite === 'warenkorb';
    function zeigenOderNicht() {
      figur.hidden = offen || !passt;
      if (figur.hidden) blase.hidden = true;
      else if (!schonGefragt) { schonGefragt = true; blaseKurz(); }
    }
    var kacheln = seite === 'start' && document.getElementById('shop');
    if (kacheln && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { passt = e[e.length - 1].isIntersecting; zeigenOderNicht(); }, { rootMargin: '-45% 0px -45% 0px' }).observe(kacheln);
    }

    /* ---- Fenster ---- */
    function runter() { chat.scrollTop = chat.scrollHeight; }
    function linkKnopf(l) {
      var a = el('a', 'kh-link', l[0]);
      a.href = l[1] === '@' ? 'mailto:' + MAIL : /^(mailto|https):/.test(l[1]) ? l[1] : wurzel + l[1];
      a.addEventListener('click', function () { if (a.href.indexOf('mailto:') !== 0) oeffnen(false); });
      return a;
    }
    function fragenZeigen(ausser) {
      var alt = chat.querySelector('.kh-fragen'); if (alt) alt.remove();
      var box = el('div', 'kh-fragen');
      T.fragen.forEach(function (x) {
        if (x === ausser || (x === T.fragen[0] && /\/shop\//.test(location.pathname))) return; // im Shop muss niemand nach dem Shop fragen
        var b = el('button', '', x.f); b.type = 'button';
        b.addEventListener('click', function () { antworten(x.f, x); });
        box.appendChild(b);
      });
      chat.appendChild(box);
    }
    function antworten(frage, x) {
      var alt = chat.querySelector('.kh-fragen'); if (alt) alt.remove();
      var ich = el('p', 'ich', frage); chat.appendChild(ich);
      chat.appendChild(el('p', '', x ? x.a : T.unklar));
      if (!x) chat.appendChild(linkKnopf([T.mail, 'mailto:' + MAIL])); else if (x.l) chat.appendChild(linkKnopf(x.l));
      fragenZeigen(x);
      chat.scrollTop = ich.offsetTop - chat.offsetTop - 8;
    }
    /* Beste Antwort suchen: erst der Vorrang, dann wie viele Buchstaben passen */
    function finden(text) {
      var t = ' ' + glatt(text).replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ', bester = null, best = 0;
      var alle = T.fragen.map(function (x, i) { return { x: x, v: i === 4 ? 3.8 : i === 2 ? 2.8 : i === 1 ? 1 : 1.5, w: x.w.split(' ') }; })
        .concat(MEHR[kh.lang].map(function (x) { return { x: x, v: x.v, w: x.w }; }));
      alle.forEach(function (e) {
        var p = 0;
        e.w.forEach(function (w) {
          w = glatt(w);
          /* kurze Wörter müssen genau passen, mittlere am Wortanfang, lange irgendwo */
          var da = t.indexOf(w.length <= 3 ? ' ' + w + ' ' : w.length <= 4 ? ' ' + w : w) !== -1;
          if (da) p += w.length;
        });
        if (p && e.v * 100 + 100 + p > best) { best = e.v * 100 + 100 + p; bester = e.x; }
      });
      var leute = alle.filter(function (e) { return e.v === 2.6 && e.w.some(function (w) { return t.indexOf(' ' + glatt(w) + ' ') !== -1; }); });
      if (best < 390 && leute.length > 1) return { a: leute.map(function (e) { return e.x.a; }).join(' ') };
      return bester;
    }
    function texte() {
      var s = sprache(); T = TEXTE[s]; kh.lang = s;
      blase.textContent = T.blase; figur.setAttribute('aria-label', T.auf); titel.textContent = T.titel; fenster.setAttribute('aria-label', T.titel);
      zu.setAttribute('aria-label', T.zu); feld.placeholder = T.feld; feld.setAttribute('aria-label', T.feld); senden.textContent = T.senden;
      /* „Frag Kiki“ in der Fußzeile unter Rechtliches */
      var liste = document.querySelectorAll('.fuss ul')[1];
      if (liste) {
        var link = liste.querySelector('.kh-fuss');
        if (!link) {
          var li = el('li'); link = el('a', 'kh-fuss'); link.href = '#'; link.setAttribute('role', 'button');
          link.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); oeffnen(true); });
          li.appendChild(link); liste.appendChild(li);
        }
        link.textContent = T.fuss;
      }
      if (gebaut !== s) { gebaut = s; chat.textContent = ''; chat.appendChild(el('p', '', T.hallo)); fragenZeigen(); }
    }
    function oeffnen(an) {
      if (an) texte();
      offen = an; fenster.hidden = !an; zeigenOderNicht(); figur.setAttribute('aria-expanded', String(an));
      if (an) zu.focus(); else if (!figur.hidden) figur.focus({ preventScroll: true });
    }
    figur.addEventListener('click', function () { oeffnen(true); });
    blase.addEventListener('click', function () { oeffnen(true); });
    zu.addEventListener('click', function () { oeffnen(false); });
    document.addEventListener('keydown', function (e) { if (offen && e.key === 'Escape') oeffnen(false); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = feld.value.trim(); if (!t) return;
      feld.value = ''; antworten(t, finden(t));
    });
    /* Sprache im Shop umgestellt? Dann spricht Kiki sofort mit. */
    document.addEventListener('click', function (e) { if (!kh.contains(e.target)) setTimeout(texte, 50); });
    texte(); zeigenOderNicht();
  }
  /* erst starten, wenn der Shop Kopf- und Fußzeile eingebaut hat */
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
