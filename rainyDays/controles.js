// LOS BOTONES DE ABAJO: pausar la música y silenciar todo
// weveGot es la canción (se carga en preload.js)

const botonPausa = document.getElementById("pausa");
const botonSilencio = document.getElementById("silencio");
let silenciado = false;

// pausa solo la canción: la lluvia sigue sonando
function pausarMusica() {
  if (weveGot.isPlaying()) {
    weveGot.pause();
    botonPausa.textContent = "▶ seguir música";
  } else {
    weveGot.loop();
    botonPausa.textContent = "❚❚ pausar música";
  }
}

// silencia todo: la canción y la lluvia
function silenciar() {
  silenciado = !silenciado; // cambia de false a true, y al revés

  if (silenciado) {
    outputVolume(0); // volumen general de p5.sound: 0 es nada y 1 es normal
    botonSilencio.textContent = "activar sonido";
  } else {
    outputVolume(1);
    botonSilencio.textContent = "silenciar";
  }
}
