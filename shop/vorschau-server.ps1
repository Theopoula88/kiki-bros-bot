# =====================================================================
#  Mini-Webserver für die Vorschau von kiki.bros.bot Shop
#  Start:  powershell -ExecutionPolicy Bypass -File vorschau-server.ps1
#  Dann im Browser öffnen:  http://localhost:5192
#  (Nötig, weil Browser JavaScript-Module nicht direkt von der Festplatte laden.)
#  Der Server liefert den GANZEN Projektordner aus, damit auch die Spiele und
#  der Finanzplaner (die neben dem Shop-Ordner liegen) in der Vorschau gehen.
#  Der Shop selbst liegt unter http://localhost:5192/shop/
# =====================================================================
param([int]$Port = 5192)

$wurzel = Split-Path $PSScriptRoot -Parent   # eine Ebene höher: der ganze Projektordner
$typen = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.json' = 'application/json'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.webp' = 'image/webp'; '.svg' = 'image/svg+xml'; '.ico' = 'image/x-icon'
  '.pdf' = 'application/pdf'; '.mp4' = 'video/mp4'; '.mp3' = 'audio/mpeg'; '.wav' = 'audio/wav'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "kiki.bros.bot Shop laeuft auf http://localhost:$Port  (Beenden mit Strg+C)"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    try {
      $pfad = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
      # Startseite und alte Adressen (ohne /shop/) zum Shop weiterleiten
      $ziel = $null
      if ($pfad -eq '') { $ziel = '/shop/' }
      elseif ($pfad -notlike '*/*' -and (Test-Path (Join-Path $PSScriptRoot $pfad) -PathType Leaf)) { $ziel = '/shop/' + $pfad + $ctx.Request.Url.Query }
      # Ordner ohne Schrägstrich am Ende (z. B. /profi-suche) -> mit Schrägstrich, sonst finden die Bilder nicht
      elseif (-not $pfad.EndsWith('/') -and (Test-Path (Join-Path $wurzel $pfad) -PathType Container)) { $ziel = '/' + $pfad + '/' }
      if ($ziel) { $ctx.Response.Redirect($ziel); Write-Host "302  /$pfad -> $ziel"; continue }
      if ($pfad.EndsWith('/')) { $pfad = $pfad + 'index.html' }
      $datei = [System.IO.Path]::GetFullPath((Join-Path $wurzel $pfad))
      # Sicherheit: nur Dateien aus diesem Ordner ausliefern
      # und keine versteckten Ordner wie .git, .claude oder .env-Dateien
      $versteckt = $pfad -match '(^|/)\.'
      if (-not $versteckt -and $datei.StartsWith($wurzel) -and (Test-Path $datei -PathType Leaf)) {
        $bytes = [System.IO.File]::ReadAllBytes($datei)
        $endung = [System.IO.Path]::GetExtension($datei).ToLower()
        $ctx.Response.ContentType = if ($typen.ContainsKey($endung)) { $typen[$endung] } else { 'application/octet-stream' }
        $ctx.Response.Headers.Add('Cache-Control', 'no-store')
        $ctx.Response.ContentLength64 = $bytes.Length   # Dateigröße vorher ansagen
        $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      } else {
        $ctx.Response.StatusCode = 404
      }
      Write-Host "$($ctx.Response.StatusCode)  /$pfad"
    } catch {
      Write-Host "Fehler bei /$pfad : $($_.Exception.Message)"
    } finally {
      $ctx.Response.Close()
    }
  }
} finally {
  $listener.Stop()
}
