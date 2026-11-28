/* ==================================================================
   KNAYVS — controles de música y volumen del juego en la página.
   Funcionan en las dos direcciones:
   - Página -> juego: llama a window.knayvsAudio(musica, volumen) dentro del juego.
   - Juego -> página: el juego avisa con postMessage cuando cambias el sonido
     desde su menú de pausa, y los botones de la página se actualizan.
   Los ajustes se guardan en el navegador para la próxima visita.
   Cada control puede ser un elemento o una lista (por ejemplo, los de la
   barra de arriba y los de la portada del celular), y todos se sincronizan.
   ================================================================== */

function conectarControlesAudio({ obtenerMarco, botonMusica, deslizador, textoVolumen }) {
  const lista = (x) => (Array.isArray(x) ? x : [x]).filter(Boolean);
  const botones = lista(botonMusica);
  const deslizadores = lista(deslizador);
  const textos = lista(textoVolumen);
  let estado = { musica: true, volumen: 0.8 };
  try {
    const guardado = JSON.parse(localStorage.getItem("knayvs-audio"));
    if (guardado && typeof guardado.musica === "boolean") estado = guardado;
  } catch (e) { /* sin almacenamiento: usamos lo de fábrica */ }

  function pintar() {
    const porciento = Math.round(estado.volumen * 100);
    botones.forEach((b) => {
      b.textContent = estado.musica ? "♪ Música: sí" : "♪ Música: no";
      b.setAttribute("aria-pressed", String(estado.musica));
      b.classList.toggle("apagado", !estado.musica);
    });
    deslizadores.forEach((d) => { d.value = porciento; });
    textos.forEach((t) => { t.textContent = porciento + "%"; });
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

  botones.forEach((b) => b.addEventListener("click", () => {
    estado.musica = !estado.musica;
    pintar(); guardar(); enviar();
  }));
  deslizadores.forEach((d) => d.addEventListener("input", () => {
    estado.volumen = Number(d.value) / 100;
    pintar(); guardar(); enviar();
  }));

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
