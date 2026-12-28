// EL BOTÓN DE ABAJO: silenciar todo

const botonSilencio = document.getElementById("silencio");
let silenciado = false;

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
