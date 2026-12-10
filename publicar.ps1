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
# ------------------------------------------------------------------
param([string]$Mensaje = "Actualizar sitio")

$origen  = $PSScriptRoot
$destino = "C:\Users\Kevin Madrid\knayvs-web"
$tools   = "C:\Users\Kevin Madrid\herramientas"
$env:PATH = "$tools\git\cmd;$tools\gh\bin;$env:PATH"

robocopy $origen $destino /MIR /XD .git "$destino\juego\musica" /XF .gdignore .nojekyll /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) {
    Write-Host "No se pudieron copiar los archivos (robocopy: $LASTEXITCODE)."
    exit 1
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
