// hace aparecer la pagina de proyecto
function abrirProyecto(id) {
  document.getElementById(id).showModal();

  // rainyDays empieza a correr recién al abrir su ficha
  if (id === "rainy") {
    marcoRainy.src = "rainyDays/index.html";
  }

  // lo mismo con Voluntad Guiada
  if (id === "voluntad") {
    marcoVoluntad.src = "voluntad/index.html";
  }
}

// hace cerrar la pagina de proyecto
function cerrarProyecto(id) {
  document.getElementById(id).close();
}

// al cerrar la ficha de rainyDays, vacía el iframe para que pare la música
const marcoRainy = document.getElementById("marco-rainy");

document.getElementById("rainy").addEventListener("close", function () {
  marcoRainy.src = "about:blank";
});

// al cerrar la ficha de Voluntad Guiada, vacía el iframe para que pare el video
const marcoVoluntad = document.getElementById("marco-voluntad");

document.getElementById("voluntad").addEventListener("close", function () {
  marcoVoluntad.src = "about:blank";
});
