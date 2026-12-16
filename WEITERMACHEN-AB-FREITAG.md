# Weitermachen ab Freitag – meine Anleitung

Am Freitag, 18.12.2026, endet der Claude-Zugang über die Schule (DSP Academy).
**Alles, was ich gebaut habe, bleibt mir.** Der Laptop und das GitHub-Konto „Theopoula88“ gehören mir.

---

## 1. Wo liegt was?

**Auf dem Laptop:** `C:\Users\Dell\Kräuter Ordner für Michelle`

| Ordner | Was ist das? |
|---|---|
| `crm` | **Kleines CRM** zum Verkaufen (Anleitung: `crm/LIESMICH.md`) |
| `shop` | Mein Shop kiki.bros.bot (Anleitung: `shop/LIESMICH.md`) |
| `druckvorlagen-privat` | **Alle echten Verkaufs-PDFs.** Nur auf dem Laptop, nicht auf GitHub! |
| `senioren-hilfe` | Senioren-Hilfe per WhatsApp |
| `sen-ki-solution` | SEN·KI Solution, meine Firmenseite |
| `finanzplaner`, `wochenplaner` | Planer-Seiten |
| `solitaer`, `tic-tac-toe`, `wetter-app`, `micks-automix`, `joanna-alfi` | Spiele und kleine Apps |
| `kraeuter-einladung`, `dunkle-einladung`, `lolli-video` | Einladungen und Video |

**Auf GitHub:** https://github.com/Theopoula88/kiki-bros-bot
- Zweig **`develop`** = hier arbeite ich weiter. Neue Sicherungen landen hier.
- Zweig **`main`** = das, was alle im Internet sehen. Am 16.12.2026 waren beide gleich.

**Meine Webseite im Internet (diesen Link verschicken):**
https://theopoula88.github.io/kiki-bros-bot/shop/

- Das `/shop/` am Ende muss dabei sein. Ohne das kommt die Wetter-App.
- Der Link bleibt immer gleich, auch wenn ich etwas ändere. Er funktioniert auf Handy und Laptop.
- Er geht auch, wenn mein Laptop aus ist.

---

## 2. Das CRM ohne Claude benutzen

- **Benutzen:** Doppelklick auf `crm/kleines-crm.html`. Fertig.
- **An Kunden geben:** `crm/kleines-crm.html` + `crm/kunden-anleitung.pdf` (z. B. per USB-Stick).
  Beim Kunden: ⚙ Einstellungen → Visitenkarte hineinziehen → Name → Übernehmen.
- **Etwas geändert?** Rechtsklick auf `crm/einzeldatei-bauen.ps1` → „Mit PowerShell ausführen“.
- **Vorschau zum Weiterbauen:** Rechtsklick auf `crm/vorschau-server.ps1` → „Mit PowerShell ausführen“,
  dann im Browser http://localhost:5193 öffnen. Beenden: Fenster schließen.

---

## 3. Mit Git sichern (ohne Claude)

PowerShell öffnen und diese Befehle nacheinander eingeben:

```powershell
cd "C:\Users\Dell\Kräuter Ordner für Michelle"
```
```powershell
git add .
```
```powershell
git commit -m "Kurz beschreiben, was ich geändert habe"
```
```powershell
git push
```

Nur an **Meilensteinen** sichern, nicht nach jeder Kleinigkeit.

**Damit die Änderung auch im Internet zu sehen ist**, danach noch diesen Befehl:
```powershell
git push origin develop:main
```
Nach ein paar Minuten ist alles online. Zeigt ein Handy noch die alte Version: Seite neu laden.

**Wichtig: der USB-Stick.** Der Ordner `druckvorlagen-privat` wird mit diesen Befehlen **nicht** gesichert,
damit niemand meine Verkaufs-PDFs gratis herunterladen kann. Darum den ganzen Ordner auf einen USB-Stick kopieren,
und nach jeder neuen Vorlage noch einmal.

---

## 4. Mit eigenem Claude-Konto weitermachen

1. Auf **claude.ai** ein eigenes Konto anlegen, mit **meiner privaten E-Mail** (nicht der Schul-Adresse).
2. Einen Plan auswählen. Für Claude Code, also so wie wir hier arbeiten, braucht man einen bezahlten Plan.
3. In der **Claude-App** vom Schul-Konto **abmelden** und mit dem eigenen Konto **anmelden**.
4. Im Bereich „Code“ den Ordner `Kräuter Ordner für Michelle` öffnen.
5. Als erste Nachricht schreiben:
   > „Lies bitte zuerst WEITERMACHEN-AB-FREITAG.md, shop/LIESMICH.md und crm/LIESMICH.md. Ich bin keine Programmiererin.
   > Bitte erkläre alles auf Deutsch, Schritt für Schritt, und baue nichts im Alleingang um.“

**Ohne Claude Code** geht es auch: Bei einer anderen KI (oder auf claude.ai im Chat) `crm/kleines-crm.html`
hochladen und sagen, was geändert werden soll. Für einen kompletten Neubau `crm/BAUANLEITUNG-FUER-KI.md` hochladen.

---

## 5. Meine Regeln (gelten immer)

- **Passwörter und API-Schlüssel nie in den Code und nie auf GitHub.** Sie gehören in eine `.env`-Datei
  (die steht schon in `.gitignore` und wird nicht hochgeladen).
- **Keine echten Personendaten** in Beispielen, nur erfundene (Erika Musterfrau, beispiel.de).
- Langsam bauen, eins nach dem anderen.

---

## 6. Der Shop: kleine Änderungen selbst machen

Alles steht in der Datei `shop/js/produkte.js`. Mit dem Programm „Editor“ oder „Visual Studio Code“ öffnen.
- **Preis ändern:** Beim Artikel die Zahl hinter `preis:` ändern. Mit Punkt schreiben, zum Beispiel `4.90`.
- **Deutschen Text ändern:** Den Text hinter `text:` ändern. Die Anführungszeichen außen müssen bleiben.
  Englisch und Griechisch stehen in `shop/js/sprache.js`.
- **Danach:** `shop/index.html` doppelklicken und nachsehen, dann sichern und online stellen (Abschnitt 3).
- **Handys zeigen noch das Alte?** Dann die Versionsnummer erhöhen. Wie das geht, steht in `shop/LIESMICH.md`
  unter „Nach Änderungen“.
- **Geht etwas nicht mehr?** Mit `Strg + Z` zurück und neu speichern.

**Ausgeblendet** sind die Etiketten für Gläser und der Einkaufszettel. Dafür gibt es noch keine Vorlagen.

**Neue Vorlagen vom 16.12.2026** (jeweils Deutsch, Englisch, Griechisch), im Ordner `druckvorlagen-privat`:
`geschenkanhaenger`, `spielbretter` (mit der großen Lolli-Reise), `briefpapier`, `belohnungstafel`, `tuerschilder`.
Beim Drucken immer „Tatsächliche Größe“ einstellen.

---

## 7. Noch offen (wenn ich Lust habe)

**Bald:**
- [ ] `druckvorlagen-privat` auf einen USB-Stick kopieren
- [ ] Neue Vorlagen einmal zur Probe drucken und basteln
- [ ] Griechische Texte durchlesen
- [ ] Preis der Spielbretter überlegen (jetzt 2,90 €, Vorschlag 4,90 €)

**Bevor ich wirklich verkaufe** (die ganze Liste steht in `shop/LIESMICH.md`):
- [ ] Gelbe Felder in Impressum, Datenschutz, AGB und Widerruf ausfüllen
- [ ] Rechtstexte prüfen lassen, zum Beispiel Händlerbund oder Anwaltskanzlei
- [ ] Bezahlung einrichten, die den Kunden die PDFs automatisch schickt (zum Beispiel Digistore24)
- [ ] Erst ganz zum Schluss den Testmodus ausschalten

**Irgendwann:**
- [ ] Den lokalen Zweig `senioren-hilfe-export` hochladen oder löschen
