/* Widerrufsformular: führt den Kunden in klaren Schritten zu einer fertigen E-Mail an Tea (Teas Wunsch, 27.12.2026).
   Ersetzt die Test-Fassung aus shop.js. Gesendet wird erst, wenn der Kunde in seiner E-Mail auf „Senden“ drückt. */
const WIDERRUF_AN = 'sen.office.digital@proton.me';
const WIDERRUF_TEXT = {
  de: {
    test: '🧪 Testmodus: Es gibt noch keine echten Bestellungen. Die E-Mail kannst du aber schon ausprobieren.',
    vorab: 'So geht es: Füll das Formular aus und drück auf „Widerruf bestätigen“. Danach zeigen wir dir, wie du den Widerruf als fertige E-Mail an uns schickst.',
    betreff: 'Widerruf der Bestellung', hiermit: 'Hiermit widerrufe ich den Vertrag zu dieser Bestellung:',
    nr: 'Bestellnummer', artikel: 'Artikel', name: 'Name', mail: 'E-Mail-Adresse', zeit: 'Datum und Uhrzeit',
    titel: 'Dein Widerruf ist noch nicht abgeschickt. Es fehlen nur noch zwei Schritte:',
    eins: 'Drück auf diesen Knopf:', knopf: '✉️ Fertige E-Mail öffnen',
    einsDazu: 'Es geht eine E-Mail an uns auf. Darin steht alles, was du eingetragen hast. Du kannst dort auch noch etwas dazuschreiben.',
    nachricht: 'Möchtest du uns noch etwas schreiben? (freiwillig)', nachrichtHilfe: 'Hier musst du nichts reinschreiben, wenn du das nicht möchtest.',
    meine: 'Meine Nachricht', drin: 'Das steht in deiner E-Mail:',
    zwei: 'Drück in der E-Mail auf „Senden“.', zweiDazu: 'Geschafft! Erst jetzt ist dein Widerruf auf dem Weg zu uns.',
    hilfe: 'Es ist keine E-Mail aufgegangen? Dann drück hier.',
    h1: 'Kopiere den fertigen Text:', kopieren: 'Text kopieren', kopiert: 'Kopiert ✓',
    h2: 'Öffne dein E-Mail-Postfach und schreib eine neue E-Mail an:', h3: 'Füg den Text dort ein und drück auf „Senden“.',
    zurueck: 'Ich habe mich vertippt, zurück zum Formular',
  },
  en: {
    test: '🧪 Test mode: There are no real orders yet, but you can already try out the email.',
    vorab: 'How it works: Fill in the form and press "Confirm withdrawal". We will then show you how to send us your withdrawal as a ready-made email.',
    betreff: 'Withdrawal from order', hiermit: 'I hereby withdraw from the contract for this order:',
    nr: 'Order number', artikel: 'Items', name: 'Name', mail: 'Email address', zeit: 'Date and time',
    titel: 'Your withdrawal has not been sent yet. Only two steps left:',
    eins: 'Press this button:', knopf: '✉️ Open the ready-made email',
    einsDazu: 'An email to us will open with everything you entered. You can still add something there.',
    nachricht: 'Would you like to tell us anything else? (optional)', nachrichtHilfe: 'You do not have to write anything here if you do not want to.',
    meine: 'My message', drin: 'This is what your email says:',
    zwei: 'Press "Send" in the email.', zweiDazu: 'Done! Only now is your withdrawal on its way to us.',
    hilfe: 'No email opened? Then press here.',
    h1: 'Copy the ready-made text:', kopieren: 'Copy text', kopiert: 'Copied ✓',
    h2: 'Open your mailbox and write a new email to:', h3: 'Paste the text there and press "Send".',
    zurueck: 'I made a typing mistake, back to the form',
  },
  el: {
    test: '🧪 Λειτουργία δοκιμής: Δεν υπάρχουν ακόμα πραγματικές παραγγελίες, αλλά μπορείς ήδη να δοκιμάσεις το email.',
    vorab: 'Πώς γίνεται: Συμπλήρωσε τη φόρμα και πάτησε «Επιβεβαίωση υπαναχώρησης». Μετά θα σου δείξουμε πώς να μας στείλεις την υπαναχώρηση με ένα έτοιμο email.',
    betreff: 'Υπαναχώρηση από την παραγγελία', hiermit: 'Με το παρόν υπαναχωρώ από τη σύμβαση για αυτή την παραγγελία:',
    nr: 'Αριθμός παραγγελίας', artikel: 'Προϊόντα', name: 'Όνομα', mail: 'Διεύθυνση email', zeit: 'Ημερομηνία και ώρα',
    titel: 'Η υπαναχώρησή σου δεν έχει σταλεί ακόμα. Μένουν μόνο δύο βήματα:',
    eins: 'Πάτησε αυτό το κουμπί:', knopf: '✉️ Άνοιγμα έτοιμου email',
    einsDazu: 'Θα ανοίξει ένα email προς εμάς με όλα όσα συμπλήρωσες. Μπορείς εκεί να προσθέσεις κάτι ακόμα.',
    nachricht: 'Θέλεις να μας γράψεις κάτι ακόμα; (προαιρετικά)', nachrichtHilfe: 'Δεν χρειάζεται να γράψεις κάτι εδώ, αν δεν θέλεις.',
    meine: 'Το μήνυμά μου', drin: 'Αυτό γράφει το email σου:',
    zwei: 'Πάτησε «Αποστολή» στο email.', zweiDazu: 'Έτοιμο! Μόνο τώρα η υπαναχώρησή σου στέλνεται σε εμάς.',
    hilfe: 'Δεν άνοιξε κανένα email; Τότε πάτησε εδώ.',
    h1: 'Αντίγραψε το έτοιμο κείμενο:', kopieren: 'Αντιγραφή κειμένου', kopiert: 'Αντιγράφηκε ✓',
    h2: 'Άνοιξε το email σου και γράψε ένα νέο μήνυμα προς:', h3: 'Επικόλλησε εκεί το κείμενο και πάτησε «Αποστολή».',
    zurueck: 'Έκανα λάθος, πίσω στη φόρμα',
  },
};

function widerrufEinrichten() {
  const form = document.getElementById('widerruf-form');
  if (!form) return;
  const stil = document.createElement('style');
  stil.textContent = `
  .w-weg { scroll-margin-top: 130px; border: 2px solid #c9b3ec; border-radius: 20px; padding: 20px; background: #fff; }
  .w-weg h3 { margin: 0 0 18px; }
  .w-schritt { display: flex; gap: 14px; margin: 0 0 22px; }
  .w-zahl { flex: none; width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: #7049b8; color: #fff; font-weight: 800; font-size: 1.25rem; }
  .w-schritt strong { display: block; font-size: 1.12rem; margin: 8px 0 10px; }
  .w-schritt p { margin: 10px 0 0; }
  .w-weg details { border-top: 1px solid #e2d6f5; padding-top: 14px; }
  .w-weg summary { cursor: pointer; font-weight: 700; }
  .w-weg details ol { padding-left: 22px; } .w-weg details li { margin: 12px 0; }
  .w-drin { margin: 0; } .w-weg textarea { width: 100%; margin: 8px 0 22px; background: #f8f4fe; font: inherit; padding: 12px; border: 1px solid #ddd0ea; border-radius: 12px; }
  #w-nachricht::placeholder { color: #8d86a0; opacity: 1; }
  .w-klein { border: 0; background: none; padding: 8px 0; font: inherit; color: #7049b8; text-decoration: underline; cursor: pointer; }`;
  document.head.append(stil);

  const w = () => WIDERRUF_TEXT[document.documentElement.lang] || WIDERRUF_TEXT.de;
  const hinweis = form.querySelector('[data-t="w-test"]'), vorab = document.querySelector('[data-t="w-p"]');
  let weg = null;
  // Eigenes Feld für eine Nachricht an uns. Bewusst freiwillig und ohne Frage nach dem Grund (den darf man beim Widerruf nicht abfragen)
  const nachricht = document.createElement('textarea'), schild = document.createElement('label');
  nachricht.id = 'w-nachricht'; nachricht.rows = 6; schild.htmlFor = 'w-nachricht';
  document.getElementById('w-text').after(schild, nachricht);
  const setzen = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
  const texte = () => { hinweis.hidden = !SHOP.testmodus; setzen(hinweis, w().test); setzen(vorab, w().vorab); setzen(schild, w().nachricht); nachricht.placeholder = w().nachrichtHilfe; if (weg) zeigen(); };

  function zeigen() {
    const x = w(), wert = (id) => document.getElementById(id).value.trim();
    const zeilen = [x.hiermit, '', `${x.nr}: ${wert('w-nr')}`];
    if (wert('w-text')) zeilen.push(`${x.artikel}: ${wert('w-text')}`);
    zeilen.push(`${x.name}: ${wert('w-name')}`, `${x.mail}: ${wert('w-mail')}`, `${x.zeit}: ${new Date().toLocaleString(document.documentElement.lang || 'de')}`);
    if (nachricht.value.trim()) zeilen.push('', `${x.meine}:`, nachricht.value.trim());
    const text = zeilen.join('\n');
    if (weg) weg.remove();
    weg = document.createElement('div');
    weg.className = 'w-weg';
    weg.innerHTML = `<h3>${x.titel}</h3>
      <p class="w-drin"><strong>${x.drin}</strong></p><textarea readonly></textarea>
      <div class="w-schritt"><span class="w-zahl">1</span><div><strong>${x.eins}</strong><a class="knopf" id="w-oeffnen">${x.knopf}</a><p>${x.einsDazu}</p></div></div>
      <div class="w-schritt"><span class="w-zahl">2</span><div><strong>${x.zwei}</strong><p>${x.zweiDazu}</p></div></div>
      <details><summary>${x.hilfe}</summary><ol>
        <li>${x.h1} <button type="button" class="knopf" id="w-kopieren">${x.kopieren}</button></li>
        <li>${x.h2}<br><strong>${WIDERRUF_AN}</strong></li><li>${x.h3}</li></ol></details>
      <button type="button" class="w-klein" id="w-zurueck">${x.zurueck}</button>`;
    weg.querySelector('#w-oeffnen').href = `mailto:${WIDERRUF_AN}?subject=${encodeURIComponent(`${x.betreff} ${wert('w-nr')}`)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;
    const feld = weg.querySelector('textarea'), hilfe = weg.querySelector('details');
    // Geht nach dem Drücken keine E-Mail auf, klappt die Hilfe von selbst auf
    weg.querySelector('#w-oeffnen').onclick = () => {
      let weggegangen = false;
      const merken = () => { weggegangen = true; };
      window.addEventListener('blur', merken, { once: true });
      setTimeout(() => {
        window.removeEventListener('blur', merken);
        if (!weggegangen && !document.hidden) { hilfe.open = true; hilfe.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      }, 2500);
    };
    feld.value = text; feld.rows = Math.min(14, zeilen.join('\n').split('\n').length + 1);
    weg.querySelector('#w-kopieren').onclick = async (k) => {
      try { await navigator.clipboard.writeText(text); } catch (f) { feld.select(); document.execCommand('copy'); }
      k.target.textContent = x.kopiert;
    };
    weg.querySelector('#w-zurueck').onclick = () => { weg.remove(); weg = null; form.hidden = false; };
    form.hidden = true;
    form.after(weg);
  }

  texte();
  new MutationObserver(texte).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    zeigen();
    weg.scrollIntoView({ block: 'start' });
  };
}
