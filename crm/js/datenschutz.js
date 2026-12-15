/* Kleines CRM – Datenschutz (DSGVO) mit einem Klick
   Jede Person hat das Recht zu erfahren, welche Daten über sie gespeichert sind
   (Auskunft, Art. 15 DSGVO), und kann verlangen, dass sie gelöscht werden
   (Löschung, Art. 17 DSGVO). Beides geht hier mit einem Klick.
*/

// ---------- Bereich beim Kontakt ----------
function zeigeKontaktDatenschutz(k) {
  const bereich = document.getElementById('kontakt-datenschutz');
  if (!bereich) return;
  bereich.innerHTML = `
    <h3>🔒 Datenschutz</h3>
    <div class="datenschutz-kasten">
      <p><strong>Auskunft mit einem Klick:</strong> Fragt diese Person, welche Daten über sie gespeichert sind,
        erstellt der Knopf eine übersichtliche Seite mit <em>allen</em> Angaben: Kontaktdaten, Notizen, Aufgaben,
        Verkaufschancen und Dokumente. Die Seite kann ausgedruckt oder als PDF gespeichert werden.</p>
      <p><strong>Löschen mit einem Klick:</strong> Möchte die Person gelöscht werden, entfernt der Knopf den Kontakt
        mit allen Notizen, Aufgaben und Dokumenten. Bei Verkaufschancen bleibt nur der Betrag für die Statistik,
        die Verbindung zur Person wird entfernt.</p>
      <p class="klein-text">Alle Daten liegen nur auf diesem Computer. Es wird nichts ins Internet geschickt.
        Ausnahme: „Auf Karte zeigen“ öffnet Google Maps mit der Adresse, aber nur, wenn man darauf klickt.</p>
      <div class="zeile">
        <button class="knopf" type="button" id="btn-auskunft">📄 Datenauskunft erstellen</button>
        <button class="knopf gefahr" type="button" id="btn-komplett-loeschen">🗑️ Person komplett löschen</button>
      </div>
    </div>`;

  document.getElementById('btn-auskunft').addEventListener('click', () => datenauskunft(k));
  document.getElementById('btn-komplett-loeschen').addEventListener('click', () => kontaktKomplettLoeschen(k));
}

// ---------- Auskunft ----------
function datenauskunftHtml(k) {
  const betrieb = daten.einstellungen?.name || CRM_NAME;
  const zeile = (titel, wert) => wert ? `<tr><th>${titel}</th><td>${sicher(wert)}</td></tr>` : '';
  const abschnitt = (titel, eintraege) => `<h2>${titel}</h2>` +
    (eintraege.length ? '<ul>' + eintraege.map(e => `<li>${e}</li>`).join('') + '</ul>' : '<p class="leer">Keine Einträge.</p>');

  const notizen = (k.notizen || []).map(n => `${datumText(n.datum)}: ${sicher(n.text)}`);
  const aufgaben = daten.aufgaben.filter(a => a.kontaktId === k.id)
    .map(a => `${sicher(a.text)}${a.faellig ? ' (fällig ' + datumKurz(a.faellig) + ')' : ''}${a.erledigt ? ' – erledigt' : ''}`);
  const chancen = daten.chancen.filter(c => c.kontaktId === k.id)
    .map(c => `${sicher(c.titel)}: ${euro(c.wert)}, Stufe „${sicher(STUFEN.find(s => s.id === c.stufe)?.name || c.stufe)}“` +
      (c.gewonnenAm ? `, gewonnen am ${datumKurz(c.gewonnenAm)}` : ''));
  const dokumente = daten.dokumente.filter(d => d.kontaktId === k.id)
    .map(d => `${sicher(d.art)}: ${sicher(d.name)} (gespeichert am ${datumText(d.datum)})`);

  return `<!DOCTYPE html>
<html lang="de"><head><meta charset="UTF-8"><title>Datenauskunft ${sicher(k.name)}</title>
<style>
  body { font-family: system-ui, "Segoe UI", Arial, sans-serif; max-width: 760px; margin: 30px auto; padding: 0 20px; color: #222; line-height: 1.5; }
  h1 { font-size: 1.5rem; margin-bottom: 4px; }
  h2 { font-size: 1.1rem; margin-top: 26px; border-bottom: 1px solid #ccc; padding-bottom: 4px; }
  table { border-collapse: collapse; } th, td { text-align: left; padding: 4px 16px 4px 0; vertical-align: top; }
  th { color: #555; font-weight: 600; } .leer { color: #777; } .klein { color: #555; font-size: 0.9rem; }
  button { font: inherit; padding: 8px 16px; margin-top: 20px; cursor: pointer; }
  @media print { button { display: none; } }
</style></head><body>
  <h1>Auskunft über gespeicherte Daten</h1>
  <p class="klein">nach Art. 15 DSGVO · erstellt am ${new Date().toLocaleDateString('de-DE')} · von ${sicher(betrieb)}</p>
  <p>Über <strong>${sicher(k.name)}</strong> sind folgende Daten gespeichert:</p>
  <h2>Kontaktdaten</h2>
  <table>
    ${zeile('Name', k.name)}${zeile('Firma', k.firma)}${zeile('Straße', k.strasse)}
    ${zeile('PLZ / Ort', [k.plz, k.ort].filter(Boolean).join(' '))}${zeile('Telefon', k.telefon)}
    ${zeile('E-Mail', k.email)}${zeile('Kategorie', k.kategorie)}${zeile('Herkunft des Kontakts', k.quelle)}
  </table>
  ${abschnitt('Notizen', notizen)}
  ${abschnitt('Aufgaben und Wiedervorlagen', aufgaben)}
  ${abschnitt('Verkaufschancen und Aufträge', chancen)}
  ${abschnitt('Gespeicherte Dokumente', dokumente)}
  <h2>Wo werden die Daten gespeichert?</h2>
  <p>Die Daten werden ausschließlich lokal auf dem Computer von ${sicher(betrieb)} gespeichert
     und nicht an Dritte weitergegeben. Sie können jederzeit die Löschung verlangen.</p>
  <button onclick="window.print()">Drucken / als PDF speichern</button>
</body></html>`;
}

function datenauskunft(k) {
  const blob = new Blob([datenauskunftHtml(k)], { type: 'text/html;charset=utf-8' });
  window.open(URL.createObjectURL(blob), '_blank');
}

// ---------- Komplett löschen ----------
async function kontaktKomplettLoeschen(k) {
  const aufgaben = daten.aufgaben.filter(a => a.kontaktId === k.id).length;
  const dokumente = daten.dokumente.filter(d => d.kontaktId === k.id).length;
  const chancen = daten.chancen.filter(c => c.kontaktId === k.id).length;
  const teile = [
    'Kontaktdaten und Notizen',
    aufgaben ? `${aufgaben} Aufgabe(n)` : '',
    dokumente ? `${dokumente} Dokument(e)` : '',
  ].filter(Boolean).join(', ');
  const chancenText = chancen ? `\nBei ${chancen} Verkaufschance(n) wird die Verbindung zur Person entfernt (der Betrag bleibt für die Statistik).` : '';

  if (!confirm(`"${k.name}" komplett löschen?\n\nGelöscht werden: ${teile}.${chancenText}\n\nDas kann nicht rückgängig gemacht werden.`)) return;

  if (typeof dokumenteVonKontaktLoeschen === 'function') await dokumenteVonKontaktLoeschen(k.id);
  daten.aufgaben = daten.aufgaben.filter(a => a.kontaktId !== k.id);
  daten.chancen.forEach(c => { if (c.kontaktId === k.id) c.kontaktId = ''; });
  daten.kontakte = daten.kontakte.filter(x => x.id !== k.id);
  aktiveId = null;
  speichern();
  allesNeuZeigen();
  alert(`"${k.name}" wurde komplett gelöscht.\n\nTipp: Ältere Sicherungsdateien enthalten die Person noch. Nach dem nächsten „Sicherung speichern“ alte Sicherungen löschen.`);
}
