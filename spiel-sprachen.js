// Solitär und Tic-Tac-Toe auf Deutsch, Englisch und Griechisch.
// Neue Texte: deutscher Text links, dann [Englisch, Griechisch].
(function () {
  'use strict';
  var FACH = /kekswelt/i.test(location.pathname) ? 'kekswelt-sprache' : 'kikiSprache';
  var SPRACHEN = [['de', 'DE', 'Deutsch'], ['en', 'EN', 'English'], ['el', 'ΕΛ', 'Ελληνικά']];
  var TITEL = { de: 'Sprache', en: 'Language', el: 'Γλώσσα' };
  var ATTRIBUTE = ['aria-label', 'title', 'placeholder', 'alt'];
  var sprache = null;
  try { sprache = new URLSearchParams(location.search).get('sprache') || localStorage.getItem(FACH); } catch (e) {}
  if (!TITEL[sprache]) { sprache = (navigator.language || 'de').slice(0, 2); if (!TITEL[sprache]) sprache = 'de'; }

  // Einen deutschen Text übersetzen: erst ganze Sätze, dann Sätze mit Namen und Zahlen
  function text(roh) {
    if (sprache === 'de' || !roh) return roh;
    var k = roh.trim(), n = sprache === 'en' ? 0 : 1; if (!k) return roh;
    var neu = null, wer = /^(Kiki|Mick|Joti|Biskoti): ([\s\S]+)$/.exec(k);
    if (wer) return roh.replace(k, function () { return wer[1] + ': ' + text(wer[2]); });
    if (Object.prototype.hasOwnProperty.call(WOERTER, k)) neu = WOERTER[k][n];
    else for (var i = 0; i < SAETZE.length; i++) { var m = SAETZE[i][0].exec(k); if (m) { neu = SAETZE[i][1 + n].replace(/\$(\d)/g, function (_, z) { return m[z] || ''; }); break; } }
    return neu === null ? roh : roh.replace(k, function () { return neu; });
  }
  window.sprachText = text;

  // Das Spiel schreibt weiter Deutsch. Jeder neue Text wird gleich übersetzt, der deutsche bleibt gemerkt.
  var original = new WeakMap(), gesetzt = new WeakMap();
  function knoten(t) {
    var p = t.parentNode; if (!p || /^(SCRIPT|STYLE)$/.test(p.nodeName) || (p.closest && p.closest('[data-sprachwahl],#kiki-rechtliches'))) return;
    if (gesetzt.get(t) !== t.data) original.set(t, t.data);
    var neu = text(original.get(t)); gesetzt.set(t, neu); if (t.data !== neu) t.data = neu;
  }
  function attribute(e) {
    if (e.closest('[data-sprachwahl],#kiki-rechtliches')) return;
    var o = original.get(e) || {}, g = gesetzt.get(e) || {};
    ATTRIBUTE.forEach(function (a) {
      if (!e.hasAttribute(a)) return; var w = e.getAttribute(a);
      if (g[a] !== w) o[a] = w; g[a] = text(o[a]); if (w !== g[a]) e.setAttribute(a, g[a]);
    });
    original.set(e, o); gesetzt.set(e, g);
  }
  function alles(w) {
    if (w.nodeType === 3) return knoten(w); if (w.nodeType !== 1) return;
    attribute(w); w.querySelectorAll('*').forEach(attribute);
    var g = document.createTreeWalker(w, 4), t; while ((t = g.nextNode())) knoten(t);
  }
  var auge = new MutationObserver(function (l) {
    l.forEach(function (m) { if (m.type === 'childList') m.addedNodes.forEach(alles); else if (m.type === 'characterData') knoten(m.target); else attribute(m.target); });
  });
  function anwenden() {
    document.documentElement.lang = sprache;
    alles(document.documentElement);
    document.querySelectorAll('[data-sprachwahl]').forEach(function (w) {
      w.setAttribute('aria-label', TITEL[sprache]);
      w.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.s === sprache)); });
    });
  }
  function waehlen(s) {
    sprache = s; try { localStorage.setItem(FACH, s); } catch (e) {}
    anwenden();
    var z = document.getElementById('kiki-rechtliches'), q = document.querySelector('script[src*="rechtliches.js"]');   // die Zeile unten in der neuen Sprache holen
    if (z && q) { z.remove(); window.kikiRechtliches = false; var n = document.createElement('script'); n.src = q.src; document.head.appendChild(n); }
  }
  function knoepfe() {
    var w = document.createElement('div'); w.setAttribute('data-sprachwahl', ''); w.setAttribute('role', 'group');
    SPRACHEN.forEach(function (s) {
      var b = document.createElement('button'); b.type = 'button'; b.dataset.s = s[0]; b.lang = s[0]; b.textContent = s[1]; b.title = s[2]; b.setAttribute('aria-label', s[2]);
      b.addEventListener('click', function () { waehlen(s[0]); }); w.appendChild(b);
    });
    return w;
  }
  function start() {
    document.querySelectorAll('img.titelbild.ganz').forEach(function (b) { var p = document.createElement('p'); p.className = 'bildtext'; p.textContent = b.alt; b.after(p); });   // Schrift im Bild ist deutsch: darunter übersetzt
    var stil = document.createElement('style');
    stil.textContent = '[data-sprachwahl]{display:flex;gap:6px;margin:0 0 10px}'
      + '[data-sprachwahl] button{min-width:44px;min-height:44px;padding:0 10px;border-radius:999px;border:2px solid #6a3fd8;background:#fff;color:#4a2aa8;font:700 15px/1 system-ui,sans-serif;cursor:pointer}'
      + '[data-sprachwahl] button[aria-pressed=true]{background:#6a3fd8;color:#fff}[data-sprachwahl] button:focus-visible{outline:3px solid #ffd84d;outline-offset:2px}' + STIL;
    document.head.appendChild(stil);
    PLAETZE.forEach(function (p) { var e = document.querySelector(p); if (e) e.insertBefore(knoepfe(), e.firstChild); });
    anwenden();
    auge.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTE });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  var PLAETZE = ['header', '#start .inhalt', 'body:not(:has(header))'];
  var STIL = 'html[lang=de] .bildtext{display:none}.bildtext{margin:0;padding:12px 20px 0;font-size:16px;line-height:1.45;text-align:center}header [data-sprachwahl]{margin:0}#start [data-sprachwahl]{justify-content:center}';
  var WOERTER = {
    // Solitär
    'Solitär kiki.bros.bot': ['Solitaire kiki.bros.bot', 'Πασιέντζα kiki.bros.bot'], '🃏 Solitär kiki.bros.bot': ['🃏 Solitaire kiki.bros.bot', '🃏 Πασιέντζα kiki.bros.bot'],
    'Letzten Zug zurücknehmen': ['Take back the last move', 'Αναίρεση της τελευταίας κίνησης'], '↶ Zurück': ['↶ Undo', '↶ Πίσω'], '💡 Tipp': ['💡 Hint', '💡 Βοήθεια'], '✨ Fertig legen': ['✨ Finish', '✨ Τελείωσε'],
    'Soundeffekte an/aus': ['Sound effects on or off', 'Ήχοι ανοιχτοί ή κλειστοί'], '🔔 Töne': ['🔔 Sounds', '🔔 Ήχοι'], '🔕 Töne': ['🔕 Sounds', '🔕 Ήχοι'],
    'Griechische Bouzouki-Musik an/aus': ['Greek bouzouki music on or off', 'Ελληνική μουσική με μπουζούκι ανοιχτή ή κλειστή'], '🔇 Musik': ['🔇 Music', '🔇 Μουσική'], '🔊 Musik': ['🔊 Music', '🔊 Μουσική'],
    'Von vorne beginnen oder neues Spiel': ['Start again or new game', 'Ξεκίνα από την αρχή ή νέο παιχνίδι'], '🔄 Von vorne': ['🔄 Restart', '🔄 Από την αρχή'],
    'Mick fragt: Kann KI auch lügen? Kiki antwortet: Ja, KI kann lügen, zum Beispiel um zu täuschen oder zu schaden. Deshalb immer kritisch bleiben!':
      ['Mick asks: Can AI lie too? Kiki answers: Yes, AI can lie, for example to deceive or to do harm. So always stay critical!', 'Ο Mick ρωτάει: Μπορεί η τεχνητή νοημοσύνη να πει ψέματα; Η Kiki απαντάει: Ναι, μπορεί, για παράδειγμα για να ξεγελάσει ή να βλάψει. Γι’ αυτό να είσαι πάντα κριτικός!'],
    'Bring alle Karten nach Farbe sortiert von': ['Move all cards, sorted by suit from', 'Βάλε όλες τις κάρτες, ταξινομημένες ανά χρώμα από τον'], 'Ass': ['Ace', 'Άσο'], 'bis': ['to', 'μέχρι τον'], 'König': ['King', 'Ρήγα'],
    'auf die vier Ablagen oben rechts.': ['onto the four piles at the top right.', 'στις τέσσερις θέσεις πάνω δεξιά.'],
    '1 Karte ziehen (leicht)': ['Draw 1 card (easy)', 'Τράβα 1 κάρτα (εύκολο)'], '3 Karten ziehen (schwer)': ['Draw 3 cards (hard)', 'Τράβα 3 κάρτες (δύσκολο)'], '↩ Abbrechen – zurück zum Spiel': ['↩ Cancel – back to the game', '↩ Ακύρωση – πίσω στο παιχνίδι'],
    'So geht\'s': ['How to play', 'Πώς παίζεται'],
    'Im Spielfeld legst du Karten': ['On the table you stack cards in', 'Στο τραπέζι βάζεις τις κάρτες'], 'absteigend': ['descending order', 'με φθίνουσα σειρά'], 'und': ['and', 'και'], 'abwechselnd rot/schwarz': ['alternating red and black', 'εναλλάξ κόκκινη και μαύρη'], 'aufeinander.': ['on top of each other.', 'τη μία πάνω στην άλλη.'],
    'Auf ein leeres Feld darf nur ein': ['On an empty space you may only put a', 'Σε άδεια θέση βάζεις μόνο'], '(Joti).': ['(Joti).', '(Joti).'],
    'Karten': ['You can', 'Μπορείς να'], 'ziehen': ['drag', 'σύρεις'], 'oder einfach': ['cards or simply', 'τις κάρτες ή απλά να'], 'antippen': ['tap', 'τις πατήσεις'], '– dann springt die Karte an den besten Platz.': ['them – the card then jumps to the best place.', '– τότε η κάρτα πηγαίνει στην καλύτερη θέση.'],
    'Tippe auf den Stapel oben links, um neue Karten aufzudecken.': ['Tap the pile at the top left to turn over new cards.', 'Πάτα την τράπουλα πάνω αριστερά για να ανοίξεις νέες κάρτες.'], 'Bildkarten:': ['Picture cards:', 'Φιγούρες:'], 'B': ['J', 'J'], 'D': ['Q', 'Q'],
    '🔁 Dasselbe Spiel nochmal': ['🔁 Same game again', '🔁 Το ίδιο παιχνίδι ξανά'], '🆕 Neu mischen': ['🆕 New shuffle', '🆕 Νέο ανακάτεμα'], '⚙️ Anderer Schwierigkeitsgrad (1 oder 3 Karten)': ['⚙️ Other level (1 or 3 cards)', '⚙️ Άλλο επίπεδο (1 ή 3 κάρτες)'], '↩ Abbrechen – weiterspielen': ['↩ Cancel – keep playing', '↩ Ακύρωση – συνέχισε να παίζεις'],
    'Joti, Kiki und Mick feiern beim Abendessen': ['Joti, Kiki and Mick celebrate at dinner', 'Ο Joti, η Kiki και ο Mick γιορτάζουν στο βραδινό'], '🎉 Gewonnen!': ['🎉 You won!', '🎉 Κέρδισες!'], 'Nochmal spielen': ['Play again', 'Παίξε ξανά'],
    'Geschafft in': ['Done in', 'Τα κατάφερες σε'], 'mit': ['with', 'με'], 'Zügen.': ['moves.', 'κινήσεις.'], '🏆 Neue Bestzeit!': ['🏆 New best time!', '🏆 Νέο ρεκόρ!'],
    'Keine Züge mehr 😕': ['No more moves 😕', 'Δεν υπάρχουν άλλες κινήσεις 😕'], 'Von vorne?': ['Start again?', 'Από την αρχή;'], 'Hier geht leider nichts mehr. Was möchtest du tun?': ['Nothing works here any more. What would you like to do?', 'Εδώ δεν γίνεται τίποτα άλλο. Τι θέλεις να κάνεις;'], 'Was möchtest du tun?': ['What would you like to do?', 'Τι θέλεις να κάνεις;'],
    'Tipp: Deck eine neue Karte vom Stapel auf! 👆': ['Hint: Turn over a new card from the pile! 👆', 'Βοήθεια: Άνοιξε μια νέα κάρτα από την τράπουλα! 👆'], 'Hmm, ich sehe keinen Zug mehr. Probier „Zurück“!': ['Hmm, I can’t see a move. Try “Undo”!', 'Χμμ, δεν βλέπω καμία κίνηση. Δοκίμασε «Πίσω»!'], 'Schau mal hier – die leuchtende Karte! ✨': ['Look here – the glowing card! ✨', 'Κοίτα εδώ – την κάρτα που λάμπει! ✨'],
    'Piep! Gleiches Spiel, neuer Versuch! 🤖': ['Beep! Same game, new try! 🤖', 'Μπιπ! Ίδιο παιχνίδι, νέα προσπάθεια! 🤖'], 'Los geht\'s! Viel Glück! 🍀': ['Let’s go! Good luck! 🍀', 'Πάμε! Καλή τύχη! 🍀'], 'Opa! 🎶 Bouzouki an!': ['Opa! 🎶 Bouzouki on!', 'Όπα! 🎶 Μπουζούκι!'],
    'Super Zug! 💚': ['Great move! 💚', 'Τέλεια κίνηση! 💚'], 'Yes, weiter so!': ['Yes, keep going!', 'Ναι, συνέχισε έτσι!'], 'Stark gemacht 😎': ['Well done 😎', 'Μπράβο σου 😎'], 'Piep piep – perfekt! 🤖': ['Beep beep – perfect! 🤖', 'Μπιπ μπιπ – τέλεια! 🤖'], 'Du bist echt gut!': ['You’re really good!', 'Παίζεις πολύ καλά!'], 'Das passt genau!': ['That fits perfectly!', 'Ταιριάζει ακριβώς!'],
    // Tic-Tac-Toe
    'kiki.bros.bot – Tic-Tac-Toe': ['kiki.bros.bot – Tic-Tac-Toe', 'kiki.bros.bot – Τρίλιζα'], 'Tic-Tac-Toe mit Kiki, Mick, Joti und Biskoti': ['Tic-Tac-Toe with Kiki, Mick, Joti and Biskoti', 'Τρίλιζα με την Kiki, τον Mick, τον Joti και τον Biskoti'],
    'Zu zweit': ['Two players', 'Για δύο'], 'Gegen den Computer': ['Against the computer', 'Με τον υπολογιστή'], 'Level:': ['Level:', 'Επίπεδο:'], '1 · Leicht 🌱': ['1 · Easy 🌱', '1 · Εύκολο 🌱'], '2 · Mittel 🌿': ['2 · Medium 🌿', '2 · Μέτριο 🌿'], '3 · Schwer 🌳': ['3 · Hard 🌳', '3 · Δύσκολο 🌳'],
    'Neue Runde': ['New round', 'Νέος γύρος'], 'Punkte zurücksetzen': ['Reset score', 'Μηδένισε το σκορ'], 'Unentschieden – nochmal!': ['It’s a draw – try again!', 'Ισοπαλία – ξανά!'],
  };
  var SAETZE = [
    [/^Züge: (\d+) · ([\d:]+)$/, 'Moves: $1 · $2', 'Κινήσεις: $1 · $2'], [/^Deine Bestzeit: (.+)$/, 'Your best time: $1', 'Το ρεκόρ σου: $1'],
    [/^Spieler (\d)$/, 'Player $1', 'Παίκτης $1'], [/^Computer · Level (\d)$/, 'Computer · Level $1', 'Υπολογιστής · Επίπεδο $1'], [/^Feld (\d) frei$/, 'Square $1 is free', 'Θέση $1 ελεύθερη'],
    [/^(.+) gewinnt! 🎉$/, '$1 wins! 🎉', 'Νίκη: $1! 🎉'], [/^(.+) ist dran$/, '$1’s turn', 'Σειρά: $1'], [/^(.+) beginnt$/, '$1 starts', 'Ξεκινά: $1'], [/^Unentschieden: (\d+)$/, 'Draws: $1', 'Ισοπαλίες: $1'],
  ];
})();
