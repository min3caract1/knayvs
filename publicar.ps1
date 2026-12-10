# ------------------------------------------------------------------
#  Publica los cambios de esta carpeta (sitio-web) en internet:
#      https://min3caract1.github.io/knayvs/
#
#  Uso, desde PowerShell en la carpeta sitio-web:
#      powershell -ExecutionPolicy Bypass -File publicar.ps1 "que cambiaste"
#
#  Copia todo a C:\Users\Kevin Madrid\knayvs-web (la copia que se sube a GitHub,
#  fuera de Documentos para que la proteccion de Windows no bloquee a Git),
#  guarda los cambios y los sube. En 1-2 minutos se ve en la pagina.
#
#  Con -SoloPreparar copia todo a knayvs-web pero no lo sube (para probarlo
#  antes con: servidor-local.ps1 -Root "C:\Users\Kevin Madrid\knayvs-web").
# ------------------------------------------------------------------
param([string]$Mensaje = "Actualizar sitio", [switch]$SoloPreparar)

$origen  = $PSScriptRoot
$destino = "C:\Users\Kevin Madrid\knayvs-web"
$tools   = "C:\Users\Kevin Madrid\herramientas"
$env:PATH = "$tools\git\cmd;$tools\gh\bin;$env:PATH"

robocopy $origen $destino /MIR /XD .git "$destino\juego\musica" /XF .gdignore .nojekyll index.wasm "index.parte*.wasm" /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) {
    Write-Host "No se pudieron copiar los archivos (robocopy: $LASTEXITCODE)."
    exit 1
}

# El motor del juego (index.wasm, unos 36 MB) se sube en pedazos de maximo 20 MB,
# porque Cloudflare Pages no acepta archivos de mas de 25 MB. juego/knayvs-wasm.js
# los vuelve a unir en el navegador; aqui se le escribe la lista de pedazos.
$wasm = Join-Path $origen "juego\index.wasm"
$juegoDestino = Join-Path $destino "juego"
$bytes = [IO.File]::ReadAllBytes($wasm)
$numPartes = [Math]::Ceiling($bytes.Length / 20MB)
$tamParte = [Math]::Ceiling($bytes.Length / $numPartes)
Remove-Item (Join-Path $juegoDestino "index.wasm"), (Join-Path $juegoDestino "index.parte*.wasm") -ErrorAction SilentlyContinue
$partes = @()
for ($i = 0; $i -lt $numPartes; $i++) {
    $inicio = $i * $tamParte
    $largo = [Math]::Min($tamParte, $bytes.Length - $inicio)
    $pedazo = New-Object byte[] $largo
    [Array]::Copy($bytes, $inicio, $pedazo, 0, $largo)
    $nombre = "index.parte$($i + 1).wasm"
    [IO.File]::WriteAllBytes((Join-Path $juegoDestino $nombre), $pedazo)
    $partes += "'$nombre'"
}
$cargador = Join-Path $juegoDestino "knayvs-wasm.js"
$texto = [IO.File]::ReadAllText($cargador)
$nuevo = $texto.Replace("var PARTES = [];", "var PARTES = [$($partes -join ', ')];")
if ($nuevo -eq $texto) {
    Write-Host "No encontre la lista de pedazos en juego\knayvs-wasm.js; no se publico nada."
    exit 1
}
[IO.File]::WriteAllText($cargador, $nuevo, (New-Object Text.UTF8Encoding $false))

if ($SoloPreparar) {
    Write-Host "Listo en $destino (sin subir). Motor en $numPartes pedazos."
    exit 0
}

# Las canciones van aparte del juego (juego/musica/<id>.ogg) para que la pagina
# abra rapido: el juego baja cada una cuando le toca sonar. Se copian desde
# la carpeta audio\musica del proyecto.
$musica = Join-Path (Split-Path $origen -Parent) "audio\musica"
robocopy $musica "$destino\juego\musica" *.ogg /MIR /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) {
    Write-Host "No se pudieron copiar las canciones (robocopy: $LASTEXITCODE)."
    exit 1
}

Push-Location $destino
try {
    git add -A
    $cambios = git status --porcelain
    if (-not $cambios) {
        Write-Host "No hay cambios que publicar."
        exit 0
    }
    git commit -q -m $Mensaje
    git push -q
    if ($LASTEXITCODE -ne 0) {
        Write-Host "No se pudo subir. Revisa tu internet o vuelve a iniciar sesion con: gh auth login"
        exit 1
    }
    Write-Host "Listo! En 1-2 minutos se actualiza https://min3caract1.github.io/knayvs/"
} finally {
    Pop-Location
}
