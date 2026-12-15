# kiki.bros.bot, Shop 🍭

## Vorschau starten
```powershell
powershell -ExecutionPolicy Bypass -File shop/vorschau-server.ps1
```
Dann im Browser: http://localhost:5192 (springt von selbst zu /shop/; so gehen auch Finanzplaner und Spiele in der Vorschau)

## Was liegt wo?
| Datei | Wofür |
|---|---|
| `js/produkte.js` | **Hier befüllst du den Shop**: Kacheln, Waren, Preise, Testmodus |
| `index.html` | Startseite: Kiki, 9 Kacheln, Familie, Percy, Über mich |
| `kategorie.html` | zeigt jede Kachel (`?kat=spiele` usw.) |
| `warenkorb.html` | Warenkorb + Test-Kasse |
| `impressum.html`, `datenschutz.html`, `agb.html`, `widerruf.html` | Rechtstexte mit gelben Platzhaltern |
| `css/stil.css` | Farben & Design |
| `bilder/` | Bilder (`percy.webp` fehlt noch!) |

## Neue Ware anlegen
In `js/produkte.js` einen Block in `PRODUKTE` kopieren, `id` ändern, `kat` auf die passende Kachel setzen.
`bald: true` = sichtbar, aber noch nicht kaufbar.

## Nach Änderungen: Handys zeigen sonst die alte Version
Handys und Browser merken sich `js/…` und `css/stil.css`. Darum steht in allen `*.html` hinter diesen Dateien `?v=20261215g`.
Nach einer Änderung diese Zahl überall erhöhen (z. B. auf das heutige Datum), dann laden alle Besucher die neue Version.

## Vor dem echten Verkauf (Checkliste)
- [ ] Alle gelben `[Platzhalter]` ersetzen (Startseite + Rechtstexte)
- [ ] Rechtstexte prüfen lassen (Händlerbund, IT-Recht Kanzlei oder Anwalt)
- [ ] Zahlungsanbieter anbinden (z. B. Stripe, PayPal, Digistore24, Lemon Squeezy)
- [ ] Download-Auslieferung per E-Mail einrichten
- [ ] Widerrufsformular an E-Mail/Backend anschließen
- [ ] In `produkte.js` `testmodus: false` setzen
- [ ] **API-Schlüssel niemals in den Code**, nur in `.env`, die in `.gitignore` steht!
