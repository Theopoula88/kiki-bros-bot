# 🪥 Blitzblank mit Kiki & Biskoti

Eine Zahnputz-App für Kinder von **kiki.bros.bot**. Sie hat zwei Teile:

1. **Putz-Timer**: 2 Minuten Zähneputzen. Ein beschlagener Spiegel wird dabei immer klarer, und Biskoti sagt an, wo geputzt wird.
2. **Zuckermonster-Jagd**: ein schnelles Spiel, in dem man Zuckermonster mit der Maus oder dem Finger wegwischt.

Alles gibt es auf **Deutsch, Englisch und Griechisch**, zum Lesen und zum Vorlesen.

- Online: https://theopoula88.github.io/kiki-bros-bot/blitzblank/
- Andere Sprache per Link: `?sprache=en` oder `?sprache=el`, zum Beispiel `.../blitzblank/?sprache=el`
- Im Shop: Kategorie „Digitale Spiele“, 3,90 €

---

## Dateien

| Datei | Was sie macht |
|---|---|
| `index.html` | Die ganze App in **einer** Datei: Aussehen (CSS), Texte und Ablauf (JavaScript). Sie braucht kein Internet und keine Programme. |
| `bilder/kiki-biskoti.webp` | Bild 1: Kiki und Biskoti putzen Zähne (für den Putz-Timer) |
| `bilder/mick-kiki-biskoti.webp` | Bild 2: Mick, Kiki und Biskoti putzen Zähne (für das Spiel) |
| `bilder/mick.webp` | Bild 3: Mick putzt Zähne im blauen Kapuzenpulli |
| `bilder/schlafanzug.webp` | Bild 4: ein Junge im gestreiften Schlafanzug putzt Zähne |
| `vorschau-server.ps1` | Kleiner Webserver, um die App auf dem Laptop zu testen |

Bild 1 und 2 sind **1402 × 1122 Pixel** groß (Querformat), Bild 3 und 4 **1254 × 1254 Pixel** (quadratisch). Der Rahmen passt sich jedem Bild an, so wird nie etwas abgeschnitten. Die Liste der Bilder steht in `index.html` bei **`BILDER`**, mit Dateiname und echter Größe. Ein neues Bild kommt in den Ordner `bilder/` und als neue Zeile in `BILDER`, dazu ein kurzer Beschreibungstext (`bild5`) in allen drei Sprachen bei `TEXTE`.

## Auf dem Laptop starten

```powershell
powershell -ExecutionPolicy Bypass -File blitzblank/vorschau-server.ps1
```

Dann im Browser öffnen: http://localhost:5197

---

## Aufbau der Seite

**Kopfzeile** (immer sichtbar, auf jeder Seite):
- Sprache: `DE` `EN` `ΕΛ`
- großer mintgrüner Knopf **🗣️ Vorlesen an/aus**
- **🔊 Ton an/aus** (kleine Geräusche)
- **🎵 Musik an/aus** (leise Hintergrund-Melodie, ist am Anfang aus)
- großer gelber Knopf **❓ Hilfe**

Einen Knopf „Zum Shop“ gibt es absichtlich **nicht**: Wer die App gekauft hat, dem gehört sie.

**Startseite:** zwei große Karten mit Bild, Titel, kurzem Text und dem Knopf „▶ Los geht’s!“. Unter jedem großen Bild steht **„🖼️ Such dir dein Bild aus:“** mit 4 kleinen Bildern. Das Kind tippt sein Lieblingsbild an, das große Bild wechselt, und Timer bzw. Spiel starten mit genau diesem Bild. Timer und Spiel haben jeweils ihre eigene Auswahl (Standard: Bild 1 für den Timer, Bild 2 fürs Spiel), und die App merkt sich die Wahl. Darunter die Tempo-Wahl fürs Spiel (🐢 Leicht, 🐇 Mittel, 🚀 Schnell) und die Zahl der gesammelten Putz-Sterne.

**Auf den Spielseiten** gibt es oben immer einen roten Knopf **✖ Beenden** (zurück zur Startseite) und **⏸ Pause**. Die Taste `Esc` beendet ebenfalls.

**Sprechblase:** Jeder Satz der Figuren erscheint unten in einer Sprechblase („Biskoti: …“) und wird gleichzeitig vorgelesen.

**Hilfe-Knopf:** öffnet ein Fenster mit kurzen Erklärungen, und zwar immer passend zur Seite, die gerade offen ist (Startseite, Timer oder Spiel). Die Hilfe wird vorgelesen. Solange sie offen ist, ist das Spiel oder der Timer angehalten.

**Ende-Karte:** erscheint unten über dem Bild mit Titel, Sternen, Text und den Knöpfen **🔁 Nochmal** und **🏠 Startseite**.

---

## Teil 1: Putz-Timer

- Dauer: **2 Minuten** (`PUTZZEIT = 120000` Millisekunden).
- **Beschlagener Spiegel:** Über Bild 1 liegt eine Zeichenfläche (`<canvas>`) mit einem hellen Nebel in Flieder und Mint und vielen Wassertröpfchen. Die Fläche ist in ein Raster aus 14 Spalten aufgeteilt. Die Felder werden in zufälliger Reihenfolge mit weichen Kreisen „freigewischt“, gleichmäßig über die 2 Minuten verteilt. Am Ende blendet der Rest des Nebels aus, und man sieht das ganze Bild.
- Dazu steigen laufend Schaumbläschen 🫧 auf, und Glitzer ✨ blitzt auf.
- **Uhr:** Ein großer Ring zählt herunter (m:ss). In den letzten 10 Sekunden wird die Zahl pink und pocht, in den letzten 5 Sekunden tickt es.
- **Mund mit 2 Feldern:** **Linke Seite** und **Rechte Seite**, je **1 Minute** (`SEITENZEIT = 60000`). Absichtlich nur links und rechts, damit Kinder nicht durcheinanderkommen. Das aktive Feld wackelt und füllt sich mintgrün. Ein fertiges Feld bekommt ein ✅.
- **Ansagen** (Sprechblase und Vorlesen):
  - Start (Kiki): „Los geht’s! Wir fangen auf der linken Seite an.“
  - nach 1 Minute (Biskoti, mit Gong): „Jetzt putzt du auf der rechten Seite!“
  - auf jeder Seite nach 15, 30 und 45 Sekunden: ein Tipp (kleine Kreise, hinten nicht vergessen, innen putzen, oben und unten putzen, „Piep piep, das glänzt schon!“)
  - 10 Sekunden vor Schluss: „Noch 10 Sekunden, Endspurt!“
  - Ende (Kiki): „Blitzblank! Jetzt ausspucken. Super gemacht!“, dazu Fanfare und Konfetti
- Nach jedem fertigen Durchgang gibt es **einen Putz-Stern**. Die Sterne werden gezählt und auf der Startseite angezeigt.

## Teil 2: Zuckermonster-Jagd

- Eine Runde dauert **45 Sekunden** (`SPIELZEIT = 45000`).
- Auf Bild 2 tauchen Figuren auf, die herumflitzen und an den Rändern abprallen:

| Figur | Was passiert |
|---|---|
| 🦠 Zuckermonster | 1-mal wegwischen = 1 Punkt |
| 👾 lila Monster | 2-mal wegwischen (dazwischen kurz raus) = 3 Punkte |
| 🍭 Lolli | **nicht berühren!** Sonst 2 Punkte weniger |
| 🪥 goldene Zahnbürste | putzt alle Monster auf einmal weg, je 2 Punkte |

- **Wegwischen:** Mit der Maus einfach drüberfahren (der Mauszeiger ist eine kleine Zahnbürste 🪥) oder auf dem Handy mit dem Finger drüberwischen. Antippen und Klicken gehen auch. Auch schnelle Bewegungen zählen, weil die ganze Strecke zwischen zwei Mauspunkten geprüft wird. Ein Monster, das gerade erst aufgetaucht ist (unter 0,25 Sekunden), zählt noch nicht, damit man nicht aus Versehen etwas erwischt.
- **Combo:** Wer innerhalb von 1,3 Sekunden das nächste Monster erwischt, baut eine Combo auf. Ab 3 erscheint „Combo ×3!“, bei jeder 5. Combo gibt es 5 Extrapunkte und ein Lob von Kiki.
- Monster, die zu lange bleiben, werden blass, zappeln schneller und hauen dann ab (😝, zählt als „entwischt“).
- Mit der Zeit kommen die Monster schneller, in den letzten 10 Sekunden ist **Endspurt**.
- **Sterne am Ende:** ab 85 % erwischt ⭐⭐⭐, ab 60 % ⭐⭐, sonst ⭐. Der Rekord wird je Tempo-Stufe gespeichert.

**Tempo-Stufen** (in `STUFEN`):

| Stufe | Monster bleibt so lange | Neues Monster etwa alle |
|---|---|---|
| 🐢 Leicht | 3,4 Sekunden | 0,76 Sekunden |
| 🐇 Mittel | 2,3 Sekunden | 0,58 Sekunden |
| 🚀 Schnell | 1,6 Sekunden | 0,43 Sekunden |

---

## Vorlesen in drei Sprachen

- Die App benutzt die **eingebaute Vorlese-Stimme des Geräts** (Web Speech API, `speechSynthesis`). Sie braucht dafür kein Internet und keinen Schlüssel.
- Sie sucht eine Stimme in der gewählten Sprache (`de-DE`, `en-GB`, `el-GR`). Schöne Online-Stimmen (zum Beispiel „Natural“ im Edge-Browser) nimmt sie bevorzugt.
- **Fehlt die Stimme**, liest die App lieber nicht vor, statt dass zum Beispiel die deutsche Stimme Griechisch vorliest. Oben erscheint dann ein gelber Hinweis, wie man die Stimme dazuholt:
  Windows-Einstellungen → Zeit und Sprache → Sprache → **Stimmen hinzufügen** → Englisch bzw. Griechisch. Danach den Browser neu starten.
- Auf Handys und Tablets sind die Stimmen meistens schon da.
- Jede Figur klingt etwas anders (Tonhöhe): Kiki 1,35, Mick 1,0, Biskoti 1,7.
- Emojis werden vor dem Vorlesen herausgefiltert.

## Ton und Musik

Alle Geräusche und die Melodie werden im Browser selbst erzeugt (Web Audio API), es gibt keine Musikdateien. Die Melodie ist eine eigene, kleine fröhliche Tonfolge (32 Schritte plus leiser Bass), die sich wiederholt, sehr leise, damit man das Vorlesen gut hört.

## Was sich die App merkt (im Browser, `localStorage`)

| Name | Bedeutung |
|---|---|
| `kikiSprache` | gewählte Sprache (gilt für alle kiki-Spiele) |
| `kikiVorlesen` | Vorlesen an/aus |
| `kikiTon` | Ton an/aus |
| `kikiZahnMusik` | Musik an/aus |
| `kikiZahnStufe` | gewähltes Tempo |
| `kikiZahnBildTimer` / `kikiZahnBildSpiel` | ausgesuchtes Bild für Timer und Spiel |
| `kikiPutzSterne` | Zahl der gesammelten Putz-Sterne |
| `kikiZuckerRekord0/1/2` | Rekord je Tempo-Stufe |

Es werden keine persönlichen Daten gespeichert oder verschickt.

## Aussehen

- Farben: Flieder/Lila `#7049b8`, Mint `#b8ecd9`, Türkis `#0a6f6f`, Gelb `#ffe9a8`, Rosa für den Mund und den Beenden-Knopf
- Schrift: Segoe UI / Systemschrift, große Knöpfe, runde Ecken
- funktioniert auf Laptop, Tablet und Handy (unter 760 Pixel Breite steht alles untereinander)

## Figuren (Schreibweise beachten!)

- **Kiki**: Mädchen mit blau-blonden Locken
- **Mick**: Junge mit Brille (auch allein auf Bild 3)
- **Biskoti**: der kleine Roboter mit weißem Gesicht und Kopfhörern (immer B-I-S-K-O-T-I schreiben, nie „Biscotti“, „Pico“ oder „Philo“)

## Texte ändern

Alle Texte stehen in `index.html` im Abschnitt **`TEXTE`**, getrennt nach `de`, `en` und `el`. Wer einen Satz ändert, sollte ihn in allen drei Sprachen ändern.

---

## Kurzauftrag zum Nachbauen (für eine andere KI)

> Baue eine Zahnputz-App für Kinder als **eine einzige HTML-Datei** (HTML, CSS und JavaScript, ohne Bibliotheken und ohne Internet). Sprachen: Deutsch, Englisch und Griechisch, umschaltbar oben und per `?sprache=`. Alle Sätze werden in einer Sprechblase angezeigt **und** mit `speechSynthesis` in der richtigen Sprache vorgelesen. Fehlt die Stimme, wird nicht vorgelesen, und ein Hinweis erklärt, wie man sie in Windows dazuholt. Oben immer sichtbar: Sprache, großer Knopf „Vorlesen an/aus“, „Ton an/aus“, „Musik an/aus“ (leise, selbst erzeugte Melodie mit Web Audio) und ein großer Knopf „❓ Hilfe“, der passende Erklärungen zeigt, vorliest und das Spiel solange anhält. Kein Shop-Knopf.
> Startseite mit zwei großen Karten. Unter jedem großen Bild eine Reihe kleiner Bilder zum Aussuchen (4 Bilder, Querformat und quadratisch gemischt). Das gewählte Bild wird für Timer bzw. Spiel benutzt, und der Rahmen passt sich dem Bildformat an, ohne etwas abzuschneiden:
> 1. **Putz-Timer** (Bild 1): 2 Minuten. Über dem Bild liegt ein beschlagener Spiegel (Canvas), der gleichmäßig in zufälliger Rasterreihenfolge freigewischt wird. Großer Countdown-Ring. Ein Mund mit nur 2 Feldern (linke Seite, rechte Seite, je 1 Minute), das aktive Feld leuchtet. Nach 1 Minute sagt Biskoti „Jetzt putzt du auf der rechten Seite!“, Tipps zwischendurch, „Noch 10 Sekunden“, Ende mit Fanfare, Konfetti und einem Putz-Stern.
> 2. **Zuckermonster-Jagd** (Bild 2): 45 Sekunden. Monster 🦠 (1 Punkt) und 👾 (2 Wischer, 3 Punkte) flitzen über das Bild und werden mit Maus oder Finger **weggewischt** (Drüberfahren genügt, Zahnbürsten-Mauszeiger). Lolli 🍭 nicht berühren (−2). Goldene Zahnbürste 🪥 räumt alles ab. Combos, wachsendes Tempo, Endspurt, 3 Tempo-Stufen, Sterne und Rekord am Ende.
> Auf jeder Spielseite große Knöpfe „✖ Beenden“ und „⏸ Pause“, am Ende „🔁 Nochmal“ und „🏠 Startseite“. Bilder immer ganz zeigen, nie abschneiden. Farben Flieder, Mint und Türkis. Figuren: Kiki, Mick und Biskoti (genau so geschrieben).
