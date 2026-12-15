# CRM-Baukasten (Produkt zum Verkaufen)

Ein schlankes CRM (Kundenverwaltung), das Tea als KI-Managerin an Kundinnen und Kunden verkauft.
Es ist **nicht** an den eigenen Shop kiki.bros.bot gebunden, sondern ein eigenständiges Produkt.

## Feste Regeln

- Nur erfundene Testdaten in Beispielen und Vorführungen, keine echten Personen.
- Keine Passwörter oder Schlüssel im Code (die gehören in eine `.env`-Datei, die in `.gitignore` steht).
- Kein Shop-Bezug im Code: keine Figuren, Farben oder Texte von kiki.bros.bot.

## Gut machbar (das bauen wir)

- Kontakte, Firmen und Notizen
- Pipeline als Board mit Stufen
- Aufgaben und Wiedervorlagen
- Daten übernehmen (z. B. aus einer Liste oder einem Kontaktformular der Kundschaft)

## Bewusst weggelassen (aufwendig, lieber kaufen oder anbinden)

- E-Mail- und Kalender-Abgleich
- Telefonie aus dem CRM heraus
- Newsletter mit Einwilligungen
- mobile Apps und Rechte für große Teams

## Für wen

- A: für Tea selbst
- B: zum Verkaufen an Kleinbetriebe

## Stand

**Baustein 1 fertig: Kontakte mit Notizen**
- Kontakte anlegen, ändern, löschen, suchen
- Notizen mit Datum zu jedem Kontakt
- „Sicherung speichern“ / „Sicherung laden“ (eine .json-Datei)
- „Beispieldaten laden“ mit erfundenen Testkunden zum Vorführen

**Baustein 2 fertig: Pipeline-Board** (Reiter „Pipeline“)
- Verkaufschancen als Karten mit Titel, Kontakt und Wert in €
- 5 Stufen: Neu → Im Gespräch → Angebot geschickt → Gewonnen / Verloren
- Karten mit der Maus in eine andere Spalte ziehen, anklicken zum Bearbeiten
- Jede Spalte zeigt Anzahl und Summe in €
- Stufen-Namen ändern: oben in `js/pipeline.js` bei `STUFEN`

**Baustein 3 fertig: Aufgaben und Wiedervorlagen** (Reiter „Aufgaben“)
- Aufgaben mit Text, Fälligkeitsdatum und (wenn gewünscht) Kontakt
- Gruppiert nach: Überfällig, Heute, Demnächst, Ohne Datum, Erledigt
- Abhaken mit Kästchen, Löschen mit ✕
- Rote Zahl am Reiter = wie viele Aufgaben heute fällig oder überfällig sind
- Beim Kontakt: Bereich „Wiedervorlagen“ zum schnellen Vormerken (Datum ist auf „in 7 Tagen“ voreingestellt)

**Baustein 4 fertig: Import / Export** (Reiter „Import / Export“)
- Kontakte aus Excel übernehmen: in Excel als „CSV (Trennzeichen-getrennt)“ speichern, Datei auswählen
- Spalten werden automatisch erkannt (z. B. „Vorname“, „Unternehmen“, „Tel.“) und können von Hand geändert werden
- Vorname + Nachname werden zu einem Namen zusammengesetzt
- Doppelte Kontakte (gleicher Name und Firma) werden übersprungen
- Umlaute aus älteren Excel-Versionen werden richtig gelesen
- „Leere Vorlage herunterladen“: eine fertige Excel-Liste zum Ausfüllen
- Export: alle Kontakte als Excel-Liste speichern

**Zusatz fertig: Assistent ohne KI** (Knopf „💬 Assistent“ unten rechts)
- Beantwortet Fragen direkt aus den eigenen Daten, z. B. „Wie viele Verkäufe hatte ich letzte Woche?“, „Was ist heute fällig?“, „Was ist offen?“, „Telefon von Musterfrau“, „Überblick“
- Versteht Zeiträume: heute, gestern, diese/letzte Woche, diesen/letzten Monat, dieses/letztes Jahr
- Keine KI, kein Internet, keine Kosten: alles bleibt auf dem Computer. Er versteht nur diese festen Fragen.
- Dafür merkt sich die Pipeline jetzt, wann eine Chance gewonnen wurde („Gewonnen am“, wird beim Verschieben auf „Gewonnen“ automatisch gesetzt und kann im Bearbeiten-Fenster geändert werden)
- Neue Fragen ergänzen: in `js/assistent.js` in der Funktion `antworte`

**Zusatz fertig: Dokumente (PDFs beim Kontakt)**
- Beim Kontakt im Bereich „Dokumente“: PDF hineinziehen oder „Datei auswählen“
- Art auswählen: Angebot, Rechnung, Auftrag, Vertrag, Sonstiges
- „Öffnen“ zeigt das PDF, ✕ löscht es; nur PDFs bis 20 MB
- Die PDFs liegen im großen Datei-Speicher des Browsers (IndexedDB), nicht im normalen Speicher
- „Sicherung speichern“ packt die PDFs mit ein (die Sicherungsdatei wird dadurch größer)
- Wird ein Kontakt gelöscht, werden seine PDFs mitgelöscht (das Fenster fragt vorher)
- Wichtig: Das ist eine Kopie zum Nachschlagen. Rechnungen weiter ordentlich aufbewahren (Buchhaltung, Finanzamt: 8–10 Jahre)

**Zusatz fertig: Einstellungen mit Visitenkarte** (Knopf „⚙ Einstellungen“ oben)
- Visitenkarte oder Logo (Bild: JPG, PNG) hochladen oder hineinziehen
- Das Bild erscheint oben im Kopfbereich links neben dem Namen
- Die Hauptfarbe wird automatisch aus dem Bild geholt; bis zu 5 Farbvorschläge zum Anklicken
- Farben werden bei Bedarf etwas abgedunkelt, damit weiße Schrift auf Knöpfen lesbar bleibt
- Name des Betriebs eintragen, „Übernehmen“ – fertig. „Zurücksetzen“ stellt alles auf den Anfang
- So geht die Vorführung beim Kunden: Einstellungen → Visitenkarte rein → Name → Übernehmen
- Eine PDF-Visitenkarte vorher als Bild speichern (z. B. Screenshot)

Die Daten liegen nur im Browser auf diesem Computer. **Darum regelmäßig „Sicherung speichern“ klicken!**

Starten: `vorschau-server.ps1` mit Rechtsklick → „Mit PowerShell ausführen“, dann http://localhost:5193 öffnen.

Name, Logo und Farbe für eine Kundin oder einen Kunden ändern: einfach über „⚙ Einstellungen“ (kein Code nötig).

**Alle 4 Bausteine von der Folie sind gebaut.**

Ideen für später (noch nicht entschieden): echte KI als Zusatz zum Zusammenfassen von Anfragen (braucht API-Schlüssel in `.env`, kleinen Server, Datenschutz-Vertrag), Startseite mit Überblick.
