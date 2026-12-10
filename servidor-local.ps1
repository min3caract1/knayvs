# ------------------------------------------------------------------
#  Servidor local para ver la página (y el juego) en tu PC.
#  Uso, desde PowerShell en la carpeta sitio-web:
#      powershell -ExecutionPolicy Bypass -File servidor-local.ps1
#  y abre http://localhost:8080 en tu navegador. Ctrl+C para detener.
#  (Abrir index.html con doble clic no sirve: el juego necesita un servidor.)
# ------------------------------------------------------------------
param([int]$Port = 8080, [string]$Root = $PSScriptRoot)

$Root = (Resolve-Path $Root).Path.TrimEnd('\')
$tipos = @{
    ".html" = "text/html; charset=utf-8"; ".css" = "text/css; charset=utf-8"; ".js" = "text/javascript; charset=utf-8"
    ".json" = "application/json"; ".svg" = "image/svg+xml"; ".png" = "image/png"; ".jpg" = "image/jpeg"
    ".jpeg" = "image/jpeg"; ".webp" = "image/webp"; ".ico" = "image/x-icon"; ".wasm" = "application/wasm"
    ".pck" = "application/octet-stream"; ".txt" = "text/plain; charset=utf-8"; ".md" = "text/plain; charset=utf-8"
    ".ogg" = "audio/ogg"; ".mp3" = "audio/mpeg"; ".webmanifest" = "application/manifest+json"
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Knayvs: sirviendo $Root en http://localhost:$Port/  (Ctrl+C para detener)"

try {
    while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $res = $ctx.Response
        try {
            $ruta = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
            if ($ruta -eq '' -or $ruta.EndsWith('/')) { $ruta += 'index.html' }
            $archivo = [IO.Path]::GetFullPath((Join-Path $Root $ruta))
            $permitido = $archivo.StartsWith($Root)
            # Las canciones del juego (juego/musica/*.ogg) no se copian a sitio-web:
            # se toman de la carpeta audio\musica del proyecto (publicar.ps1 las sube)
            if ($ruta -like 'juego/musica/*' -and -not (Test-Path -LiteralPath $archivo -PathType Leaf)) {
                $musica = Join-Path (Split-Path $Root -Parent) 'audio\musica'
                $archivo = [IO.Path]::GetFullPath((Join-Path $musica (Split-Path $ruta -Leaf)))
                $permitido = $archivo.StartsWith($musica)
            }
            if (-not $permitido -or -not (Test-Path -LiteralPath $archivo -PathType Leaf)) {
                $res.StatusCode = 404
                $bytes = [Text.Encoding]::UTF8.GetBytes("404 - no encontrado")
                $res.OutputStream.Write($bytes, 0, $bytes.Length)
            } else {
                $ext = [IO.Path]::GetExtension($archivo).ToLower()
                $res.ContentType = if ($tipos.ContainsKey($ext)) { $tipos[$ext] } else { "application/octet-stream" }
                $res.Headers.Add("Cache-Control", "no-cache")
                $fs = [IO.File]::OpenRead($archivo)
                $res.ContentLength64 = $fs.Length
                $fs.CopyTo($res.OutputStream)
                $fs.Close()
            }
        } catch {
            Write-Host "Error: $($_.Exception.Message)"
        } finally {
            $res.Close()
        }
    }
} finally {
    $listener.Stop()
}
