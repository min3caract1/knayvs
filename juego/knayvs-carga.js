/* ==================================================================
   KNAYVS: pantalla de carga del juego en el navegador.
   Se carga antes que el juego (lo incluye el preset "Web" de Godot).
   - Muestra el porcentaje de descarga en lugar de la barrita sola.
   - Si la descarga se detiene o tarda demasiado, explica qué pasa y
     muestra un botón para reintentar (recarga solo el juego).
   - Si el navegador no puede abrir el juego, lo dice en español.
   - Si la página se abrió dentro de Instagram, Facebook o TikTok,
     sugiere abrirla en Chrome o Safari (esos navegadores internos
     son los que más fallan con juegos).
   Este archivo NO lo reemplaza Godot al exportar: no lo borres.
   ================================================================== */
(function () {
  var ua = navigator.userAgent || "";
  var enAppSocial = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|musical_ly|BytedanceWebview|TikTok|Snapchat|Line\//i.test(ua);
  var AYUDA_APP = "Si abriste el enlace desde Instagram, Facebook o TikTok y no carga, ábrelo en Chrome o Safari: " +
    "toca los tres puntos (⋯) y elige «Abrir en el navegador».";

  var estilo = document.createElement("style");
  estilo.textContent =
    "#status{font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#f4efe6;" +
    "text-align:center;padding:0 24px;box-sizing:border-box}" +
    "#status-progress{position:static;width:78%;max-width:440px;height:12px;margin:14px 0 10px;accent-color:#ff4937}" +
    "#status-notice{display:none!important}" +
    ".kc-titulo{margin:0;font-size:30px;font-weight:900;letter-spacing:.06em;text-transform:uppercase;color:#ff4937}" +
    ".kc-texto{margin:0;font-size:15px;opacity:.92}" +
    ".kc-ayuda{margin:12px 0 0;max-width:460px;font-size:13px;line-height:1.45;opacity:.85}" +
    ".kc-detalle{margin:8px 0 0;max-width:460px;font-size:11px;opacity:.55}" +
    ".kc-boton{margin-top:14px;padding:10px 24px;border:0;border-radius:999px;background:#ff4937;color:#111114;" +
    "font:inherit;font-weight:800;font-size:15px;cursor:pointer}";
  document.head.appendChild(estilo);

  function crear(etiqueta, clase, texto) {
    var el = document.createElement(etiqueta);
    el.className = clase;
    el.textContent = texto || "";
    return el;
  }

  function iniciar() {
    var estado = document.getElementById("status");
    var barra = document.getElementById("status-progress");
    var aviso = document.getElementById("status-notice");
    if (!estado || !barra || !aviso) return;

    var titulo = crear("p", "kc-titulo", "Knayvs: La Gira");
    var texto = crear("p", "kc-texto", "Descargando el juego…");
    var ayuda = crear("p", "kc-ayuda", enAppSocial ? AYUDA_APP : "");
    var detalle = crear("p", "kc-detalle", "");
    var boton = crear("button", "kc-boton", "Reintentar");
    boton.type = "button";
    boton.style.display = "none";
    boton.onclick = function () { window.location.reload(); };
    estado.insertBefore(titulo, barra);
    estado.appendChild(texto);
    estado.appendChild(ayuda);
    estado.appendChild(detalle);
    estado.appendChild(boton);

    function pedirReintento(mensaje) {
      ayuda.textContent = mensaje + (enAppSocial ? " " + AYUDA_APP : "");
      boton.style.display = "inline-block";
    }

    var ultimo = -1;
    var desde = Date.now();
    var reloj = setInterval(function () {
      // Cuando el juego arranca, Godot quita esta pantalla y ya no hay nada que hacer
      if (!estado.parentNode) { clearInterval(reloj); return; }

      // Godot no pudo abrir el juego: lo explicamos en español
      if (aviso.style.display === "block") {
        clearInterval(reloj);
        barra.style.display = "none";
        var original = (aviso.textContent || "").replace(/\s+/g, " ").trim();
        if (/missing|WebGL/i.test(original)) {
          texto.textContent = "Este navegador o celular no puede abrir la versión web del juego.";
          ayuda.textContent = "Prueba con Chrome o Safari actualizados, o descarga la versión para Android o Windows " +
            "desde la página de Knayvs." + (enAppSocial ? " " + AYUDA_APP : "");
        } else {
          texto.textContent = "No se pudo abrir el juego.";
          pedirReintento("Revisa tu conexión a internet y vuelve a intentarlo.");
          boton.style.display = "inline-block";
        }
        detalle.textContent = original;
        return;
      }

      var conTotal = barra.hasAttribute("value") && barra.max > 0;
      var actual = conTotal ? barra.value : 0;
      var porcentaje = conTotal ? Math.min(100, Math.floor(actual * 100 / barra.max)) : 0;
      if (actual !== ultimo) { ultimo = actual; desde = Date.now(); }
      var quietoSeg = (Date.now() - desde) / 1000;

      if (porcentaje >= 100) {
        texto.textContent = "Abriendo el juego…";
        if (quietoSeg > 45) pedirReintento("Está tardando más de lo normal. Si no abre, toca Reintentar o cierra otras apps.");
      } else {
        texto.textContent = "Descargando el juego… " + porcentaje + " %";
        if (quietoSeg > 20) pedirReintento("La descarga se detuvo o tu internet está muy lento. Toca Reintentar.");
      }
    }, 250);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
