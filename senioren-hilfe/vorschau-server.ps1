# =====================================================================
#  Mini-Webserver für die Vorschau von Senioren-Hilfe per WhatsApp
#  Start:  powershell -ExecutionPolicy Bypass -File vorschau-server.ps1
#  Dann im Browser öffnen:  http://localhost:5191
#  (Nötig, weil Browser JavaScript-Module nicht direkt von der Festplatte laden.)
# =====================================================================
param([int]$Port = 5191)

$wurzel = $PSScriptRoot
$typen = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.json' = 'application/json'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.webp' = 'image/webp'; '.svg' = 'image/svg+xml'; '.ico' = 'image/x-icon'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Senioren-Hilfe per WhatsApp laeuft auf http://localhost:$Port  (Beenden mit Strg+C)"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    try {
      $pfad = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
      if ($pfad -eq '') { $pfad = 'index.html' }
      $datei = [System.IO.Path]::GetFullPath((Join-Path $wurzel $pfad))
      # Sicherheit: nur Dateien aus diesem Ordner ausliefern
      if ($datei.StartsWith($wurzel) -and (Test-Path $datei -PathType Leaf)) {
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
