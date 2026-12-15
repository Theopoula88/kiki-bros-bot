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
| `senioren-hilfe` | Senioren-Hilfe per WhatsApp |
| `sen-ki-solution` | SEN·KI Solution, meine Firmenseite |
| `finanzplaner`, `wochenplaner` | Planer-Seiten |
| `solitaer`, `tic-tac-toe`, `wetter-app`, `micks-automix`, `joanna-alfi` | Spiele und kleine Apps |
| `kraeuter-einladung`, `dunkle-einladung`, `lolli-video` | Einladungen und Video |

**Auf GitHub:** https://github.com/Theopoula88/kiki-bros-bot
- Zweig **`develop`** = hier arbeite ich weiter. Neue Sicherungen landen hier.
- Zweig **`main`** = der Stand, den man auf GitHub zuerst sieht. Am 15.12.2026 wurde `develop` nach `main`
  übernommen, beide waren danach gleich (mit CRM).
- Später wieder übernehmen (wenn etwas fertig ist), in PowerShell nacheinander:
  `git checkout main`, `git merge develop`, `git push`, `git checkout develop`.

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

---

## 4. Mit eigenem Claude-Konto weitermachen

1. Auf **claude.ai** ein eigenes Konto anlegen, mit **meiner privaten E-Mail** (nicht der Schul-Adresse).
2. Einen Plan auswählen (siehe unten „Upgrade“). Für Claude Code, also so wie wir hier arbeiten, braucht man einen bezahlten Plan.
3. In der **Claude-App** vom Schul-Konto **abmelden** und mit dem eigenen Konto **anmelden**.
4. Im Bereich „Code“ den Ordner `Kräuter Ordner für Michelle` öffnen.
5. Als erste Nachricht schreiben:
   > „Lies bitte zuerst WEITERMACHEN-AB-FREITAG.md und crm/LIESMICH.md. Ich bin keine Programmiererin.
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

## 6. Noch offen (wenn ich Lust habe)

- Shop online stellen (z. B. GitHub Pages).
- Die Familienplan-PDFs sind seit 15.12.2026 aus dem Shop-Ordner raus. Sie liegen in `Downloads` (familienplan-deutsch/-elliniko/-english.pdf und familienplan-vorlage.html). Erst nach dem Bezahlen an Kunden schicken.
- Den lokalen Zweig `senioren-hilfe-export` hochladen oder löschen.
