/* =====================================================================
   kiki.bros.bot, Shop-Logik
   - baut Kopf- und Fußzeile auf jeder Seite ein (nur EINE Stelle pflegen)
   - verwaltet den Warenkorb im Browser (localStorage, kein Server nötig)
   - zeichnet Kacheln, Produkte, Warenkorb und Test-Kasse
   ===================================================================== */

const SPEICHER = 'kikiWarenkorb';
const ORTE = { de: 'de-DE', en: 'en-IE', el: 'el-GR' };
const euro = (n) => n.toLocaleString(ORTE[SPRACHE] || 'de-DE', { style: 'currency', currency: 'EUR' });
const steuerText = () => t(SHOP.kleinunternehmer ? 'steuerKlein' : 'steuerMwst');
// Schützt vor kaputtem HTML, wenn Texte Sonderzeichen enthalten
// Rundes Kopf-Bild der Kachel, sonst das Icon
const katBild = (k) => (k.bild ? `<img src="${k.bild}" alt="">` : k.icon);
// Bild einer Ware: eigenes Foto, sonst Bild der Kachel, sonst Icon
function produktBild(p) {
  const kat = KATEGORIEN.find((k) => k.id === p.kat) || {};
  if (p.bild) return `<img src="${p.bild}" alt="">`;
  if (p.kopfBild) return `<img class="kopf" src="${p.kopfBild}" alt="">`; // eigener runder Kopf (z. B. Tante Joanna Hampelmann)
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
  toast(t('toast', produktName(p), m ? motivName(m) : ''));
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
  if (!hatVersandware()) return `${euro(0)} (${t('digital')})`;
  return versandKosten() === 0 ? t('versandGratis') : euro(versandKosten());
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
  // Hauptbereich bekommt ein Sprungziel für „Zum Inhalt springen“
  const haupt = document.querySelector('main');
  if (haupt && !haupt.id) haupt.id = 'inhalt';
  const kopf = `
    <a class="sprunglink" href="#${haupt ? haupt.id : 'inhalt'}">${t('sprunglink')}</a>
    ${SHOP.testmodus ? `<div class="testband">${t('testband')}</div>` : ''}
    <header class="kopf">
      <div class="innen">
        <a class="logo" href="../index.html"><span>🍭</span> kiki.bros.bot</a>
        <nav class="navi" aria-label="${t('hauptmenue')}">
          <a href="index.html#shop"${aktiv('start')}>${t('shop')}</a>
          <a class="nur-gross" href="index.html#familie">${t('ueberUns')}</a>
          <a class="korb-knopf" href="warenkorb.html"${aktiv('warenkorb')} aria-label="${t('warenkorb')}">🛒 ${t('korb')}<span class="korb-zahl" hidden>0</span></a>
          ${'speechSynthesis' in window ? `<button type="button" class="vorlese-knopf" aria-pressed="false" aria-label="${t('vorlesen')}" title="${t('vorlesenTipp')}"><span aria-hidden="true">🔊</span></button>` : ''}
          <div class="sprachen" role="group" aria-label="${t('sprachwahl')}">
            ${SPRACHEN.map((s) => `<button type="button" data-sprache="${s.id}" lang="${s.id}" aria-label="${s.name}" title="${s.name}" aria-pressed="${s.id === SPRACHE}">${FAHNEN[s.id]}</button>`).join('')}
          </div>
        </nav>
      </div>
    </header>`;
  const fuss = `
    <footer class="fuss">
      <div class="innen">
        <div>
          <h4>🍭 kiki.bros.bot</h4>
          <p class="klein-grau">${t('fussText')}</p>
          <a href="${SHOP.instagram}" target="_blank" rel="noopener">${t('insta')}</a>
        </div>
        <div>
          <h4>${t('shop')}</h4>
          <ul>
            <li><a href="index.html#shop">${t('alleKacheln')}</a></li>
            <li><a href="warenkorb.html">${t('warenkorb')}</a></li>
            <li><a href="index.html#familie">${t('ueberUns')}</a></li>
          </ul>
        </div>
        <div>
          <h4>${t('rechtliches')}</h4>
          <ul>
            <li><a href="impressum.html">${t('impressum')}</a></li>
            <li><a href="datenschutz.html">${t('datenschutz')}</a></li>
            <li><a href="agb.html">${t('agb')}</a></li>
            <li><a href="widerruf.html">${t('widerrufsbelehrung')}</a></li>
          </ul>
          <a class="widerruf-knopf" href="widerruf.html#widerrufen">${t('widerrufKnopf')}</a>
        </div>
        <p class="unterzeile">© ${new Date().getFullYear()} kiki.bros.bot · ${t('gebacken')}</p>
      </div>
    </footer>`;
  document.body.insertAdjacentHTML('afterbegin', kopf);
  document.body.insertAdjacentHTML('beforeend', fuss);
  korbZahlZeigen(false);
  const vk = document.querySelector('.vorlese-knopf');
  if (vk) vk.addEventListener('click', () => vorlesenUmschalten(vk));
  document.querySelector('.sprachen').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sprache]');
    if (b && b.dataset.sprache !== SPRACHE) spracheWaehlen(b.dataset.sprache);
  });
}

/* ---------- Vorlesen ----------
   Nutzt die eingebaute Vorlesestimme des Browsers (kostenlos, kein Zugangsschlüssel).
   Liest den Abschnitt, der gerade zu sehen ist (mit Bildbeschreibungen), oder, falls Text markiert ist, nur die Markierung. */
const STIMM_SPRACHE = { de: 'de-DE', en: 'en-GB', el: 'el-GR' };
function vorleseStimme() {
  const stimmen = speechSynthesis.getVoices();
  return stimmen.find((v) => v.lang.toLowerCase().replace('_', '-') === STIMM_SPRACHE[SPRACHE].toLowerCase())
    || stimmen.find((v) => v.lang.toLowerCase().startsWith(SPRACHE)) || null;
}
function vorleseKnopfZeigen(knopf, aktiv) {
  knopf.setAttribute('aria-pressed', aktiv);
  knopf.setAttribute('aria-label', t(aktiv ? 'vorlesenStopp' : 'vorlesen'));
  knopf.querySelector('span').textContent = aktiv ? '⏹️' : '🔊';
}
// Ohne Markierung wird nur der Abschnitt gelesen, der gerade am meisten auf dem Bildschirm zu sehen ist
function sichtbarerAbschnitt() {
  const teile = [...document.querySelector('main').children].filter((el) => el.innerText.trim());
  const oben = document.querySelector('header')?.getBoundingClientRect().bottom || 0;
  let bester = teile[0], besterAnteil = -1;
  for (const el of teile) {
    const r = el.getBoundingClientRect();
    const sichtbar = Math.min(r.bottom, innerHeight) - Math.max(r.top, oben);
    if (sichtbar > besterAnteil) { bester = el; besterAnteil = sichtbar; }
  }
  return bester;
}
// Text des Abschnitts, dazu die Bildbeschreibungen (alt-Text), damit auch die Bilder „vorgelesen“ werden
function abschnittText(el) {
  let text = el.innerText;
  el.querySelectorAll('img[alt]').forEach((img) => {
    const alt = img.alt.trim();
    if (!alt || img.closest('[aria-hidden="true"]')) return;
    const titel = img.closest('figure')?.querySelector('figcaption')?.innerText.trim();
    text = titel && text.includes(titel) ? text.replace(titel, `${titel}\n${alt}.`) : `${text}\n${alt}.`;
  });
  return text;
}
function vorlesenUmschalten(knopf) {
  if (speechSynthesis.speaking || speechSynthesis.pending) {
    speechSynthesis.cancel();
    vorleseKnopfZeigen(knopf, false);
    return;
  }
  const stimme = vorleseStimme();
  if (!stimme && speechSynthesis.getVoices().length) { toast(t('keineStimme')); return; }
  const markiert = String(getSelection()).trim();
  const text = markiert || abschnittText(sichtbarerAbschnitt());
  // Emojis weglassen und in kurze Stücke teilen (lange Texte bricht manche Stimme sonst ab)
  const stuecke = text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '')
    .split(/\n+|(?<=[.!?;])\s+/).map((x) => x.trim()).filter((x) => x.length > 1);
  if (!stuecke.length) return;
  stuecke.forEach((stueck, i) => {
    const u = new SpeechSynthesisUtterance(stueck);
    u.lang = STIMM_SPRACHE[SPRACHE];
    if (stimme) u.voice = stimme;
    u.rate = 0.95;
    if (i === stuecke.length - 1) u.onend = u.onerror = () => vorleseKnopfZeigen(knopf, false);
    speechSynthesis.speak(u);
  });
  vorleseKnopfZeigen(knopf, true);
  // Kommt nach 2 Sekunden kein Ton (keine Stimme auf dem Gerät), freundlich Bescheid geben
  setTimeout(() => {
    if (!speechSynthesis.speaking && !speechSynthesis.pending) { vorleseKnopfZeigen(knopf, false); toast(t('keineStimme')); }
  }, 2000);
}
// Beim Verlassen der Seite das Vorlesen beenden
addEventListener('pagehide', () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); });

/* ---------- Startseite: die Kacheln ---------- */
function kachelnZeichnen() {
  const ziel = document.getElementById('kacheln');
  if (!ziel) return;
  ziel.innerHTML = KATEGORIEN.map((k) => {
    const anzahl = PRODUKTE.filter((p) => p.kat === k.id).length + (k.extra || 0);
    return `
      <a class="kachel farbe-${k.farbe}${anzahl ? '' : ' leer'}" href="kategorie.html?kat=${k.id}">
        <span class="anzahl">${anzahl ? anzahl + ' 🍬' : t('bald')}</span>
        <span class="icon" aria-hidden="true">${katBild(k)}</span>
        <h3>${sicher(katTitel(k))}</h3>
        <p>${sicher(katText(k))}</p>
      </a>`;
  }).join('');
}

/* ---------- Kategorieseite ---------- */
// Halbe Kachel für ein Set (z. B. alle 3 Biskoti-Figuren zum Sonderpreis)
function setKachel(p) {
  const teile = (p.set || []).map((id) => PRODUKTE.find((x) => x.id === id)).filter(Boolean);
  const einzeln = teile.reduce((s, x) => s + x.preis, 0);
  const koepfe = teile.map((x) => `<span class="set-kopf">${produktBild(x)}</span>`).join('');
  return `
      <article class="produkt halb" id="${p.id}" data-produkt="${p.id}">
        <span class="etikett">${t('etikettSet')}</span>
        <div class="set-koepfe" aria-hidden="true">${koepfe}</div>
        <div class="set-text">
          <h3>${sicher(produktName(p))}</h3>
          <p>${sicher(produktText(p))}</p>
        </div>
        <div class="set-kasse">
          <span class="alt-preis">${t('statt', euro(einzeln))}</span>
          <span class="preis">${euro(p.preis)}</span>
          <span class="steuer">${steuerText() + t('keinVersand')}</span>
          <button class="knopf klein" data-kaufen="${p.id}">${t('alleInKorb')}</button>
        </div>
      </article>`;
}
function kategorieZeichnen() {
  const ziel = document.getElementById('kategorie');
  if (!ziel) return;
  const id = new URLSearchParams(location.search).get('kat');
  const kat = KATEGORIEN.find((k) => k.id === id);
  if (!kat) { location.href = 'index.html#shop'; return; }
  document.title = `${katTitel(kat)}, kiki.bros.bot`;
  const waren = PRODUKTE.filter((p) => p.kat === kat.id);

  const karten = waren.map((p) => {
    if (p.halb) return setKachel(p);
    const gratis = p.preis === 0;
    let knopf;
    if (p.bald) knopf = `<button class="knopf klein" disabled>${t('baldErhaeltlich')}</button>`;
    else if (gratis) knopf = p.vorschau ? (/\.pdf$/i.test(p.vorschau)   // PDF zum Ausdrucken: neuer Tab, Knopf sagt auch „herunterladen“
      ? `<a class="knopf klein" href="${p.vorschau}" target="_blank" rel="noopener">${t('kostenlosLaden')}</a>`
      : `<a class="knopf klein" href="${p.vorschau}">${t(p.herunterladen ? 'kostenlosLaden' : 'kostenlosOeffnen')}</a>`) : '';
    else knopf = `<button class="knopf klein" data-kaufen="${p.id}">${t('inDenKorb')}</button>`;
    const mot = motiveFuer(p);
    const motivKnoepfe = mot.length && !p.bald ? `
        <div class="motive" role="group" aria-label="${t('motivAussuchen')}">
          <span class="motive-titel">${t('motivTitel')}</span>
          ${mot.map((m, i) => `<button type="button" class="motiv" aria-pressed="${i === 0}" data-motiv="${m.id}" title="${sicher(motivName(m))}">
            <img src="${m.bild}" alt="${sicher(motivName(m))}" loading="lazy"></button>`).join('')}
          <span class="motiv-name">${t('motiv')}: <strong>${sicher(motivName(mot[0]))}</strong></span>
        </div>` : '';
    // Gibt es eine eigene Seite je Motiv (Finanzplaner), zeigt „Ansehen“ die Seite des ersten Motivs
    const vorschauLink = (p.vorschauJeMotiv && mot.length && p.vorschauJeMotiv[mot[0].id]) || p.vorschau;
    const vorschau = p.vorschau && !gratis ? `<a class="knopf zart klein" data-vorschau href="${vorschauLink}" target="_blank" rel="noopener">${t('ansehen')}</a>` : '';
    return `
      <article class="produkt" id="${p.id}" data-produkt="${p.id}">
        ${p.bald ? `<span class="etikett">${t('etikettBald')}</span>` : ''}${gratis ? `<span class="etikett gratis">${t('etikettGeschenk')}</span>` : ''}
        <div class="bild" aria-hidden="true">${mot.length ? `<img class="kopf" src="${mot[0].bild}" alt="">` : produktBild(p)}</div>
        <h3>${sicher(produktName(p))}</h3>
        <p>${sicher(produktText(p))}</p>${motivKnoepfe}
        <div><span class="preis">${gratis ? t('gratis') : euro(p.preis)}</span><br>
          <span class="steuer">${gratis ? '' : steuerText() + t(p.versand ? 'zzglVersand' : 'keinVersand')}</span></div>
        <div class="aktionen">${knopf}${vorschau}</div>
      </article>`;
  }).join('');

  ziel.innerHTML = `
    <a class="zurueck" href="index.html#shop">${t('zurueckKacheln')}</a>
    <div class="kat-kopf farbe-${kat.farbe}">
      <div class="icon" aria-hidden="true">${katBild(kat)}</div>
      <h1>${sicher(katTitel(kat))}</h1>
      <p>${sicher(katText(kat))}</p>
    </div>
    ${kat.id === 'werkstatt' && typeof werkstattZeichnen === 'function' ? werkstattZeichnen() + (waren.length ? `<div class="produkte werkstatt-waren">${karten}</div>` : '') : waren.length ? `<div class="produkte">${karten}</div>` : `
      <div class="leer-hinweis">
        <span class="gross">🧁</span>
        <strong>${t('leerTitel')}</strong><br>
        ${t('leerText', `<a href="${SHOP.instagram}" target="_blank" rel="noopener">Instagram</a>`)}
      </div>`}`;

  // Kurzer Link mit #artikel (z. B. shop/tante-joanna/): direkt zu dieser Ware springen
  const sprung = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (sprung) setTimeout(() => window.scrollTo({ top: sprung.getBoundingClientRect().top + window.scrollY - 130 }), 60);

  ziel.addEventListener('click', (e) => {
    // Motiv-Knopf angetippt: auswählen und groß zeigen
    const mk = e.target.closest('[data-motiv]');
    if (mk) {
      const karte = mk.closest('.produkt');
      karte.querySelectorAll('[data-motiv]').forEach((x) => x.setAttribute('aria-pressed', x === mk));
      const m = motivVon(mk.dataset.motiv);
      karte.querySelector('.bild img').src = m.bild;
      karte.querySelector('.motiv-name strong').textContent = motivName(m);
      // „Ansehen“ auf die Seite dieses Motivs umstellen (falls es eine eigene gibt)
      const p = PRODUKTE.find((x) => x.id === karte.dataset.produkt);
      const link = karte.querySelector('[data-vorschau]');
      if (p && p.vorschauJeMotiv && p.vorschauJeMotiv[m.id]) {
        if (link) link.href = p.vorschauJeMotiv[m.id];
        // Finanzplaner: Kopf antippen öffnet gleich die passende Seite (neuer Tab)
        window.open(p.vorschauJeMotiv[m.id], '_blank', 'noopener');
      }
      return;
    }
    const b = e.target.closest('[data-kaufen]');
    if (b) {
      const gewaehlt = b.closest('.produkt').querySelector('[data-motiv][aria-pressed="true"]');
      inDenKorb(b.dataset.kaufen, gewaehlt ? gewaehlt.dataset.motiv : undefined);
    }
  });
}

/* ---------- Warenkorb & Test-Kasse ---------- */
function warenkorbZeichnen() {
  const ziel = document.getElementById('warenkorb');
  if (!ziel) return;
  const pos = korbPositionen();
  // Unsichtbare Hauptüberschrift für Vorleseprogramme, dann die Schritte
  const schritte = (n) => `
    <h1 class="nur-vorlesen">${t('warenkorb')}, ${t('schritte')[n - 1]}</h1>
    <div class="schritte">
      ${t('schritte').map((s, i) => `<span class="schritt${i + 1 === n ? ' aktiv' : ''}">${s}</span>`).join('')}
    </div>`;

  if (!pos.length) {
    ziel.innerHTML = `${schritte(1)}
      <div class="leer-hinweis"><span class="gross">🛒</span>
        <strong>${t('korbLeer')}</strong><br>${t('korbLeerText')}<br><br>
        <a class="knopf" href="index.html#shop">${t('zumShop')}</a></div>`;
    return;
  }

  const zeilen = pos.map((z) => `
    <div class="korb-zeile">
      <div class="mini" aria-hidden="true">${motivVon(z.motiv) ? `<img src="${motivVon(z.motiv).bild}" alt="">` : produktBild(z.produkt)}</div>
      <div><strong>${sicher(produktName(z.produkt))}</strong>${motivVon(z.motiv) ? `<br><span class="klein-grau">${t('motiv')}: ${sicher(motivName(motivVon(z.motiv)))}</span>` : ''}<br><span class="klein-grau">${euro(z.produkt.preis)} ${t('proStueck')} · ${t(z.produkt.versand ? 'versandArt' : 'downloadArt')}</span></div>
      <div class="menge">
        <button data-menge="-1" data-id="${zeilenSchluessel(z)}" aria-label="${t('weniger')}">−</button>
        <span>${z.menge}</span>
        <button data-menge="1" data-id="${zeilenSchluessel(z)}" aria-label="${t('mehr')}">+</button>
      </div>
      <strong class="zeilen-preis">${euro(z.produkt.preis * z.menge)}</strong>
    </div>`).join('');

  ziel.innerHTML = `${schritte(1)}
    <div class="korb-layout">
      <div class="karte"><h2>${t('deinKorb')}</h2>${zeilen}</div>
      <div class="karte">
        <h3>${t('zusammenfassung')}</h3>
        <div class="summe-zeile"><span>${t('zwischensumme')}</span><span>${euro(korbSumme())}</span></div>
        <div class="summe-zeile"><span>${t('versand')}</span><span>${versandText()}</span></div>
        <div class="summe-zeile gesamt"><span>${t('gesamt')}</span><span>${euro(gesamtSumme())}</span></div>
        ${hatVersandware() && SHOP.versandfreiAb ? `<p class="klein-grau">${t('versandfreiAb', euro(SHOP.versandfreiAb))}</p>` : ''}
        <p class="klein-grau">${steuerText()}</p>
        <button class="knopf" style="width:100%" id="zur-kasse">${t('zurKasse')}</button>
      </div>
    </div>`;

  ziel.onclick = (e) => {
    const b = e.target.closest('[data-menge]');
    if (b) mengeAendern(b.dataset.id, Number(b.dataset.menge));
    if (e.target.id === 'zur-kasse') kasseZeichnen();
  };

  function kasseZeichnen() {
    const liste = korbPositionen().map((z) => `<div class="summe-zeile"><span>${z.menge}× ${sicher(produktName(z.produkt))}${motivVon(z.motiv) ? `, ${sicher(motivName(motivVon(z.motiv)))}` : ''}</span><span>${euro(z.produkt.preis * z.menge)}</span></div>`).join('');
    ziel.innerHTML = `${schritte(2)}
      <form class="korb-layout formular" id="kasse" novalidate>
        <div class="karte">
          <h2>${t('angaben')}</h2>
          ${SHOP.testmodus ? `<div class="hinweis-box rosa">${t('testHinweis')}</div>` : ''}
          <label for="vorname">${t('vorname')}</label>
          <input type="text" id="vorname" required autocomplete="given-name">
          <label for="nachname">${t('nachname')}</label>
          <input type="text" id="nachname" required autocomplete="family-name">
          <label for="mail">${t('email')} <span class="klein-grau">(${t(hatDigitales() ? 'emailDownload' : 'emailBestaetigung')})</span></label>
          <input type="email" id="mail" required autocomplete="email">
          ${hatVersandware() ? `
          <h3 style="margin-top:1.4rem">${t('lieferadresse')}</h3>
          <label for="strasse">${t('strasse')}</label>
          <input type="text" id="strasse" required autocomplete="street-address">
          <label for="plz">${t('plz')}</label>
          <input type="text" id="plz" required autocomplete="postal-code">
          <p class="klein-grau">${t('nurDeutschland')}</p>` : ''}

          <fieldset class="zahlarten-feld"><legend>${t('bezahlart')}</legend>
          <div class="zahlarten">
            <label class="zahlart"><input type="radio" name="zahlart" value="paypal" checked> 🅿️ PayPal</label>
            <label class="zahlart"><input type="radio" name="zahlart" value="karte"> 💳 ${t('karte')}</label>
            <label class="zahlart"><input type="radio" name="zahlart" value="klarna"> 🛍️ Klarna</label>
          </div></fieldset>
          ${SHOP.testmodus ? `
            <div class="testkarte" role="img" aria-label="${t('testkarteAria')}">
              <span class="stempel">${t('testkarte')}</span>
              <div class="chip"></div>
              <div class="nummer">4242 4242 4242 4242</div>
              <div class="unten"><span>Kiki Testmaus</span><span>12/34</span></div>
            </div>
            <p class="klein-grau" style="text-align:center">${t('testkarteText')}</p>` : ''}
        </div>
        <div class="karte">
          <h3>${t('bestellung')}</h3>
          ${liste}
          <div class="summe-zeile"><span>${t('versand')}</span><span>${versandText()}</span></div>
          <div class="summe-zeile gesamt"><span>${t('gesamt')}</span><span>${euro(gesamtSumme())}</span></div>
          <p class="klein-grau">${steuerText()}</p>

          <label class="haken"><input type="checkbox" id="agb" required>
            <span>${t('agbHaken')}</span></label>
          ${hatDigitales() ? `<label class="haken"><input type="checkbox" id="digital" required>
            <span>${t('digitalHaken')}</span></label>` : ''}
          ${hatVersandware() ? `<p class="klein-grau">${t('genaehtHinweis')}</p>` : ''}

          <button class="knopf" style="width:100%" type="submit">${t(SHOP.testmodus ? 'bestellenTest' : 'bestellen')}</button>
          <p class="klein-grau">${t('pflichtfeld')}</p>
          <button class="knopf zart klein" type="button" id="zurueck-korb">${t('zurueckKorb')}</button>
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
          <h2>${t('danke')}</h2>
          <p>${t('bestellnummer')}: <strong>${nummer}</strong></p>
          <p>${t('dankeMail')}<br>
          ${SHOP.testmodus ? t('dankeTest') : ''}</p>
          <a class="knopf" href="index.html#shop">${t('weiterStoebern')}</a>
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
    form.innerHTML = `<div class="hinweis-box rosa">${t('widerrufErhalten')} ${t(SHOP.testmodus ? 'widerrufTest' : 'widerrufEcht')}</div>`;
  };
}

/* ---------- Start ---------- */
document.addEventListener('DOMContentLoaded', () => {
  seiteUebersetzen();
  rahmenEinbauen();
  kachelnZeichnen();
  kategorieZeichnen();
  warenkorbZeichnen();
  widerrufEinrichten();
});
// Korb-Zahl aktualisieren, wenn in einem anderen Tab etwas geändert wurde
addEventListener('storage', () => korbZahlZeigen(false));

/* ---------- Kiki als Helferin unten rechts (nur im Shop) ---------- */
{
  const hilfe = document.createElement('script');
  hilfe.src = new URL('../../kiki-hilfe/kiki-hilfe.js?v=8', document.currentScript.src).href;
  document.head.appendChild(hilfe);
}
