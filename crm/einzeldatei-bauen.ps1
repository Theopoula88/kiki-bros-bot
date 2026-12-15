# =====================================================================
#  Setzt das ganze CRM zu EINER Datei zusammen: kleines-crm.html
#  Start: Rechtsklick auf diese Datei -> "Mit PowerShell ausführen"
#
#  Was passiert: index.html wird gelesen. Statt der Verweise auf
#  css/crm.css und js/*.js wird deren Inhalt direkt hineinkopiert.
#  Die fertige Datei kann man per Doppelklick öffnen, weitergeben
#  oder einer anderen KI geben.
#
#  Nach jeder Änderung am CRM dieses Skript noch einmal ausführen.
# =====================================================================

$ordner  = $PSScriptRoot
$utf8    = New-Object System.Text.UTF8Encoding($false)   # UTF-8 ohne unsichtbares Startzeichen
$html    = [IO.File]::ReadAllText((Join-Path $ordner 'index.html'), $utf8)

# 1) Stylesheet hineinkopieren
$cssTag  = '<link rel="stylesheet" href="css/crm.css">'
$css     = [IO.File]::ReadAllText((Join-Path $ordner 'css\crm.css'), $utf8)
if (-not $html.Contains($cssTag)) { throw "Verweis auf css/crm.css nicht gefunden." }
$html    = $html.Replace($cssTag, "<style>`n$css`n</style>")

# 2) Alle Skripte hineinkopieren (in derselben Reihenfolge wie in index.html)
$treffer = [regex]::Matches($html, '<script src="(js/[^"]+\.js)"></script>')
if ($treffer.Count -eq 0) { throw "Keine Skripte gefunden." }
foreach ($t in $treffer) {
  $pfad = Join-Path $ordner ($t.Groups[1].Value -replace '/', '\')
  $js   = [IO.File]::ReadAllText($pfad, $utf8)
  if ($js -match '</script') { throw "$($t.Groups[1].Value) enthält '</script' und kann nicht eingebettet werden." }
  $html = $html.Replace($t.Value, "<script>`n// ===== $($t.Groups[1].Value) =====`n$js`n</script>")
}

# 3) Hinweis oben in die Datei schreiben
$stand = Get-Date -Format 'dd.MM.yyyy HH:mm'
$html  = $html.Replace('<!DOCTYPE html>', "<!DOCTYPE html>`n<!-- Kleines CRM als Einzeldatei, erstellt am $stand aus index.html, css/ und js/. Nicht direkt bearbeiten: Änderungen in den Einzeldateien machen und einzeldatei-bauen.ps1 erneut ausführen. -->")

$ziel = Join-Path $ordner 'kleines-crm.html'
[IO.File]::WriteAllText($ziel, $html, $utf8)
$kb = [math]::Round((Get-Item $ziel).Length / 1KB)
Write-Host "Fertig: kleines-crm.html ($kb KB) mit $($treffer.Count) Skripten."
