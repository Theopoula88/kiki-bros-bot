// Setzt die Angaben aus meine-daten.js überall dort ein, wo data-feld="..." steht.
// Leere Felder werden als goldener Hinweis angezeigt.
(function () {
  const d = window.MEINE_DATEN || {};
  const namen = {
    inhaber: "Name", rechtsform: "Rechtsform", strasse: "Straße", plz_ort: "PLZ und Ort",
    telefon: "Telefon", email: "E-Mail", ust_id: "USt-ID", register: "Registereintrag",
    verantwortlich: "Verantwortliche Person", hoster: "Webhoster", firma: "Firmenname"
  };
  document.querySelectorAll("[data-feld]").forEach(el => {
    const feld = el.dataset.feld;
    const wert = (d[feld] || "").trim();
    if (wert) {
      el.textContent = wert;
      el.classList.remove("fehlt");
    } else {
      el.textContent = "✎ " + (namen[feld] || feld) + " eintragen";
      el.classList.add("fehlt");
    }
  });
  // Optionale Blöcke (z. B. USt-ID) ausblenden, wenn das Feld leer ist UND die Seite online ist
  const lokal = ["localhost", "127.0.0.1", ""].includes(location.hostname);
  document.querySelectorAll("[data-optional]").forEach(el => {
    if (!(d[el.dataset.optional] || "").trim() && !lokal) el.hidden = true;
  });
  // E-Mail-Links
  document.querySelectorAll("[data-mail]").forEach(a => {
    if (d.email) a.href = "mailto:" + d.email;
  });
  // Goldener "Meine Angaben"-Knopf nur auf deinem Rechner zeigen, nicht für Besucher
  document.querySelectorAll(".nur-lokal").forEach(el => el.hidden = !lokal);
})();
