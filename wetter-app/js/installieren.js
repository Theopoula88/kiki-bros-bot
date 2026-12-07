// =============================================================
// installieren.js – Knopf "📲 App installieren"
//  • Android / Laptop (Chrome, Edge): Der Browser bietet ein echtes
//    Installations-Fenster an ("beforeinstallprompt"). Ein Tipp genügt.
//  • iPhone / iPad: Apple erlaubt das nicht automatisch. Wir zeigen
//    stattdessen eine kurze Schritt-für-Schritt-Anleitung.
//  • Schon installiert? Dann bleibt der Knopf unsichtbar.
// =============================================================

const installKnopf = $("install-btn");
const installFenster = $("install-dialog");
let installAngebot = null;   // hier merken wir uns das Angebot des Browsers

const ua = navigator.userAgent;
const istIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const istAndroid = /Android/.test(ua);
const istSafari = istIOS && !/CriOS|FxiOS|EdgiOS|GSA/.test(ua);
// Läuft die App schon "installiert" (vom Startbildschirm geöffnet)?
const istInstalliert = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

// Das Teilen-Symbol von Apple (Quadrat mit Pfeil nach oben), damit man es wiedererkennt
const TEILEN_SYMBOL = `<svg viewBox="0 0 24 24" width="22" height="22" style="vertical-align:-5px" aria-label="${T("Teilen-Symbol", "Σύμβολο κοινοποίησης")}">
  <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="#2f6fb3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" fill="none" stroke="#2f6fb3" stroke-width="2" stroke-linecap="round"/></svg>`;

function anleitungIPhone() {
 if (IST_EL) return `<h2 id="install-titel">Εγκατάσταση στο iPhone</h2><ol class="anleitung">${istSafari ? "" : `<li><strong>Άνοιξέ το πρώτα στο Safari:</strong> Αντίγραψε τον σύνδεσμο και άνοιξέ τον στην εφαρμογή <strong>Safari</strong> (το εικονίδιο με την πυξίδα).</li>`}<li>Πάτα κάτω στη γραμμή το <strong>Κοινοποίηση</strong> ${TEILEN_SYMBOL}</li><li>Κύλησε λίγο προς τα κάτω και πάτα <strong>«Προσθήκη στην οθόνη Αφετηρίας»</strong> ➕</li><li>Πάτα πάνω δεξιά <strong>«Προσθήκη»</strong>.</li></ol><p>Έτοιμο! Το σύμβολο <img src="icon-192.png" alt="" class="anleitung-icon"> <strong>Kiki-Wetter</strong> είναι τώρα στην οθόνη Αφετηρίας. Άνοιγε την εφαρμογή πάντα από εκεί.</p>`;   return `<h2 id="install-titel">App auf dem iPhone installieren</h2>
    <ol class="anleitung">
      ${istSafari ? "" : `<li><strong>Erst in Safari öffnen:</strong> Kopiere den Link und öffne ihn in der App <strong>Safari</strong> (dem Kompass-Symbol).</li>`}
      <li>Tippe unten in der Leiste auf <strong>Teilen</strong> ${TEILEN_SYMBOL}</li>
      <li>Scrolle etwas nach unten und tippe auf <strong>„Zum Home-Bildschirm“</strong> ➕</li>
      <li>Tippe oben rechts auf <strong>„Hinzufügen“</strong>.</li>
    </ol>
    <p>Fertig! Jetzt ist das <img src="icon-192.png" alt="" class="anleitung-icon"> <strong>Kiki-Wetter</strong>-Symbol auf deinem Home-Bildschirm. Öffne die App ab jetzt immer über dieses Symbol.</p>`;
}
function anleitungAndroid() {
 if (IST_EL) return `<h2 id="install-titel">Εγκατάσταση σε κινητό Android</h2><ol class="anleitung"><li>Είσαι σε WhatsApp ή άλλη εφαρμογή; Πάτα πάνω δεξιά <strong>⋮</strong> και μετά <strong>«Άνοιγμα στο πρόγραμμα περιήγησης»</strong> (Chrome).</li><li>Στο Chrome πάτα πάνω δεξιά <strong>⋮</strong>.</li><li>Επίλεξε <strong>«Εγκατάσταση εφαρμογής»</strong> ή <strong>«Προσθήκη στην αρχική οθόνη»</strong>.</li><li>Επιβεβαίωσε με <strong>«Εγκατάσταση»</strong>.</li></ol><p>Έτοιμο! Το σύμβολο <img src="icon-192.png" alt="" class="anleitung-icon"> <strong>Kiki-Wetter</strong> είναι τώρα στην αρχική οθόνη.</p>`;   return `<h2 id="install-titel">App auf dem Android-Handy installieren</h2>
    <ol class="anleitung">
      <li>Bist du gerade in WhatsApp oder einer anderen App? Tippe oben rechts auf <strong>⋮</strong> und dann auf <strong>„Im Browser öffnen“</strong> (Chrome).</li>
      <li>Tippe in Chrome oben rechts auf <strong>⋮</strong>.</li>
      <li>Wähle <strong>„App installieren“</strong> oder <strong>„Zum Startbildschirm hinzufügen“</strong>.</li>
      <li>Bestätige mit <strong>„Installieren“</strong>.</li>
    </ol>
    <p>Fertig! Das <img src="icon-192.png" alt="" class="anleitung-icon"> <strong>Kiki-Wetter</strong>-Symbol ist jetzt auf deinem Startbildschirm.</p>`;
}

function zeigeAnleitung(html) {
  $("install-inhalt").innerHTML = html;
  installFenster.showModal();
}
$("install-schliessen").onclick = () => installFenster.close();
installFenster.addEventListener("click", (e) => { if (e.target === installFenster) installFenster.close(); }); // Klick daneben schließt

// 1. Chrome/Edge melden: "Diese Seite kann installiert werden"
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();          // nicht sofort von selbst anzeigen – erst wenn man auf unseren Knopf tippt
  installAngebot = e;
  installKnopf.hidden = false;
});

// 2. Klick auf den Knopf
installKnopf.onclick = async () => {
  if (installAngebot) {
    installAngebot.prompt();                       // echtes Installations-Fenster des Browsers
    const { outcome } = await installAngebot.userChoice;
    if (outcome === "accepted") installKnopf.hidden = true;
    installAngebot = null;
  } else if (istIOS) {
    zeigeAnleitung(anleitungIPhone());
  } else {
    zeigeAnleitung(anleitungAndroid());
  }
};

// 3. Nach erfolgreicher Installation den Knopf verstecken
addEventListener("appinstalled", () => { installKnopf.hidden = true; });

// 4. Auf iPhone und Android den Knopf gleich zeigen (dort gibt es ja die Anleitung),
//    aber nur, wenn die App nicht schon installiert ist.
if (!istInstalliert && (istIOS || istAndroid)) installKnopf.hidden = false;
