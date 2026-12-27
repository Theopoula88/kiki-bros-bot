/* Kleine Zeile mit Impressum und Datenschutz für alle Spiele und Apps.
   Einbinden ganz unten auf jeder Seite:  <script src="../rechtliches.js" defer></script> */
(function () {
  'use strict';
  if (window.kikiRechtliches) return;
  window.kikiRechtliches = true;
  var wurzel = new URL('.', document.currentScript.src).href;
  var T = { de: ['Impressum', 'Datenschutz', 'Zum Shop'], en: ['Legal notice', 'Privacy policy', 'To the shop'], el: ['Στοιχεία ταυτότητας', 'Προστασία δεδομένων', 'Στο κατάστημα'] };
  function start() {
    var s = null;
    try { s = localStorage.getItem('kikiSprache'); } catch (e) {}
    s = s || (document.documentElement.lang || 'de').slice(0, 2);
    var t = T[s] || T.de, z = document.createElement('nav');
    z.id = 'kiki-rechtliches'; z.lang = T[s] ? s : 'de'; z.setAttribute('aria-label', t[0]);
    [['shop/impressum.html', t[0]], ['shop/datenschutz.html', t[1]], ['shop/', t[2]]].forEach(function (l) {
      var a = document.createElement('a'); a.href = wurzel + l[0]; a.textContent = l[1]; z.appendChild(a);
    });
    var stil = document.createElement('style');
    stil.textContent = '#kiki-rechtliches{all:initial;box-sizing:border-box;display:flex;flex-wrap:wrap;justify-content:center;gap:0 1.1rem;padding:.35rem 1rem;background:#f3eafd;font:600 14px/1.4 "Segoe UI",system-ui,sans-serif;position:relative;z-index:1}'
      + '#kiki-rechtliches a{all:unset;cursor:pointer;color:#5d3aa6;text-decoration:underline;padding:.4rem .1rem;font:inherit}#kiki-rechtliches a:focus-visible{outline:3px solid #0a6f6f}'
      + '#kiki-rechtliches.fest{position:fixed;left:0;bottom:0;padding:0 .5rem;gap:0 .7rem;font-size:11px;border-radius:0 10px 0 0;opacity:.9;z-index:2147483000}#kiki-rechtliches.fest a{padding:.25rem .1rem}#kiki-rechtliches.fest a:last-child{display:none}'
      + '@media print{#kiki-rechtliches{display:none}}';
    document.head.appendChild(stil);
    /* Hinter die ganze Seite hängen, damit kein Spiel verrutscht. Lässt sich die Seite nicht scrollen, steht die Zeile klein in der Ecke. */
    document.documentElement.appendChild(z);
    var o = getComputedStyle(document.body).overflowY, h = getComputedStyle(document.documentElement).overflowY;
    var pruefen = function () {
      z.className = '';
      /* Seite kürzer als der Bildschirm oder nicht scrollbar: Zeile unten in der Ecke zeigen */
      if (/hidden|clip/.test(o + h) || z.getBoundingClientRect().bottom + scrollY < innerHeight - 40) z.className = 'fest';
    };
    pruefen(); setTimeout(pruefen, 1500); addEventListener('resize', pruefen);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
