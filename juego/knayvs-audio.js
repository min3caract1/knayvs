/* ==================================================================
   KNAYVS: ayuda para que el audio del juego suene en celulares.
   Se carga antes que el juego (lo incluye el preset "Web" de Godot).
   - iPhone: pide modo "reproducción" para que se escuche aunque el
     celular esté en silencio (Safari 16.4 o más nuevo).
   - Todos: "despierta" el audio con cada toque o tecla, porque algunos
     navegadores lo dejan suspendido hasta que el usuario interactúa.
   Este archivo NO lo reemplaza Godot al exportar: no lo borres.
   ================================================================== */
(function () {
  try {
    if (navigator.audioSession) navigator.audioSession.type = "playback";
  } catch (e) { /* navegador sin Audio Session API */ }

  var Original = window.AudioContext || window.webkitAudioContext;
  if (!Original) return;
  var contextos = [];

  // Guardamos cada AudioContext que cree el juego para poder despertarlo
  var Envuelto = function (opciones) {
    var ctx = opciones === undefined ? new Original() : new Original(opciones);
    contextos.push(ctx);
    return ctx;
  };
  Envuelto.prototype = Original.prototype;
  window.AudioContext = Envuelto;
  if (window.webkitAudioContext) window.webkitAudioContext = Envuelto;

  function despertar() {
    for (var i = 0; i < contextos.length; i++) {
      var c = contextos[i];
      if (c.state !== "running" && c.state !== "closed" && c.resume) {
        c.resume().catch(function () {});
      }
    }
  }
  ["touchend", "pointerup", "pointerdown", "keydown", "click"].forEach(function (tipo) {
    window.addEventListener(tipo, despertar, true);
  });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) despertar();
  });

  // La página (jugar.html) lo llama al tocar "Jugar"
  window.knayvsDespertarAudio = despertar;

  // Para revisar desde la consola: estado del audio del juego
  window.knayvsEstadoAudio = function () {
    return contextos.map(function (c) { return c.state; });
  };
})();
