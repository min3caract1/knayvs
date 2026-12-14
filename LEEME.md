# Sitio web de KNAYVS

> 🌐 **Publicada en: https://knayvs.pages.dev/** (Cloudflare Pages, el link para compartir)
> y en https://min3caract1.github.io/knayvs/ (GitHub Pages; con datos de Telcel no abre).
> Repositorio: https://github.com/min3caract1/knayvs (cuenta de GitHub `min3caract1`).
>
> **Para subir cambios** (después de editar algo en esta carpeta), en PowerShell:
> ```powershell
> cd "C:\Users\Kevin Madrid\Documents\KNAYVS GAME\sitio-web"
> ```
> ```powershell
> powershell -ExecutionPolicy Bypass -File publicar.ps1 "que cambiaste"
> ```
> El script copia todo a `C:\Users\Kevin Madrid\knayvs-web` (la copia que se sube), la sube a GitHub
> (en 1–2 minutos se ve) y después a Cloudflare con Wrangler (se ve al terminar). Usa Git, GitHub CLI y
> Wrangler portátiles de `C:\Users\Kevin Madrid\herramientas`. Si algún día dice que no hay sesión:
> - GitHub: `& 'C:\Users\Kevin Madrid\herramientas\gh\bin\gh.exe' auth login --web` y autoriza con el código.
> - Cloudflare: `& 'C:\Users\Kevin Madrid\herramientas\wrangler\node_modules\.bin\wrangler.cmd' login --device --scopes account:read user:read pages:write`,
>   abre el link que muestra, confirma el código y da *Authorize* (tienes 5 minutos).

Página oficial de la banda: datos, discos (con reproductores de Spotify), **el videojuego jugable**,
trayectoria, galería, videos, publicaciones de Instagram, merch (próximamente) y contacto.
Es un sitio "estático": puros archivos HTML/CSS/JS, sin servidor ni base de datos, así que se puede
publicar **gratis**.

```
sitio-web/
├─ index.html            ⭐ todo el contenido (cada sección tiene un comentario arriba)
├─ jugar.html            pantalla dedicada para jugar (la abre el celular al tocar "Jugar").
│                        En celular muestra una portada: un toque y el juego se abre en
│                        pantalla completa y en horizontal. Si sales de pantalla completa
│                        (botón "atrás"), el juego se pausa y vuelve la portada.
│                        En iPhone (no deja pantalla completa) el juego llena la pantalla y
│                        el botón ☰ abre el menú; pueden "Agregar a inicio" para jugar como app.
├─ manifest.webmanifest  datos para "Agregar a inicio" (abre jugar.html como app, horizontal)
├─ css/estilos.css       colores y diseño (los colores están hasta arriba, en :root)
├─ js/sitio.js           menú, botón "Jugar", videos, galería y publicaciones de Instagram
├─ js/controles-juego.js botón de música y volumen (se sincroniza con la pausa del juego)
├─ img/                  fotos del presskit (optimizadas), capturas del juego y arte
├─ juego/                el videojuego exportado desde Godot (no se edita a mano)
│  ├─ knayvs-audio.js    arreglo para que el audio suene en celulares — NO lo borres
│  ├─ knayvs-carga.js    pantalla de carga (porcentaje, avisos y "Reintentar") — NO lo borres
│  ├─ knayvs-wasm.js     une los pedazos del motor del juego (ver sección 3) — NO lo borres
│  │                     (Godot no genera estos tres; el juego los carga desde el preset "Web")
│  └─ musica/            NO está aquí: publicar.ps1 copia las canciones de audio\musica al subir
│                        (el juego web baja cada canción cuando le toca sonar)
├─ favicon.svg           ícono de la pestaña (la K de Knayvs)
└─ servidor-local.ps1    para ver la página en tu PC
```

---

## 1. Verla en tu computadora
Abrir `index.html` con doble clic **no** sirve: el juego necesita un servidor. En PowerShell:

```powershell
cd "C:\Users\Kevin Madrid\Documents\KNAYVS GAME\sitio-web"
```
```powershell
powershell -ExecutionPolicy Bypass -File servidor-local.ps1
```

Luego abre **http://localhost:8080** en tu navegador. Para detenerlo: `Ctrl + C`.

---

## 2. Cambiar contenido

| Quiero cambiar… | Dónde |
|---|---|
| Textos, bio, integrantes, trayectoria | `index.html` (busca la sección por su comentario, ej. `TRAYECTORIA`) |
| Agregar un hito a la trayectoria | Copia un bloque `<li class="hito">…</li>` y cambia fecha y texto |
| Fotos de la galería | Pon la foto en `img/` y copia un `<figure>…</figure>` en la sección `FOTOS` |
| Videos de YouTube | En `data-video="…"` pon el id del video (lo que va después de `watch?v=`) |
| Publicaciones de Instagram | En `js/sitio.js`, agrega los links a la lista `PUBLICACIONES_INSTAGRAM` |
| Discos de Spotify | En el `<iframe>` de cada disco, cambia el id del álbum en el link |
| Colores | Arriba de `css/estilos.css` (`--coral`, `--azul`, `--lima`…) |
| Botones de descarga (APK y PC) | En `index.html`, bloque `DESCARGAS` (solo cambia los tamaños si cambian; los links no) |

**Actualizar el juego:** en Godot, *Proyecto → Exportar → Web → Exportar proyecto*
(destino `sitio-web/juego/index.html`). Se reemplaza solo.
La versión web **no** lleva las canciones adentro (el preset "Web" excluye `audio/musica/*`) para
que abra rápido: así la página descarga ~11 MB en lugar de ~81 MB. Las canciones se suben aparte
con `publicar.ps1` y el juego baja cada una cuando le toca sonar. Si agregas una canción nueva,
basta con ponerla en `audio\musica` y publicar.

---

## 3. Publicarla gratis en internet

El juego pesa ~110 MB con todo y canciones. El archivo más grande, `juego/index.wasm` (el motor),
pesa 36 MB, pero `publicar.ps1` lo sube partido en pedazos de máximo 20 MB (`index.parte1.wasm`,
`index.parte2.wasm`) y `juego/knayvs-wasm.js` los une en el navegador. Así la misma copia sirve en
GitHub Pages y en Cloudflare Pages (que no acepta archivos de más de 25 MB).

> ⚠️ **Desde principios de diciembre de 2026, con datos móviles de Telcel las páginas de GitHub Pages
> no abren** (en iPhone sale "el servidor no responde"; con Wi-Fi u otras compañías sí abren). Por eso
> conviene tener la página también en **Cloudflare Pages** (opción C) y compartir ese link.

### Opción A — GitHub Pages (recomendada)
1. Crea una cuenta gratis en **github.com**.
2. Instala **GitHub Desktop** (gratis). La página web de GitHub solo deja subir archivos de 25 MB
   desde el navegador, y el juego pesa más; GitHub Desktop sí los sube (hasta 100 MB por archivo).
3. En GitHub Desktop: *File → New repository*, nombre `knayvs`, y como carpeta elige una copia de
   `sitio-web` (o la misma carpeta). *Publish repository* (que sea **público**).
4. En github.com, en el repositorio: *Settings → Pages → Branch: main / (root) → Save*.
5. En un par de minutos queda en `https://TU-USUARIO.github.io/knayvs/`.
Para actualizar: cambias archivos → en GitHub Desktop *Commit* y *Push*.

### Opción B — Netlify
1. Entra a **app.netlify.com/drop** (con cuenta gratis).
2. Arrastra la carpeta `sitio-web` completa a la página.
3. Te da un link como `https://knayvs.netlify.app` (puedes cambiar el nombre en *Site settings*).
Si algún archivo es rechazado por tamaño, usa la opción A.

### Opción C — Cloudflare Pages (la que usamos: https://knayvs.pages.dev)
Cuenta gratis en **dash.cloudflare.com** (la de Kevin, entrando con Google). El proyecto se llama
`knayvs` y se sube desde la PC con **Wrangler**, la herramienta de Cloudflare, instalada en
`C:\Users\Kevin Madrid\herramientas\wrangler`; `publicar.ps1` ya lo hace solo.
(Conectar Cloudflare directo al repositorio de GitHub no funcionó: GitHub daba error 500 al autorizar.)

### Dominio propio (opcional)
Un dominio como `knayvs.com` o `knayvs.mx` cuesta aprox. $15–25 USD al año (Porkbun, Namecheap,
Cloudflare, o Akky para `.mx`). Se conecta a GitHub Pages o Netlify desde sus ajustes de "Custom domain".

### Descargas: APK de Android e instalador de PC
Los dos pesan más de lo que GitHub deja meter junto con la página, así que están en
**GitHub Releases**: https://github.com/min3caract1/knayvs/releases
Los botones de la sección del juego usan links `.../releases/latest/download/NOMBRE`, que siempre
bajan la versión más nueva.

**Subir una versión nueva del juego** (después de cambiar algo en Godot):
1. **Web:** en Godot, *Proyecto → Exportar → Web* (como siempre).
2. **Android:** sube `version/code` y `version/name` en el preset "Android" y exporta a
   `C:\Users\Kevin Madrid\KnayvsAPK\Knayvs_La_Gira.apk`.
3. **PC:** exporta el preset "Windows" (queda en `C:\Users\Kevin Madrid\KnayvsPC\juego\`), cambia
   `AppVersion` en `instalador\knayvs.iss` y genera el instalador:
   ```powershell
   & "C:\Users\Kevin Madrid\herramientas\InnoSetup6\ISCC.exe" "C:\Users\Kevin Madrid\Documents\KNAYVS GAME\instalador\knayvs.iss"
   ```
4. **Súbelos** como versión nueva (cambia `v1.5` por el número que toque). Los nombres de archivo
   deben ser **los mismos** para que los botones de la página sigan funcionando:
   ```powershell
   & "C:\Users\Kevin Madrid\herramientas\gh\bin\gh.exe" release create v1.5 "C:\Users\Kevin Madrid\KnayvsAPK\Knayvs_La_Gira.apk" "C:\Users\Kevin Madrid\KnayvsPC\Knayvs_La_Gira_Instalador.exe" --repo min3caract1/knayvs --title "Knayvs: La Gira 1.5" --notes "Qué cambió"
   ```
5. Si cambiaron los tamaños, actualízalos en el bloque `DESCARGAS` de `index.html` y publica la página.

> El instalador de PC no tiene firma digital (cuesta dinero cada año), por eso Windows muestra
> "Windows protegió tu PC" la primera vez: se continúa con *Más información → Ejecutar de todas formas*.
> También pueden subir el juego a **itch.io** para que más gente lo encuentre.

---

## 4. Merch (cuando estén listos)
La sección **Merch** ya tiene las tarjetas de producto con el sello "Próximamente" y botones para apartar
por Instagram o correo. Para vender en línea sin programar nada:

| Opción | Costo | Cómo se conecta a la página |
|---|---|---|
| **Mercado Pago – Link de pago** | Sin mensualidad, comisión por venta | Cada producto con un botón "Comprar" que abre su link |
| **Stripe – Payment Links** | Sin mensualidad, comisión por venta | Igual: un link por producto |
| **Tienda Nube** | Plan gratis disponible | Tienda aparte; enlázala desde el botón de Merch |
| **Shopify** | Mensualidad | Tienda completa (inventario, envíos); se puede usar su "Buy Button" |

Para empezar, lo más fácil es **Mercado Pago o Stripe**: cambian "Próximamente" por el precio y el
botón por el link de pago. El envío y el inventario lo manejan ustedes.

---

## 5. Antes de publicar, revisen
- Que los textos de la **trayectoria** estén bien (las fechas salieron del presskit; agreguen tocadas y fechas que falten).
- El **correo de contacto** (`knivesbanda@gmail.com`, el del presskit) va a quedar público.
- Las fotos son las del presskit; si algún integrante prefiere que no salga alguna, solo quítenla de la galería.
