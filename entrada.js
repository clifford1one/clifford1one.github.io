// LA BANDADA
// El cursor es un pan y cada clic tira un pedazo. Después del primero llega
// una paloma rosada con un cartel: es alérgica. El primer pan que tiras con
// ella ahí no le toca. En el segundo sale corriendo y llega antes que todas.
// Cuando muere llega otra rosada, hasta completar MAX_ROSADAS.

const CANTIDAD = 6; // cuántas palomas azules hay
const DESVIO = 12; // cuánto se puede alejar el pan del lugar donde hiciste clic
const MAX_ROSADAS = 3; // cuántas rosadas llegan en total

const entrada = document.getElementById("entrada");
const palomas = []; // aquí se guardan todas
let rosada; // la rosada de ahora. La primera se crea después del primer pan
let rosadasQueLlegaron = 0;
let panesConRosada = 0; // cuántos panes has tirado desde que ella llegó

// hay personas que piden menos movimiento en su computador
const pocoMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- CREAR LAS PALOMAS ----------

// un número al azar entre min y max
function azar(min, max) {
  return min + Math.random() * (max - min);
}

// deja el número entre min y max: si se pasa, usa el límite
function entre(numero, min, max) {
  return Math.min(max, Math.max(min, numero));
}

function crearPaloma(color, x, y) {
  // tres cajas, una por movimiento: el lugar, el salto y el giro
  const caja = document.createElement("div");
  caja.className = "paloma";
  caja.innerHTML = '<div class="salto"><img alt=""></div>';
  entrada.append(caja);

  const paloma = {
    color: color,
    caja: caja,
    salto: caja.querySelector(".salto"),
    dibujo: caja.querySelector("img"),
    x: x, // en % del ancho
    y: y, // en % del alto, desde abajo
    ocupada: false, // true cuando va a buscar pan
    muerta: false,
    pausa: 350, // milisegundos entre un salto y el siguiente
  };

  paloma.dibujo.src = "img/paloma/" + color + ".png";
  ubicar(paloma, x, y);
  palomas.push(paloma);
  return paloma;
}

// ---------- MOVERSE ----------

function ubicar(paloma, x, y) {
  paloma.x = x;
  paloma.y = y;
  paloma.caja.style.left = x + "%";
  paloma.caja.style.bottom = y + "%";
  paloma.caja.style.zIndex = Math.round(100 - y); // la de más abajo tapa a las otras
  paloma.caja.style.scale = 1.2 - y / 100; // la de más atrás se ve más chica
}

function darSalto(paloma, x, y) {
  // el dibujo mira a la derecha: si va a la izquierda, gira como una hoja de papel
  if (x < paloma.x) paloma.dibujo.classList.add("izquierda");
  if (x > paloma.x) paloma.dibujo.classList.remove("izquierda");

  ubicar(paloma, x, y);
  if (pocoMovimiento) return;

  // se aplasta, sube estirada y cae aplastada
  paloma.salto.animate(
    [
      { transform: "scale(1.12, 0.85)" },
      { transform: "translateY(-32%) scale(0.95, 1.08)" },
      { transform: "translateY(0) scale(1.1, 0.88)" },
      { transform: "none" },
    ],
    { duration: paloma.pausa * 0.9 }
  );
}

// una paloma cualquiera da un saltito cerca de donde está
function pasear() {
  const paloma = palomas[Math.floor(azar(0, palomas.length))];
  if (paloma.ocupada || paloma.muerta) return;

  const x = entre(paloma.x + azar(-9, 9), 10, 90);
  const y = entre(paloma.y + azar(-5, 5), 16, 42);
  darSalto(paloma, x, y);
}

// ---------- TIRAR PAN ----------

// cada clic dentro de la entrada tira un pan
entrada.addEventListener("click", tirarPan);

function tirarPan(evento) {
  // pasa el lugar del clic de píxeles a %, igual que las palomas
  const caja = entrada.getBoundingClientRect();
  let x = ((evento.clientX - caja.left) / caja.width) * 100;
  const y = ((caja.bottom - evento.clientY) / caja.height) * 100;

  // con el teclado no hay lugar del clic (detail vale 0): cae en cualquier parte
  if (evento.detail === 0) x = azar(12, 88);

  // cae cerca de donde apuntaste, no exacto, y siempre en el suelo
  tirarMiga(
    entre(x + azar(-DESVIO, DESVIO), 10, 90),
    entre(y + azar(-DESVIO, DESVIO), 16, 40)
  );

  // el primer pan te hace entrar, y después llega el aviso
  if (entrada.classList.contains("completa")) {
    entrar();
    setTimeout(llegaLaRosada, 1500);
  }
}

function llegaLaRosada() {
  rosadasQueLlegaron++;
  panesConRosada = 0; // con cada rosada se cuenta de nuevo

  rosada = crearPaloma("rosada", -15, 20); // parte fuera de la caja
  rosada.ocupada = true; // mientras llega no come
  irA(rosada, azar(25, 75), 20, () => {
    rosada.ocupada = false; // ya llegó
  });

  entrada.classList.add("con-aviso"); // levanta el cartel
}

function tirarMiga(x, y) {
  // cuenta los panes solo si la rosada ya llegó. El segundo es para ella
  if (rosada && !rosada.ocupada) panesConRosada++;
  const esParaRosada = panesConRosada === 2 && !rosada.ocupada;
  if (esParaRosada) rosada.ocupada = true; // se queda quieta, mirando el pan

  const miga = document.createElement("div");
  miga.className = "miga";
  miga.style.left = x + "%";
  miga.style.bottom = y + "%";
  entrada.append(miga);

  // vuela desde tus manos (abajo, al centro) hasta su lugar
  if (!pocoMovimiento) {
    miga.animate(
      [
        { left: "50%", bottom: "-10%", scale: 3 },
        { left: (50 + x) / 2 + "%", bottom: "75%", scale: 2 },
        { left: x + "%", bottom: y + "%", scale: 1 },
      ],
      { duration: 800 }
    );
  }

  setTimeout(() => {
    if (esParaRosada) {
      correr(miga, x, y);
    } else {
      llamarPaloma(miga, x, y);
    }
  }, 850);
}

function llamarPaloma(miga, x, y) {
  const paloma = masCercana(x, y);

  // si están todas ocupadas, pregunta de nuevo en medio segundo
  if (!paloma) {
    setTimeout(() => llamarPaloma(miga, x, y), 500);
    return;
  }

  paloma.ocupada = true;
  irA(paloma, x, y, () => comer(paloma, miga));
}

// la rosada va súper rápido: da el mismo salto, pero espera mucho menos entre uno y otro
function correr(miga, x, y) {
  rosada.pausa = 70;
  rosada.caja.classList.add("corriendo");
  irA(rosada, x, y, () => {
    rosada.caja.classList.remove("corriendo");
    comer(rosada, miga);
  });
}

// busca entre las azules la que está más cerca del pan
function masCercana(x, y) {
  let elegida = null;
  let menorDistancia = 1000;

  for (const paloma of palomas) {
    if (paloma.ocupada || paloma.color === "rosada") continue; // esta no sirve, pasa a la siguiente

    const distancia = Math.hypot(paloma.x - x, paloma.y - y);
    if (distancia < menorDistancia) {
      menorDistancia = distancia;
      elegida = paloma;
    }
  }
  return elegida;
}

// avanza de a un salto. alLlegar es la función que se ejecuta al final del camino
function irA(paloma, x, y, alLlegar) {
  const faltaX = x - paloma.x;
  const faltaY = y - paloma.y;
  const saltos = Math.ceil(Math.hypot(faltaX, faltaY) / 10); // cada salto avanza 10

  if (saltos <= 1) {
    darSalto(paloma, x, y);
    setTimeout(alLlegar, paloma.pausa);
    return;
  }

  darSalto(paloma, paloma.x + faltaX / saltos, paloma.y + faltaY / saltos);
  setTimeout(() => irA(paloma, x, y, alLlegar), paloma.pausa);
}

function comer(paloma, miga) {
  miga.remove();
  paloma.dibujo.src = "img/paloma/" + paloma.color + "-come.png";

  setTimeout(() => {
    paloma.dibujo.src = "img/paloma/" + paloma.color + ".png";
    paloma.ocupada = false;
    if (paloma.color === "rosada") morir(paloma);
  }, 700);
}

function morir(paloma) {
  paloma.muerta = true;
  paloma.dibujo.src = "img/paloma/rosada-come.png"; // se queda con el ojo abierto
  paloma.caja.style.zIndex = 100; // que ninguna la tape
  paloma.caja.classList.add("muerta"); // la caída está en entrada.css

  // si todavía quedan rosadas, llega la siguiente
  if (rosadasQueLlegaron < MAX_ROSADAS) {
    setTimeout(llegaLaRosada, 1500);
  }
}

// ---------- PASAR A LA GRILLA ----------

function entrar() {
  if (!entrada.classList.contains("completa")) return; // ya estaba en la grilla

  // startViewTransition anima el cambio. Si el navegador es antiguo, ocurre de golpe
  if (document.startViewTransition) {
    document.startViewTransition(achicar);
  } else {
    achicar();
  }
}

function achicar() {
  entrada.classList.remove("completa");
}

// ---------- PARTIR ----------

// se reparten a lo ancho para que no partan amontonadas
for (let i = 1; i <= CANTIDAD; i++) {
  crearPaloma("azul", (100 / (CANTIDAD + 1)) * i, azar(16, 42));
}

if (!pocoMovimiento) {
  setInterval(pasear, 250);
}
