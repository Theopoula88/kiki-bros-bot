// =============================================================
// sprache.js – Deutsch oder Griechisch (Ελληνικά)
// Wird als ERSTE eigene Datei geladen, damit alle anderen T() benutzen können.
//
// So funktioniert es:
//  • T("deutscher Text", "ελληνικό κείμενο") gibt je nach Sprache den passenden Text zurück.
//    Beide Übersetzungen stehen so direkt nebeneinander im Code.
//  • Feste Texte in index.html haben ein Attribut data-el="…" mit der griechischen Fassung.
//  • Ist das Handy auf Griechisch eingestellt, startet die App automatisch auf Griechisch.
//  • Der Knopf oben (🇬🇷 / 🇩🇪) schaltet um; die Wahl wird gemerkt.
// =============================================================

const SPRACHE = (() => {
  try {
    const gemerkt = JSON.parse(localStorage.getItem("wetter-sprache"));
    if (gemerkt === "de" || gemerkt === "el") return gemerkt;
  } catch {}
  return (navigator.language || "de").toLowerCase().startsWith("el") ? "el" : "de";
})();
const IST_EL = SPRACHE === "el";
const LOCALE = IST_EL ? "el-GR" : "de-DE";   // für Datum, Uhrzeit und Sprachausgabe

function T(de, el) { return IST_EL ? el : de; }

document.documentElement.lang = SPRACHE;

// Feste Texte aus index.html übersetzen
if (IST_EL) {
  document.querySelectorAll("[data-el]").forEach((e) => { e.innerHTML = e.dataset.el; });
  document.querySelectorAll("[data-el-placeholder]").forEach((e) => { e.placeholder = e.dataset.elPlaceholder; e.setAttribute("aria-label", e.dataset.elPlaceholder); });
  document.querySelectorAll("[data-el-title]").forEach((e) => { e.title = e.dataset.elTitle; e.setAttribute("aria-label", e.dataset.elTitle); });
}

// Knopf zum Umschalten: zeigt immer die ANDERE Sprache an
const sprachKnopf = document.getElementById("sprache-btn");
sprachKnopf.textContent = IST_EL ? "🇩🇪 Deutsch" : "🇬🇷 Ελληνικά";
sprachKnopf.onclick = () => {
  try { localStorage.setItem("wetter-sprache", JSON.stringify(IST_EL ? "de" : "el")); } catch {}
  location.reload();   // Seite neu laden – dann ist alles in der neuen Sprache
};
