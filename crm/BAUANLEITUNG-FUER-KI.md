# Bauanleitung: „Kleines CRM“ für Kleinbetriebe

> **Tipp:** Soll eine KI das *fertige* CRM nur ändern, gib ihr stattdessen `kleines-crm.html`
> (das komplette CRM in einer Datei). Diese Bauanleitung ist für einen *Neubau*.
>
> **So benutzt du diese Datei:** Gib sie komplett einer KI (z. B. Claude, ChatGPT) und schreibe dazu:
> „Baue mir genau dieses CRM nach. Halte dich an alle Regeln. Baue Baustein für Baustein und
> zeige mir nach jedem Baustein, was du gemacht hast.“

---

## 1. Was gebaut werden soll

Ein schlankes CRM (Customer Relationship Management = Kundenbeziehungen pflegen) für
Kleinbetriebe mit 1–2 Personen. Es wird an Betriebe verkauft und für jeden Betrieb mit
dessen Namen, Logo und Farbe angepasst.

**Feste Grundregeln (nicht verhandelbar):**

1. **Läuft komplett im Browser.** Kein Server, keine Datenbank im Internet, keine Anmeldung, keine laufenden Kosten.
2. **Nur HTML, CSS und reines JavaScript.** Keine Frameworks (kein React, Vue usw.), keine Build-Tools, keine externen Bibliotheken, keine Schriften oder Dateien aus dem Internet.
3. **Keine Daten verlassen den Computer.** Keine Verbindung zu Google, Mail-Diensten oder KI-Diensten. Erlaubt sind nur Links, die der Nutzer selbst anklickt (`tel:`, `mailto:`, Google-Maps-Link).
4. **Alles auf Deutsch**, einfache Sprache, auch für Menschen ohne Technik-Wissen.
5. **Nur erfundene Testdaten** (z. B. „Erika Musterfrau“, „beispiel.de“), nie echte Personen.
6. **Sicherheit:** Jeder Text, den Nutzer eingeben, wird vor der Anzeige maskiert (`&`, `<`, `>`, `"`, `'`), damit kein eingeschleuster Code ausgeführt wird.
7. **Kommentare im Code auf Deutsch**, kurz und verständlich.
8. **Pflichtfeld ist nur der Name** eines Kontakts. Alle anderen Felder sind freiwillig.

---

## 2. Aufbau der Dateien

```
crm/
├── index.html              Gerüst der Seite (alle Bereiche, Fenster, Skripte)
├── css/crm.css             Aussehen (Hauptfarbe als CSS-Variable --haupt)
├── js/crm.js               Grundlage: Daten, Speichern, Kontakte, Sicherung, Beispieldaten, Reiter
├── js/pipeline.js          Pipeline-Board
├── js/aufgaben.js          Aufgaben, Wiedervorlagen, Kalender-Knopf
├── js/import.js            Import aus Excel (CSV) und Export nach Excel
├── js/dokumente.js         PDFs beim Kontakt (großer Browser-Speicher IndexedDB)
├── js/einstellungen.js     Name, Logo/Visitenkarte, Farben des Betriebs
├── js/datenschutz.js       DSGVO: Auskunft und Löschen per Klick
├── js/sicherung.js         Sicherungs-Erinnerung und Backup-Hinweis
├── js/assistent.js         Assistent ohne KI (beantwortet feste Fragen)
├── vorschau-server.ps1     Kleiner lokaler Webserver für Windows (Port 5193)
├── einzeldatei-bauen.ps1   Setzt alles zu einer Datei zusammen (CSS und JS eingebettet)
├── kleines-crm.html        Das Ergebnis: komplettes CRM in einer Datei, per Doppelklick nutzbar
└── LIESMICH.md             Anleitung für Menschen
```

Die Skripte werden **in genau dieser Reihenfolge** als normale `<script>`-Tags am Ende von
`index.html` geladen: crm, pipeline, aufgaben, import, dokumente, einstellungen, datenschutz,
sicherung, assistent. Gemeinsame Hilfsfunktionen stehen in `crm.js`. Ruft eine Datei eine
Funktion aus einer später geladenen Datei auf, wird vorher mit `typeof … === 'function'` geprüft.

**Gemeinsame Hilfsfunktionen in `crm.js`:** `speichern()`, `neueId()`, `sicher(text)` (maskieren),
`datumText(iso)` (Datum + Uhrzeit deutsch), `tagText(inTagen)` (liefert `JJJJ-MM-TT` für heute ± Tage,
in Ortszeit), `datumKurz('JJJJ-MM-TT')` (z. B. „Di., 15.12.2026“), `allesNeuZeigen()` (zeichnet alle Ansichten neu).

---

## 3. Datenmodell

Alles (außer PDF-Dateien) liegt als **ein JSON-Objekt** im `localStorage` unter dem Schlüssel
`kleines-crm-daten`:

```json
{
  "kontakte": [{
    "id": "text", "name": "Erika Musterfrau", "firma": "", "strasse": "", "plz": "", "ort": "",
    "telefon": "", "email": "", "kategorie": "Kunde", "quelle": "Empfehlung",
    "notizen": [{ "datum": "ISO-Zeitstempel", "text": "…" }]
  }],
  "chancen": [{
    "id": "text", "titel": "Neue Website", "wert": 2400, "stufe": "angebot",
    "kontaktId": "id oder leer", "gewonnenAm": "JJJJ-MM-TT (nur bei Stufe gewonnen)"
  }],
  "aufgaben": [{
    "id": "text", "text": "Angebot nachfassen", "faellig": "JJJJ-MM-TT oder leer",
    "kontaktId": "id oder leer", "erledigt": false
  }],
  "dokumente": [{
    "id": "text", "kontaktId": "id", "name": "Angebot.pdf", "art": "Angebot",
    "datum": "ISO-Zeitstempel", "groesse": 12345
  }],
  "einstellungen": { "name": "Blumen Musterfrau", "farbe": "#8e44ad", "logo": "data:image/…" }
}
```

- Beim Laden fehlende Listen ergänzen (`vervollstaendigen`), damit alte Sicherungen weiter funktionieren.
- **IDs:** `Date.now().toString(36) + Zufallszeichen`.
- **PDF-Dateien** liegen in IndexedDB (Datenbank `kleines-crm-daten-dateien`, Speicher `dateien`, Schlüssel = Dokument-ID).
- **Sicherungs-Zeitpunkte** liegen getrennt in `localStorage`: `…-letzte-sicherung`, `…-ungesichert-seit`, `…-erinnerung-pause` (Millisekunden).

---

## 4. Seitenaufbau

- **Kopfbereich:** (optional) Logo/Visitenkarte groß **über** dem Namen (120 px hoch, Schatten),
  darunter der Name („Kleines CRM“ oder Name des Betriebs) und in kleiner grauer Schrift:
  „CRM = Customer Relationship Management · Kundenbeziehungen pflegen: Kontakte, Verkäufe und Aufgaben an einem Ort“.
  Knöpfe: „⚙ Einstellungen“, „Beispieldaten laden“, „Sicherung speichern“, „Sicherung laden“.
- **Hinweis-Streifen** unter dem Kopf (gelb: Erinnerung, grün: Backup-Tipp).
- **Reiter:** Kontakte · Pipeline · Aufgaben (mit roter Zahl) · Import / Export.
- **Runder Knopf unten rechts:** „💬 Assistent“. Die Seite hat unten 80 px Abstand, damit der Knopf nichts verdeckt.
- Neutrales, ruhiges Design, Schriftgröße 17 px, abgerundete Ecken, funktioniert auch schmal (Handy/Seitenfenster).

---

## 5. Die Bausteine

### Baustein 1: Kontakte
- Links Liste (alphabetisch), oben Suchfeld (sucht in Name, Firma, Straße, PLZ, Ort, Quelle) und Filter „Alle Kategorien“.
- Neben dem Namen die Kategorie als kleines Schildchen; darunter Firma · Ort.
- Zähler: „3 Kontakte“ bzw. „1 von 3 Kontakten“ beim Suchen/Filtern.
- „+ Neuer Kontakt“ legt „Neuer Kontakt“ an und markiert den Namen zum Überschreiben.
- Rechts Formular: Name * (Pflicht), Firma, Straße und Hausnummer, PLZ, Ort, Telefon, E-Mail
  (**kein** E-Mail-Format erzwingen, auch „.“ ist erlaubt), Kategorie (Auswahl: Kunde, Interessent,
  Lieferant, Partner, Sonstiges), „Woher kommt der Kontakt?“ (Freitext mit Vorschlägen: Empfehlung, Website,
  Messe, Social Media, Telefon, Laufkundschaft, Visitenkarte). Hinweis: „Nur der Name ist Pflicht.“
- **Links** (nur wenn Angabe vorhanden): „📞 Anrufen“ (`tel:` nur Ziffern und +), „✉️ E-Mail schreiben“
  (`mailto:`, @ lesbar lassen), „🗺️ Auf Karte zeigen“ (`https://www.google.com/maps/search/?api=1&query=` + Adresse, neues Fenster).
- **Notizen:** Textfeld + „Notiz hinzufügen“, Liste mit Datum, neueste oben.
- Darunter die Bereiche Wiedervorlagen, Dokumente und Datenschutz (siehe unten).

### Baustein 2: Pipeline-Board
- 5 Spalten: Neu (`neu`) → Im Gespräch (`kontakt`) → Angebot geschickt (`angebot`) → Gewonnen (`gewonnen`, grün) / Verloren (`verloren`, rot).
- Spaltenkopf: Anzahl und Summe in Euro (deutsches Format, ohne Cent).
- Karten: Titel, Kontakt (Name · Firma), Wert, bei Gewonnen auch das Datum.
- **Ziehen und Ablegen** (HTML5 Drag & Drop) in andere Spalten; Spalte hebt sich beim Drüberziehen hervor.
- Klick auf Karte oder „+ Neue Chance“ öffnet ein Fenster (`<dialog>`): Titel *, Kontakt (Auswahl), Wert in €, Stufe, Gewonnen am, Speichern / Abbrechen / Löschen.
- **Verkaufsdatum:** Kommt eine Karte auf „Gewonnen“, wird `gewonnenAm` auf heute gesetzt (außer es ist schon ein Datum da oder wurde im Fenster eingetragen). Verlässt sie „Gewonnen“, wird das Datum gelöscht.

### Baustein 3: Aufgaben und Wiedervorlagen
- Reiter „Aufgaben“: oben Zeile mit Text *, Datum, Kontakt (Auswahl), „Hinzufügen“.
- Gruppen: **Überfällig** (rot, roter Rand links), **Heute**, **Demnächst**, **Ohne Datum**, **Erledigt** (durchgestrichen). Sortierung nach Datum, dann Text.
- Jede Zeile: Kästchen zum Abhaken, Text, darunter Datum · Kontakt, rechts 📅 (nur offen + mit Datum) und ✕ (löschen mit Rückfrage).
- **Rote Zahl am Reiter** = Anzahl überfällig + heute fällig (nicht erledigt); ausgeblendet bei 0.
- **Beim Kontakt** Bereich „Wiedervorlagen“: Text * + Datum (voreingestellt: heute + 7 Tage) + „Vormerken“; zeigt offene Aufgaben dieses Kontakts.
- **Kalender-Knopf 📅:** lädt eine `.ics`-Datei herunter (Zeilenende CRLF):
  Termin am Fälligkeitstag um 09:00 Ortszeit (ohne Zeitzone), 30 Minuten, Titel „Aufgabe – Kontaktname“,
  Beschreibung mit Name · Firma, Telefon, E-Mail, Erinnerung 15 Minuten vorher (`VALARM`, `TRIGGER:-PT15M`).
  Sonderzeichen nach ICS-Regel maskieren (`\` `;` `,` Zeilenumbruch → `\n`). Dateiname: `termin-<text>-<name>.ics`.

### Baustein 4: Import / Export (Reiter „Import / Export“)
- **Import aus Excel:** CSV-Datei wählen. Kurze Anleitung in 3 Schritten anzeigen („In Excel: Datei → Speichern unter → CSV (Trennzeichen-getrennt)“).
  - Zeichensatz: erst UTF-8 (BOM entfernen), bei Fehler Windows-1252 (ältere Excel-Dateien mit Umlauten).
  - Trennzeichen automatisch erkennen (`;`, `,` oder Tab, nach der ersten Zeile).
  - Anführungszeichen korrekt lesen (Feld `"Müller; Söhne"`, doppeltes `""` = ein `"`). Leere Zeilen weglassen.
  - Erste Zeile = Überschriften. **Vorschau** der ersten 5 Zeilen mit einer Auswahl pro Spalte, automatisch vorausgefüllt
    nach Stichwörtern (erst exakte, dann enthaltene Treffer). Felder: Name (ganz), Vorname, Nachname, Firma, Straße, PLZ, Ort,
    Telefon, E-Mail, Kategorie, Quelle, Notiz. **Achtung:** „E-Mail-Adresse“ darf nicht als Straße erkannt werden.
  - Vorname + Nachname werden zu einem Namen zusammengesetzt. Kategorie nur übernehmen, wenn sie zur Auswahl passt.
  - Häkchen (an): „Kontakte überspringen, die es schon gibt (gleicher Name und gleiche Firma)“.
  - Meldung: „Fertig: X Kontakte übernommen, Y doppelte übersprungen, Z Zeilen ohne Namen ausgelassen.“
  - `.xls/.xlsx` freundlich ablehnen mit Hinweis, erst als CSV zu speichern.
- **Leere Vorlage herunterladen** (CSV mit Überschriften und einer Beispielzeile).
- **Export:** „Kontakte als Excel-Liste speichern“ → CSV mit `;`, BOM am Anfang (damit deutsches Excel Umlaute richtig zeigt),
  Spalten: Name, Firma, Straße, PLZ, Ort, Telefon, E-Mail, Kategorie, Quelle, Notiz (letzte Notiz).
- **Verkäufe für die Buchhaltung:** Auswahl Zeitraum (Letzter Monat, Dieser Monat, Dieses Jahr, Letztes Jahr, Alle),
  Vorschau „von – bis: X Verkäufe, zusammen Y €“. Export aller Chancen mit Stufe Gewonnen im Zeitraum (nach `gewonnenAm`),
  sortiert nach Datum. Spalten: Verkaufsdatum (TT.MM.JJJJ), Leistung, Betrag (EUR) mit Komma und immer 2 Nachkommastellen,
  Name, Firma, Straße, PLZ, Ort, E-Mail, Telefon. Hinweis im CRM: ersetzt keine Buchhaltung.
- **Beträge:** ganze Beträge ohne Cent anzeigen (2.400 €), sonst centgenau (99,50 €). Eingabefeld Wert mit Schritt 0,01.

### Zusatz: Dokumente (PDFs beim Kontakt)
- Bereich „Dokumente“: gestricheltes Ablagefeld „📄 PDF hier hineinziehen oder [Datei auswählen] als [Angebot ▾]“
  (Arten: Angebot, Rechnung, Auftrag, Vertrag, Sonstiges). Mehrere Dateien gleichzeitig möglich.
- Nur PDFs, max. 20 MB je Datei; abgelehnte Dateien in einer Meldung auflisten.
- Liste: farbiges Schildchen (Rechnung grün), Dateiname, Datum · Größe, „Öffnen“ (neues Fenster), ✕.
- Dateien in IndexedDB, Angaben in `daten.dokumente`.
- Eine danebenfallende Datei darf den Browser nicht verlassen lassen (Drop auf der Seite abfangen).

### Zusatz: Einstellungen (Visitenkarte → fertiges CRM)
- Fenster „Einstellungen“: Ablagefeld „🪪 Visitenkarte oder Logo hier hineinziehen oder [Bild auswählen]“, Name des Betriebs,
  Hauptfarbe (Farbwähler), Vorschau-Knopf in der Farbe, Farbvorschläge als runde Knöpfe, „Übernehmen / Abbrechen / Zurücksetzen“.
- Bild auf max. 400 px Breite verkleinern und als Data-URL speichern (PNG bleibt PNG, sonst JPEG 85 %).
- **Farben automatisch aus dem Bild:** auf 120 px verkleinern, Pixel nach Farbgruppen zählen, dabei transparente,
  sehr helle (>92 %), sehr dunkle (<10 %) und graue (Sättigung <25 %) Pixel überspringen; die häufigsten, deutlich
  verschiedenen Farben (bis 5) vorschlagen, die häufigste vorauswählen.
- **Lesbarkeit:** Farbe so lange abdunkeln, bis weiße Schrift einen Kontrast von mindestens 4,5 : 1 hat (WCAG).
- Anwenden: Name in Überschrift und Browser-Tab, Logo anzeigen, `--haupt` und `--haupt-hell` (12 % Farbe, 88 % Weiß) setzen.
- PDF-Visitenkarten nicht unterstützt → Hinweis: vorher als Bild speichern.

### Zusatz: Datenschutz (DSGVO) mit einem Klick
- Bereich „🔒 Datenschutz“ beim Kontakt mit **verständlicher Erklärung**, was die Knöpfe tun, und dem Hinweis,
  dass alles nur auf diesem Computer liegt (Ausnahme: Klick auf „Karte“).
- **„📄 Datenauskunft erstellen“** (Art. 15): öffnet eine eigenständige, druckbare HTML-Seite mit allen Daten der Person
  (Kontaktdaten, Notizen, Aufgaben, Verkaufschancen, Dokumentnamen), Datum, Name des Betriebs, Hinweis zur lokalen Speicherung,
  Knopf „Drucken / als PDF speichern“ (beim Drucken ausgeblendet).
- **„🗑️ Person komplett löschen“** (Art. 17): Rückfrage mit Aufzählung, was gelöscht wird. Löscht Kontakt, Notizen, alle
  Aufgaben und Dokumente (auch aus IndexedDB). Bei Verkaufschancen nur die Verbindung zur Person entfernen (Betrag bleibt für die Statistik).
  Danach Hinweis: Ältere Sicherungsdateien enthalten die Person noch.

### Zusatz: Sicherung, Erinnerung, Backup
- **„Sicherung speichern“:** JSON-Datei `crm-sicherung-JJJJ-MM-TT.json` mit allen Daten **plus PDFs** (als Data-URLs im Feld `dateien`).
- **„Sicherung laden“:** prüfen (muss `kontakte` enthalten), Rückfrage „Die jetzigen Daten werden ersetzt“, PDFs wiederherstellen.
- **Erinnerung (gelb):** erscheint, wenn es Daten gibt und die erste ungesicherte Änderung älter als 7 Tage ist
  (`ERINNERN_NACH_TAGEN`). Text: „⚠️ Letzte Sicherung vor X Tagen. …“ bzw. „⚠️ Es wurde noch nie gesichert. …“.
  Knöpfe „Jetzt sichern“ und „Morgen erinnern“ (24 h Pause). Nach Sichern oder Laden verschwindet sie.
- **Backup-Tipp (grün)** nach jedem Sichern: Dateiname, Ordner „Downloads“, Tipp „zusätzlich auf USB-Stick oder in die Cloud kopieren“, Knopf „Verstanden“.

### Zusatz: Assistent ohne KI
- Chatfenster unten rechts (Kopf in Hauptfarbe, Verlauf mit Sprechblasen, Vorschlags-Knöpfe, Eingabefeld).
  Begrüßung beim ersten Öffnen. Ehrlicher Hinweis: „Ich bin keine KI: ich verstehe nur solche Fragen, dafür bleibt alles auf diesem Computer.“
- Erkennt Schlüsselwörter (Reihenfolge der Prüfung): Hilfe → Überblick → Verkäufe/Umsatz/gewonnen → verloren → fällig/Aufgaben →
  offen/Pipeline/Angebot → „wie viele Kontakte“ → Kontakt-Suche nach Name/Firma (Füllwörter ignorieren) → „verstehe ich leider nicht“.
- **Zeiträume:** heute, gestern, vorgestern, diese/letzte Woche (**Woche beginnt Montag**), diesen/letzten Monat, dieses/letztes Jahr.
- Antworten: Verkäufe mit Anzahl, Summe und Liste (Zeitraum mit Datum von–bis); fällige Aufgaben (überfällige markiert);
  offene Chancen mit Summe je Stufe; Kontakt-Steckbrief (Telefon, E-Mail, letzte Notiz, Aufgaben, Chancen, Dokumente).

### Beispieldaten
„Beispieldaten laden“ legt 3 erfundene Kontakte an (Erika Musterfrau / Blumen Musterfrau, Max Mustermann / Malerbetrieb Mustermann,
Lena Probe / Café Probe) mit Adresse, Kategorie, Quelle, je einer Notiz, Aufgaben (überfällig, heute, in 3 Tagen),
3 offenen Chancen und 2 gewonnenen (vor 2 und vor 9 Tagen).

---

## 6. Prüfliste (so testest du das Ergebnis)

- [ ] Seite über den lokalen Server öffnen, Browser-Konsole zeigt **keine Fehler**.
- [ ] Kontakt nur mit Namen und „.“ als E-Mail lässt sich speichern.
- [ ] `<b>Test</b>` als Name wird als Text angezeigt, nicht fett.
- [ ] Nach Neuladen der Seite sind alle Daten noch da.
- [ ] Karte auf „Gewonnen“ ziehen → Datum von heute; zurückziehen → Datum weg.
- [ ] Assistent: „Verkäufe letzte Woche“ zählt nur Montag–Sonntag der Vorwoche.
- [ ] CSV mit Semikolon, Umlauten (Windows-Zeichensatz), `"Müller; Söhne"` und Vor-/Nachname wird richtig importiert.
- [ ] PDF ablegen, öffnen, Sicherung speichern, Kontakt löschen, Sicherung laden → PDF ist wieder da.
- [ ] Visitenkarte hochladen → Logo oben, Farbe übernommen, Knöpfe in Kundenfarbe, nach Neuladen noch da.
- [ ] Datenauskunft enthält Adresse, Notizen, Aufgaben, Chancen; Komplett-Löschen entfernt auch die Aufgaben.
- [ ] 📅 erzeugt eine `.ics`-Datei, die sich in Outlook/iPhone öffnen lässt.
- [ ] Schmales Fenster (ca. 400 px): alles bedienbar, nichts verdeckt.

---

## 7. Bewusst NICHT einbauen

E-Mail- und Kalender-Abgleich (Synchronisation), Telefonie, Newsletter, Handy-App, mehrere Nutzer mit Rechten,
Verbindung zu Google oder KI-Diensten, Server oder Cloud-Datenbank. (Das wäre ein eigenes, größeres Projekt,
z. B. mit Supabase, und bräuchte Datenschutz-Verträge und API-Schlüssel in einer `.env`-Datei.)
