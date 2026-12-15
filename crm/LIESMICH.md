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
- **Verkäufe für die Buchhaltung:** gewonnene Aufträge eines Zeitraums (letzter Monat, dieser Monat, dieses/letztes Jahr, alle)
  als Excel-Liste mit Datum, Leistung, Betrag (mit Cent) und Kundenadresse. Fürs Rechnungsprogramm oder das Steuerbüro.
  Das CRM ersetzt keine Buchhaltung (Rechnungen müssen GoBD-konform sein, E-Rechnung wird Pflicht).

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

**Zusatz fertig: Sicherungs-Erinnerung**
- Gibt es Änderungen, die seit mehr als 7 Tagen nicht gesichert wurden, erscheint oben ein gelber Hinweis
- Er sagt, wann zuletzt gesichert wurde (oder dass noch nie gesichert wurde)
- „Jetzt sichern“ speichert die Sicherung sofort, „Morgen erinnern“ blendet den Hinweis für einen Tag aus
- Nach „Sicherung speichern“ oder „Sicherung laden“ verschwindet der Hinweis
- Die 7 Tage lassen sich oben in `js/sicherung.js` bei `ERINNERN_NACH_TAGEN` ändern
- Nach jedem Sichern erscheint ein grüner Hinweis: Datei zusätzlich auf USB-Stick oder in die Cloud kopieren (echtes Backup)

**Zusatz fertig: Mehr Kontaktfelder** (alle freiwillig, nur der Name ist Pflicht)
- Straße, PLZ, Kategorie (Kunde, Interessent, Lieferant, Partner, Sonstiges), Quelle („Woher kommt der Kontakt?“)
- Über der Liste: nach Kategorie filtern; die Kategorie steht als Schildchen neben dem Namen
- Import und Export kennen die neuen Felder; Auswahl ändern: oben in `js/crm.js` bei `KATEGORIEN` und `QUELLEN`

**Zusatz fertig: Anklickbare Links beim Kontakt**
- 📞 Anrufen (öffnet die Telefon-App), ✉️ E-Mail schreiben (öffnet das eigene Mailprogramm), 🗺️ Auf Karte zeigen (Google Maps)
- Das sind nur Links, keine Verbindung zu Google. Erst beim Klick auf „Karte“ geht die Adresse an Google Maps

**Zusatz fertig: Datenschutz (DSGVO) mit einem Klick** (unten beim Kontakt, Datei `js/datenschutz.js`)
- Erklärung direkt im CRM, was die Knöpfe tun
- „📄 Datenauskunft erstellen“ (Art. 15): übersichtliche Seite mit allen Daten der Person, zum Drucken oder als PDF
- „🗑️ Person komplett löschen“ (Art. 17): Kontakt, Notizen, Aufgaben und Dokumente; bei Verkaufschancen bleibt nur der Betrag
- Hinweis nach dem Löschen: ältere Sicherungsdateien enthalten die Person noch

**Zusatz fertig: Kalender-Knopf 📅** (an jeder offenen Aufgabe mit Datum, auch bei den Wiedervorlagen)
- Erzeugt eine Termindatei (.ics), die Google Kalender, Outlook und das iPhone öffnen können
- Termin um 9:00 Uhr, 30 Minuten, Erinnerung 15 Minuten vorher; Telefon und E-Mail des Kontakts stehen in der Beschreibung
- Keine Verbindung zu Google nötig. Uhrzeit und Dauer: oben in `js/aufgaben.js` bei `KALENDER_UHRZEIT` und `KALENDER_DAUER_MIN`
- Google Kalender am Computer: Datei über „Einstellungen → Importieren“ hochladen. Outlook und iPhone: Datei einfach öffnen

## Das CRM als eine einzige Datei: `kleines-crm.html`

- Enthält das komplette CRM in **einer** Datei. Öffnen per **Doppelklick** (Edge oder Chrome), kein Vorschau-Server nötig.
- Gedacht zum Weitergeben an Kunden (USB-Stick, Mail) oder an eine andere KI, die das fertige CRM ändern soll.
- **Nicht direkt bearbeiten.** Weitergebaut wird in den Einzeldateien (`index.html`, `css/`, `js/`).
  Danach `einzeldatei-bauen.ps1` mit Rechtsklick → „Mit PowerShell ausführen“ starten. Das erzeugt `kleines-crm.html` neu.
- **Wichtig für Kunden:** Der Browser merkt sich die Daten für genau diese Datei an genau diesem Ort.
  Wird die Datei verschoben oder umbenannt, sind die Daten scheinbar weg → mit „Sicherung laden“ zurückholen.
  Darum: Datei an einem festen Ort ablegen (z. B. Dokumente) und eine Verknüpfung auf den Desktop legen.
- Die Daten aus der Vorschau (http://localhost:5193) und aus der Einzeldatei sind getrennt. Übertragen geht mit „Sicherung speichern“ / „Sicherung laden“.

## Kurzanleitung für Kunden: `kunden-anleitung.pdf`

Eine DIN-A4-Seite zum Ausdrucken bei der Übergabe (Starten, Kunden eintragen, Wiedervorlagen, Pipeline,
Assistent, Sichern, Datenschutz). Unten zwei Linien für Ansprechpartner und Telefon zum Ausfüllen von Hand.
Ändern: `kunden-anleitung.html` bearbeiten, im Browser öffnen, Strg+P → „Als PDF speichern“.

## Bauanleitung für eine andere KI: `BAUANLEITUNG-FUER-KI.md`

Beschreibt jeden Baustein so genau, dass eine andere KI das CRM neu bauen kann. Einfach komplett hineinkopieren.

Die Daten liegen nur im Browser auf diesem Computer. **Darum regelmäßig „Sicherung speichern“ klicken!**

Starten: `vorschau-server.ps1` mit Rechtsklick → „Mit PowerShell ausführen“, dann http://localhost:5193 öffnen.

Name, Logo und Farbe für eine Kundin oder einen Kunden ändern: einfach über „⚙ Einstellungen“ (kein Code nötig).

**Alle 4 Bausteine von der Folie sind gebaut.**

Ideen für später (noch nicht entschieden): echte KI als Zusatz zum Zusammenfassen von Anfragen (braucht API-Schlüssel in `.env`, kleinen Server, Datenschutz-Vertrag), Startseite mit Überblick.
