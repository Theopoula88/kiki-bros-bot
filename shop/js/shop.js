/* =====================================================================
   kiki.bros.bot, Shop-Logik
   - baut Kopf- und Fußzeile auf jeder Seite ein (nur EINE Stelle pflegen)
   - verwaltet den Warenkorb im Browser (localStorage, kein Server nötig)
   - zeichnet Kacheln, Produkte, Warenkorb und Test-Kasse
   ===================================================================== */

const SPEICHER = 'kikiWarenkorb';
const euro = (n) => n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
const steuerText = () => SHOP.kleinunternehmer
  ? 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.'
  : 'inkl. gesetzl. MwSt.';
// Schützt vor kaputtem HTML, wenn Texte Sonderzeichen enthalten
// Rundes Kopf-Bild der Kachel, sonst das Icon
const katBild = (k) => (k.bild ? `<img src="${k.bild}" alt="">` : k.icon);
// Bild einer Ware: eigenes Foto, sonst Bild der Kachel, sonst Icon
function produktBild(p) {
  const kat = KATEGORIEN.find((k) => k.id === p.kat) || {};
  if (p.bild) return `<img src="${p.bild}" alt="">`;
  const k = typeof MOTIVE !== 'undefined' && MOTIVE.find((m) => m.id === p.kopf);
  if (k) return `<img class="kopf" src="${k.bild}" alt="">`;
  if (kat.bild) return `<img class="kopf" src="${kat.bild}" alt="">`;
  return p.icon || kat.icon || '🍬';
}
const sicher = (t) => String(t).replace(/[&<>"']/g, (z) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[z]));

/* ---------- Warenkorb ---------- */
function korbLesen() {
  try { return JSON.parse(localStorage.getItem(SPEICHER)) || []; } catch { return []; }
}
function korbSpeichern(korb) {
  localStorage.setItem(SPEICHER, JSON.stringify(korb));
  korbZahlZeigen(true);
}
// Schlüssel einer Korb-Zeile: gleicher Gutschein mit anderem Motiv = eigene Zeile
const zeilenSchluessel = (z) => z.id + '|' + (z.motiv || '');
const motivVon = (id) => (typeof MOTIVE !== 'undefined' ? MOTIVE.find((m) => m.id === id) : null);
// Motive eines Produkts: true = alle, Liste = nur diese
const motiveFuer = (p) => (p.motive === true ? MOTIVE : (p.motive || []).map(motivVon).filter(Boolean));

function inDenKorb(id, motiv) {
  const korb = korbLesen();
  const neu = motiv ? { id, motiv, menge: 1 } : { id, menge: 1 };
  const zeile = korb.find((z) => zeilenSchluessel(z) === zeilenSchluessel(neu));
  if (zeile) zeile.menge += 1; else korb.push(neu);
  korbSpeichern(korb);
  const p = PRODUKTE.find((x) => x.id === id);
  const m = motivVon(motiv);
  toast(`🍭 „${p.name}“${m ? ` mit ${m.name}` : ''} ist in den Korb gehüpft!`);
}
function mengeAendern(schluessel, plus) {
  let korb = korbLesen();
  const zeile = korb.find((z) => zeilenSchluessel(z) === schluessel);
  if (!zeile) return;
  zeile.menge += plus;
  if (zeile.menge < 1) korb = korb.filter((z) => zeilenSchluessel(z) !== schluessel);
  korbSpeichern(korb);
  warenkorbZeichnen();
}
function korbPositionen() {
  // Verknüpft Korb-Einträge mit den Produktdaten (unbekannte werden übersprungen)
  return korbLesen()
    .map((z) => ({ ...z, produkt: PRODUKTE.find((p) => p.id === z.id) }))
    .filter((z) => z.produkt && !z.produkt.bald);
}
function korbSumme() {
  return korbPositionen().reduce((s, z) => s + z.produkt.preis * z.menge, 0);
}
// Liegt etwas Genähtes (echte Ware) im Korb? Dann braucht es Adresse + Versand.
const hatVersandware = () => korbPositionen().some((z) => z.produkt.versand);
const hatDigitales = () => korbPositionen().some((z) => !z.produkt.versand);
function versandKosten() {
  if (!hatVersandware()) return 0;
  if (SHOP.versandfreiAb && korbSumme() >= SHOP.versandfreiAb) return 0;
  return SHOP.versandkosten;
}
const gesamtSumme = () => korbSumme() + versandKosten();
function versandText() {
  if (!hatVersandware()) return '0,00 € (digital)';
  return versandKosten() === 0 ? 'gratis 🎉' : euro(versandKosten());
}
function korbZahlZeigen(huepfen) {
  const el = document.querySelector('.korb-zahl');
  if (!el) return;
  const anzahl = korbLesen().reduce((s, z) => s + z.menge, 0);
  el.textContent = anzahl;
  el.hidden = anzahl === 0;
  if (huepfen) { el.classList.remove('huepf'); void el.offsetWidth; el.classList.add('huepf'); }
}

/* ---------- Kleine Meldung unten ---------- */
function toast(text) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = text;
  el.classList.add('zeigen');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('zeigen'), 2400);
}

/* ---------- Kopf- und Fußzeile ---------- */
function rahmenEinbauen() {
  const seite = document.body.dataset.seite;
  const aktiv = (s) => (s === seite ? ' aria-current="page"' : '');
  const kopf = `
    ${SHOP.testmodus ? '<div class="testband">🧪 Testmodus, hier wird noch nichts wirklich verkauft</div>' : ''}
    <header class="kopf">
      <div class="innen">
        <a class="logo" href="index.html"><span>🍭</span> kiki.bros.bot</a>
        <nav class="navi" aria-label="Hauptmenü">
          <a href="index.html#shop"${aktiv('start')}>Shop</a>
          <a class="nur-gross" href="index.html#familie">Über uns</a>
          <a class="korb-knopf" href="warenkorb.html"${aktiv('warenkorb')} aria-label="Warenkorb">🛒 Korb<span class="korb-zahl" hidden>0</span></a>
        </nav>
      </div>
    </header>`;
  const fuss = `
    <footer class="fuss">
      <div class="innen">
        <div>
          <h4>🍭 kiki.bros.bot</h4>
          <p class="klein-grau">Familienbetrieb: Genähtes, digitale Spiele, Planer und kleine Glücksmomente, gemacht mit viel Liebe von Kiki, Joti, Mick, Biskoti, Joanna, Alfi, Percy und Tea.</p>
          <a href="${SHOP.instagram}" target="_blank" rel="noopener">📸 Folge uns auf Instagram</a>
        </div>
        <div>
          <h4>Shop</h4>
          <ul>
            <li><a href="index.html#shop">Alle Kacheln</a></li>
            <li><a href="warenkorb.html">Warenkorb</a></li>
            <li><a href="index.html#familie">Über uns</a></li>
          </ul>
        </div>
        <div>
          <h4>Rechtliches</h4>
          <ul>
            <li><a href="impressum.html">Impressum</a></li>
            <li><a href="datenschutz.html">Datenschutz</a></li>
            <li><a href="agb.html">AGB</a></li>
            <li><a href="widerruf.html">Widerrufsbelehrung</a></li>
          </ul>
          <a class="widerruf-knopf" href="widerruf.html#widerrufen">↩️ Vertrag widerrufen</a>
        </div>
        <p class="unterzeile">© ${new Date().getFullYear()} kiki.bros.bot · mit 💜 gebacken</p>
      </div>
    </footer>`;
  document.body.insertAdjacentHTML('afterbegin', kopf);
  document.body.insertAdjacentHTML('beforeend', fuss);
  korbZahlZeigen(false);
}

/* ---------- Startseite: die 9 Kacheln ---------- */
function kachelnZeichnen() {
  const ziel = document.getElementById('kacheln');
  if (!ziel) return;
  ziel.innerHTML = KATEGORIEN.map((k) => {
    const anzahl = PRODUKTE.filter((p) => p.kat === k.id).length;
    return `
      <a class="kachel farbe-${k.farbe}${anzahl ? '' : ' leer'}" href="kategorie.html?kat=${k.id}">
        <span class="anzahl">${anzahl ? anzahl + ' 🍬' : 'bald'}</span>
        <span class="icon" aria-hidden="true">${katBild(k)}</span>
        <h3>${sicher(k.titel)}</h3>
        <p>${sicher(k.text)}</p>
      </a>`;
  }).join('');
}

/* ---------- Kategorieseite ---------- */
function kategorieZeichnen() {
  const ziel = document.getElementById('kategorie');
  if (!ziel) return;
  const id = new URLSearchParams(location.search).get('kat');
  const kat = KATEGORIEN.find((k) => k.id === id);
  if (!kat) { location.href = 'index.html#shop'; return; }
  document.title = `${kat.titel}, kiki.bros.bot`;
  const waren = PRODUKTE.filter((p) => p.kat === kat.id);

  const karten = waren.map((p) => {
    const gratis = p.preis === 0;
    let knopf;
    if (p.bald) knopf = '<button class="knopf klein" disabled>Bald erhältlich</button>';
    else if (gratis) knopf = p.vorschau ? `<a class="knopf klein" href="${p.vorschau}">Kostenlos öffnen</a>` : '';
    else knopf = `<button class="knopf klein" data-kaufen="${p.id}">In den Korb 🛒</button>`;
    const mot = motiveFuer(p);
    const motivKnoepfe = mot.length && !p.bald ? `
        <div class="motive" role="radiogroup" aria-label="Motiv aussuchen">
          <span class="motive-titel">Such dir ein Motiv aus:</span>
          ${mot.map((m, i) => `<button type="button" class="motiv" role="radio" aria-checked="${i === 0}" data-motiv="${m.id}" title="${sicher(m.name)}">
            <img src="${m.bild}" alt="${sicher(m.name)}" loading="lazy"></button>`).join('')}
          <span class="motiv-name">Motiv: <strong>${sicher(mot[0].name)}</strong></span>
        </div>` : '';
    const vorschau = p.vorschau && !gratis ? `<a class="knopf zart klein" href="${p.vorschau}" target="_blank" rel="noopener">Ansehen 👀</a>` : '';
    return `
      <article class="produkt">
        ${p.bald ? '<span class="etikett">Bald da</span>' : ''}${gratis ? '<span class="etikett gratis">Geschenk</span>' : ''}
        <div class="bild" aria-hidden="true">${mot.length ? `<img class="kopf" src="${mot[0].bild}" alt="">` : produktBild(p)}</div>
        <h3>${sicher(p.name)}</h3>
        <p>${sicher(p.text)}</p>${motivKnoepfe}
        <div><span class="preis">${gratis ? 'Gratis' : euro(p.preis)}</span><br>
          <span class="steuer">${gratis ? '' : steuerText() + (p.versand ? ' Zzgl. Versand, handgemacht.' : ' Digitaler Artikel, kein Versand.')}</span></div>
        <div class="aktionen">${knopf}${vorschau}</div>
      </article>`;
  }).join('');

  ziel.innerHTML = `
    <a class="zurueck" href="index.html#shop">← zurück zu allen Kacheln</a>
    <div class="kat-kopf farbe-${kat.farbe}">
      <div class="icon" aria-hidden="true">${katBild(kat)}</div>
      <h1>${sicher(kat.titel)}</h1>
      <p>${sicher(kat.text)}</p>
    </div>
    ${waren.length ? `<div class="produkte">${karten}</div>` : `
      <div class="leer-hinweis">
        <span class="gross">🧁</span>
        <strong>Hier wird gerade gebacken!</strong><br>
        Bald gibt es in dieser Kachel etwas Süßes. Schau auf
        <a href="${SHOP.instagram}" target="_blank" rel="noopener">Instagram</a> vorbei, dort erfährst du es zuerst.
      </div>`}`;

  ziel.addEventListener('click', (e) => {
    // Motiv-Knopf angetippt: auswählen und groß zeigen
    const mk = e.target.closest('[data-motiv]');
    if (mk) {
      const karte = mk.closest('.produkt');
      karte.querySelectorAll('[data-motiv]').forEach((x) => x.setAttribute('aria-checked', x === mk));
      const m = motivVon(mk.dataset.motiv);
      karte.querySelector('.bild img').src = m.bild;
      karte.querySelector('.motiv-name strong').textContent = m.name;
      return;
    }
    const b = e.target.closest('[data-kaufen]');
    if (b) {
      const gewaehlt = b.closest('.produkt').querySelector('[data-motiv][aria-checked="true"]');
      inDenKorb(b.dataset.kaufen, gewaehlt ? gewaehlt.dataset.motiv : undefined);
    }
  });
}

/* ---------- Warenkorb & Test-Kasse ---------- */
function warenkorbZeichnen() {
  const ziel = document.getElementById('warenkorb');
  if (!ziel) return;
  const pos = korbPositionen();
  const schritte = (n) => `
    <div class="schritte">
      ${['1 · Korb', '2 · Kasse', '3 · Fertig'].map((t, i) => `<span class="schritt${i + 1 === n ? ' aktiv' : ''}">${t}</span>`).join('')}
    </div>`;

  if (!pos.length) {
    ziel.innerHTML = `${schritte(1)}
      <div class="leer-hinweis"><span class="gross">🛒</span>
        <strong>Dein Korb ist noch leer.</strong><br>Such dir in den Kacheln etwas Süßes aus!<br><br>
        <a class="knopf" href="index.html#shop">Zum Shop 🍭</a></div>`;
    return;
  }

  const zeilen = pos.map((z) => `
    <div class="korb-zeile">
      <div class="mini" aria-hidden="true">${motivVon(z.motiv) ? `<img src="${motivVon(z.motiv).bild}" alt="">` : produktBild(z.produkt)}</div>
      <div><strong>${sicher(z.produkt.name)}</strong>${motivVon(z.motiv) ? `<br><span class="klein-grau">Motiv: ${sicher(motivVon(z.motiv).name)}</span>` : ''}<br><span class="klein-grau">${euro(z.produkt.preis)} pro Stück · ${z.produkt.versand ? '📦 Versand' : '💾 Download'}</span></div>
      <div class="menge">
        <button data-menge="-1" data-id="${zeilenSchluessel(z)}" aria-label="Eins weniger">−</button>
        <span>${z.menge}</span>
        <button data-menge="1" data-id="${zeilenSchluessel(z)}" aria-label="Eins mehr">+</button>
      </div>
      <strong class="zeilen-preis">${euro(z.produkt.preis * z.menge)}</strong>
    </div>`).join('');

  ziel.innerHTML = `${schritte(1)}
    <div class="korb-layout">
      <div class="karte"><h2>Dein Warenkorb 🛒</h2>${zeilen}</div>
      <div class="karte">
        <h3>Zusammenfassung</h3>
        <div class="summe-zeile"><span>Zwischensumme</span><span>${euro(korbSumme())}</span></div>
        <div class="summe-zeile"><span>Versand</span><span>${versandText()}</span></div>
        <div class="summe-zeile gesamt"><span>Gesamt</span><span>${euro(gesamtSumme())}</span></div>
        ${hatVersandware() && SHOP.versandfreiAb ? `<p class="klein-grau">📦 Ab ${euro(SHOP.versandfreiAb)} versandkostenfrei (nur Deutschland)</p>` : ''}
        <p class="klein-grau">${steuerText()}</p>
        <button class="knopf" style="width:100%" id="zur-kasse">Zur Kasse 💖</button>
      </div>
    </div>`;

  ziel.onclick = (e) => {
    const b = e.target.closest('[data-menge]');
    if (b) mengeAendern(b.dataset.id, Number(b.dataset.menge));
    if (e.target.id === 'zur-kasse') kasseZeichnen();
  };

  function kasseZeichnen() {
    const liste = korbPositionen().map((z) => `<div class="summe-zeile"><span>${z.menge}× ${sicher(z.produkt.name)}${motivVon(z.motiv) ? `, ${sicher(motivVon(z.motiv).name)}` : ''}</span><span>${euro(z.produkt.preis * z.menge)}</span></div>`).join('');
    ziel.innerHTML = `${schritte(2)}
      <form class="korb-layout formular" id="kasse" novalidate>
        <div class="karte">
          <h2>Deine Angaben 💌</h2>
          ${SHOP.testmodus ? '<div class="hinweis-box rosa">🧪 <strong>Testmodus:</strong> Bitte nur erfundene Testdaten eingeben (z. B. „Test Person“, test@example.com). Nichts wird gespeichert oder verschickt.</div>' : ''}
          <label for="vorname">Vorname *</label>
          <input type="text" id="vorname" required autocomplete="given-name">
          <label for="nachname">Nachname *</label>
          <input type="text" id="nachname" required autocomplete="family-name">
          <label for="mail">E-Mail-Adresse * <span class="klein-grau">(${hatDigitales() ? 'dorthin kommt dein Download-Link' : 'für die Bestellbestätigung'})</span></label>
          <input type="email" id="mail" required autocomplete="email">
          ${hatVersandware() ? `
          <h3 style="margin-top:1.4rem">📦 Lieferadresse</h3>
          <label for="strasse">Straße und Hausnummer *</label>
          <input type="text" id="strasse" required autocomplete="street-address">
          <label for="plz">PLZ und Ort *</label>
          <input type="text" id="plz" required autocomplete="postal-code">
          <p class="klein-grau">Wir versenden zurzeit nur innerhalb Deutschlands.</p>` : ''}

          <label>Bezahlart</label>
          <div class="zahlarten">
            <label class="zahlart"><input type="radio" name="zahlart" value="paypal" checked> 🅿️ PayPal</label>
            <label class="zahlart"><input type="radio" name="zahlart" value="karte"> 💳 Kredit-/Debitkarte</label>
            <label class="zahlart"><input type="radio" name="zahlart" value="klarna"> 🛍️ Klarna</label>
          </div>
          ${SHOP.testmodus ? `
            <div class="testkarte" aria-label="Beispiel einer Testkarte">
              <span class="stempel">TESTKARTE</span>
              <div class="chip"></div>
              <div class="nummer">4242 4242 4242 4242</div>
              <div class="unten"><span>Kiki Testmaus</span><span>12/34</span></div>
            </div>
            <p class="klein-grau" style="text-align:center">So sieht später eine Testkarte aus. Im Testmodus wird <strong>nichts</strong> abgebucht, die echte Zahlung übernimmt später ein Zahlungsanbieter (z. B. Stripe oder PayPal).</p>` : ''}
        </div>
        <div class="karte">
          <h3>Deine Bestellung</h3>
          ${liste}
          <div class="summe-zeile"><span>Versand</span><span>${versandText()}</span></div>
          <div class="summe-zeile gesamt"><span>Gesamt</span><span>${euro(gesamtSumme())}</span></div>
          <p class="klein-grau">${steuerText()}</p>

          <label class="haken"><input type="checkbox" id="agb" required>
            <span>Ich habe die <a href="agb.html" target="_blank">AGB</a> und die <a href="datenschutz.html" target="_blank">Datenschutzerklärung</a> gelesen und bin einverstanden. *</span></label>
          ${hatDigitales() ? `<label class="haken"><input type="checkbox" id="digital" required>
            <span>Für die digitalen Artikel: Ich stimme ausdrücklich zu, dass ihr vor Ablauf der Widerrufsfrist mit der Ausführung des Vertrags beginnt (Bereitstellung des Downloads). Mir ist bekannt, dass ich dadurch mein <a href="widerruf.html" target="_blank">Widerrufsrecht</a> für diese Artikel verliere. *</span></label>` : ''}
          ${hatVersandware() ? '<p class="klein-grau">📦 Für genähte Artikel gilt das 14-tägige Widerrufsrecht ab Erhalt der Ware.</p>' : ''}

          <button class="knopf" style="width:100%" type="submit">${SHOP.testmodus ? 'Testweise zahlungspflichtig bestellen' : 'Zahlungspflichtig bestellen'}</button>
          <p class="klein-grau">* Pflichtfeld</p>
          <button class="knopf zart klein" type="button" id="zurueck-korb">← zurück zum Korb</button>
        </div>
      </form>`;
    document.getElementById('zurueck-korb').onclick = () => warenkorbZeichnen();
    document.getElementById('kasse').onsubmit = (e) => {
      e.preventDefault();
      const form = e.target;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      // Testmodus: nichts wird gesendet, Korb leeren und Danke zeigen
      const nummer = 'KBB-' + Date.now().toString().slice(-6);
      localStorage.removeItem(SPEICHER);
      korbZahlZeigen(false);
      ziel.innerHTML = `${schritte(3)}
        <div class="karte danke">
          <div class="gross">🎉</div>
          <h2>Juhuu, danke für deine Testbestellung!</h2>
          <p>Bestellnummer: <strong>${nummer}</strong></p>
          <p>Im echten Shop käme jetzt eine E-Mail mit deinem Download-Link.<br>
          ${SHOP.testmodus ? '<strong>Testmodus:</strong> Es wurde nichts bezahlt und nichts verschickt.' : ''}</p>
          <a class="knopf" href="index.html#shop">Weiter stöbern 🍭</a>
        </div>`;
      konfetti();
      scrollTo({ top: 0, behavior: 'smooth' });
    };
    scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function konfetti() {
  const teile = ['🍭', '💜', '✨', '🍬', '💙', '🌸'];
  for (let i = 0; i < 30; i++) {
    const s = document.createElement('span');
    s.className = 'konfetti';
    s.textContent = teile[i % teile.length];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDuration = 2 + Math.random() * 2.5 + 's';
    s.style.animationDelay = Math.random() * .6 + 's';
    document.body.append(s);
    setTimeout(() => s.remove(), 5500);
  }
}

/* ---------- Widerrufsformular (Widerrufsbutton) ---------- */
function widerrufEinrichten() {
  const form = document.getElementById('widerruf-form');
  if (!form) return;
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    form.innerHTML = `<div class="hinweis-box rosa">✅ <strong>Widerruf erhalten.</strong> ${SHOP.testmodus
      ? 'Testmodus: Es wurde nichts verschickt. Später bekommst du hier sofort eine Eingangsbestätigung per E-Mail.'
      : 'Du erhältst gleich eine Eingangsbestätigung per E-Mail.'}</div>`;
  };
}

/* ---------- Start ---------- */
document.addEventListener('DOMContentLoaded', () => {
  rahmenEinbauen();
  kachelnZeichnen();
  kategorieZeichnen();
  warenkorbZeichnen();
  widerrufEinrichten();
});
// Korb-Zahl aktualisieren, wenn in einem anderen Tab etwas geändert wurde
addEventListener('storage', () => korbZahlZeigen(false));
