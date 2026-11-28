/* ==================================================================
   KNAYVS — controles de música y volumen del juego en la página.
   Funcionan en las dos direcciones:
   - Página -> juego: llama a window.knayvsAudio(musica, volumen) dentro del juego.
   - Juego -> página: el juego avisa con postMessage cuando cambias el sonido
     desde su menú de pausa, y los botones de la página se actualizan.
   Los ajustes se guardan en el navegador para la próxima visita.
   ================================================================== */

function conectarControlesAudio({ obtenerMarco, botonMusica, deslizador, textoVolumen }) {
  let estado = { musica: true, volumen: 0.8 };
  try {
    const guardado = JSON.parse(localStorage.getItem("knayvs-audio"));
    if (guardado && typeof guardado.musica === "boolean") estado = guardado;
  } catch (e) { /* sin almacenamiento: usamos lo de fábrica */ }

  function pintar() {
    botonMusica.textContent = estado.musica ? "♪ Música: sí" : "♪ Música: no";
    botonMusica.setAttribute("aria-pressed", String(estado.musica));
    botonMusica.classList.toggle("apagado", !estado.musica);
    deslizador.value = Math.round(estado.volumen * 100);
    textoVolumen.textContent = Math.round(estado.volumen * 100) + "%";
  }

  function guardar() {
    try { localStorage.setItem("knayvs-audio", JSON.stringify(estado)); } catch (e) {}
  }

  // Manda los ajustes al juego. Regresa true si el juego ya estaba listo.
  function enviar() {
    try {
      const marco = obtenerMarco();
      const juego = marco && marco.contentWindow;
      if (juego && typeof juego.knayvsAudio === "function") {
        juego.knayvsAudio(estado.musica, estado.volumen);
        return true;
      }
    } catch (e) { /* el juego todavía no carga */ }
    return false;
  }

  botonMusica.addEventListener("click", () => {
    estado.musica = !estado.musica;
    pintar(); guardar(); enviar();
  });
  deslizador.addEventListener("input", () => {
    estado.volumen = Number(deslizador.value) / 100;
    pintar(); guardar(); enviar();
  });

  // El juego avisa cuando cambias el sonido desde su pausa
  window.addEventListener("message", (e) => {
    const d = e.data;
    if (d && d.knayvs === "audio") {
      estado = { musica: Boolean(d.musica), volumen: Math.min(1, Math.max(0, Number(d.volumen))) };
      pintar(); guardar();
    }
  });

  // En cuanto el juego carga, le mandamos los ajustes guardados
  const espera = setInterval(() => { if (enviar()) clearInterval(espera); }, 400);
  setTimeout(() => clearInterval(espera), 120000);

  pintar();
  return { enviar };
}

/* Le da el teclado al juego (sin tener que darle clic) */
function enfocarJuego(marco) {
  const enfocar = () => {
    marco.focus();
    try {
      const lienzo = marco.contentDocument.querySelector("canvas");
      if (lienzo) lienzo.focus();
    } catch (e) {}
  };
  enfocar();
  setTimeout(enfocar, 1500);
  setTimeout(enfocar, 4000);
}
