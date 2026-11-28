/* ==================================================================
   KNAYVS — interacciones del sitio
   ================================================================== */

/* ------------------------------------------------------------------
   PUBLICACIONES DE INSTAGRAM
   Copia aquí el link de las publicaciones que quieras mostrar
   (en Instagram: "..." > "Copiar enlace"). Ejemplo:
     "https://www.instagram.com/p/ABC123xyz/",
   ------------------------------------------------------------------ */
const PUBLICACIONES_INSTAGRAM = [
];

/* ------------------------------------------------------------------
   Menú en celular
   ------------------------------------------------------------------ */
const menuBoton = document.querySelector(".menu-boton");
const menu = document.getElementById("menu");
menuBoton.addEventListener("click", () => {
  const abierto = menu.classList.toggle("abierto");
  menuBoton.setAttribute("aria-expanded", String(abierto));
});
menu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    menu.classList.remove("abierto");
    menuBoton.setAttribute("aria-expanded", "false");
  })
);

/* Marca en el menú la sección que estás viendo */
const enlaces = new Map([...menu.querySelectorAll("a")].map((a) => [a.getAttribute("href").slice(1), a]));
const observador = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((e) => {
      const a = enlaces.get(e.target.id);
      if (a && e.isIntersecting) {
        enlaces.forEach((x) => x.classList.remove("activo"));
        a.classList.add("activo");
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
document.querySelectorAll("main section[id]").forEach((s) => observador.observe(s));

/* ------------------------------------------------------------------
   Videojuego: solo se carga al presionar "Jugar" (pesa ~110 MB)
   ------------------------------------------------------------------ */
const pantalla = document.getElementById("pantalla-juego");
const botonJugar = document.getElementById("boton-jugar");
const botonCompleta = document.getElementById("boton-pantalla-completa");
let marcoJuego = null;

// En celular el juego se abre en su propia pantalla (más grande y en horizontal)
const esCelular = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 820;

botonJugar.addEventListener("click", () => {
  if (esCelular) {
    location.href = "jugar.html";
    return;
  }
  marcoJuego = document.createElement("iframe");
  marcoJuego.src = "juego/index.html";
  marcoJuego.title = "Knayvs: La Gira";
  marcoJuego.allow = "autoplay; fullscreen; gamepad";
  marcoJuego.setAttribute("allowfullscreen", "");
  pantalla.appendChild(marcoJuego);
  botonJugar.remove();
  botonCompleta.hidden = false;
  // Al cargar, el teclado va directo al juego (sin tener que darle clic)
  marcoJuego.addEventListener("load", () => enfocarJuego(marcoJuego));
});

// Música sí/no y volumen (se sincronizan con la pausa del juego)
conectarControlesAudio({
  obtenerMarco: () => marcoJuego,
  botonMusica: document.getElementById("boton-musica"),
  deslizador: document.getElementById("volumen"),
  textoVolumen: document.getElementById("volumen-texto"),
});

botonCompleta.addEventListener("click", () => {
  const objetivo = marcoJuego || pantalla;
  (objetivo.requestFullscreen || objetivo.webkitRequestFullscreen || (() => {})).call(objetivo);
});

/* El botón del APK se desactiva mientras no tenga link */
const botonApk = document.getElementById("boton-apk");
botonApk.addEventListener("click", (e) => {
  if (botonApk.getAttribute("aria-disabled") === "true") e.preventDefault();
});

/* ------------------------------------------------------------------
   Videos de YouTube: se ve la miniatura y el video carga al tocarlo
   (más rápido y sin cookies de YouTube hasta que le das play)
   ------------------------------------------------------------------ */
document.querySelectorAll(".video-pantalla").forEach((boton) => {
  const id = boton.dataset.video;
  if (!id) return;
  boton.style.backgroundImage = `url("https://i.ytimg.com/vi/${id}/hqdefault.jpg")`;
  boton.addEventListener("click", () => {
    const caja = document.createElement("div");
    caja.className = "video-pantalla";
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
    iframe.title = boton.getAttribute("aria-label") || "Video de Knayvs";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.setAttribute("allowfullscreen", "");
    caja.appendChild(iframe);
    boton.replaceWith(caja);
  }, { once: true });
});

/* ------------------------------------------------------------------
   Publicaciones de Instagram (si agregaste links arriba)
   ------------------------------------------------------------------ */
if (PUBLICACIONES_INSTAGRAM.length > 0) {
  const zona = document.getElementById("instagram-zona");
  PUBLICACIONES_INSTAGRAM.forEach((url) => {
    const bloque = document.createElement("blockquote");
    bloque.className = "instagram-media";
    bloque.setAttribute("data-instgrm-permalink", url);
    bloque.setAttribute("data-instgrm-version", "14");
    const link = document.createElement("a");
    link.href = url;
    link.textContent = "Ver esta publicación en Instagram";
    bloque.appendChild(link);
    zona.appendChild(bloque);
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.instagram.com/embed.js";
  document.body.appendChild(script);
}

/* ------------------------------------------------------------------
   Galería con visor
   ------------------------------------------------------------------ */
const visor = document.getElementById("visor");
const visorImg = document.getElementById("visor-img");
const visorTexto = document.getElementById("visor-texto");
const fotos = [...document.querySelectorAll("#galeria img")];
let fotoActual = 0;

function mostrarFoto(i) {
  fotoActual = (i + fotos.length) % fotos.length;
  const foto = fotos[fotoActual];
  visorImg.src = foto.src;
  visorImg.alt = foto.alt;
  visorTexto.textContent = foto.alt;
}
fotos.forEach((foto, i) =>
  foto.closest("button").addEventListener("click", () => {
    mostrarFoto(i);
    visor.showModal();
  })
);
document.getElementById("visor-cerrar").addEventListener("click", () => visor.close());
document.getElementById("visor-anterior").addEventListener("click", () => mostrarFoto(fotoActual - 1));
document.getElementById("visor-siguiente").addEventListener("click", () => mostrarFoto(fotoActual + 1));
visor.addEventListener("click", (e) => { if (e.target === visor) visor.close(); });
document.addEventListener("keydown", (e) => {
  if (!visor.open) return;
  if (e.key === "ArrowLeft") mostrarFoto(fotoActual - 1);
  if (e.key === "ArrowRight") mostrarFoto(fotoActual + 1);
});

/* Año del pie de página */
document.getElementById("anio").textContent = new Date().getFullYear();
