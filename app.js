const botonMensaje = document.getElementById("btnMensaje");
const mensajeClase = document.getElementById("mensajeClase");

botonMensaje.addEventListener("click", function () {
  mensajeClase.textContent =
    "Clase 27: avanzamos en la estructura del proyecto conectando HTML, CSS y JavaScript.";
});
const botonesPerfil = document.querySelectorAll(".btnPerfil");
const detallePerfil = document.getElementById("detallePerfil");

botonesPerfil.forEach(function (boton) {
  boton.addEventListener("click", function () {
    const perfil = boton.getAttribute("data-perfil");

    detallePerfil.innerHTML = `
      <h3>Información del perfil</h3>
      <p><strong>Perfil seleccionado:</strong> ${perfil}</p>
      <p>
        Este perfil es ficticio y se utiliza únicamente como parte de una práctica académica
        para aprender a construir interfaces de participación ciudadana.
      </p>
      <p>
        No corresponde a una candidatura real, no permite votar y no debe usar datos personales reales.
      </p>
    `;
  });
});
const btnGuardarCandidato = document.getElementById("btnGuardarCandidato");
const mensajeGuardado = document.getElementById("mensajeGuardado");
const contenedorCandidatosGuardados = document.getElementById(
  "contenedorCandidatosGuardados"
);

function avisoServidorLocal() {
  if (window.location.protocol === "file:") {
    if (mensajeGuardado) {
      mensajeGuardado.textContent =
        "Para guardar perfiles abre http://localhost:3000 (no abras el HTML directo). En la terminal ejecuta: node server.js";
    }
    return true;
  }
  return false;
}

async function cargarCandidatosGuardados() {
  if (!contenedorCandidatosGuardados) {
    return;
  }

  if (avisoServidorLocal()) {
    return;
  }

  try {
    const respuesta = await fetch("/api/candidatos");

    if (!respuesta.ok) {
      throw new Error("No se pudieron cargar los perfiles guardados.");
    }

    const candidatos = await respuesta.json();

    if (!Array.isArray(candidatos)) {
      throw new Error("Respuesta inválida del servidor.");
    }

    contenedorCandidatosGuardados.innerHTML = "";

    candidatos.forEach(function (candidato) {
      const tarjeta = document.createElement("div");
      tarjeta.classList.add("tarjeta-guardada");

      tarjeta.innerHTML = `
      <h3>${candidato.nombre}</h3>
      <p><strong>Rol:</strong> ${candidato.rol}</p>
      <p><strong>Propuesta:</strong> ${candidato.propuesta}</p>
      <p><strong>Estado:</strong> ${candidato.estado}</p>
    `;

      contenedorCandidatosGuardados.appendChild(tarjeta);
    });
  } catch (error) {
    contenedorCandidatosGuardados.innerHTML =
      "<p class=\"mensaje-error\">Error al cargar perfiles. Verifica que el servidor esté activo.</p>";
    console.error(error);
  }
}

if (btnGuardarCandidato && mensajeGuardado) {
  btnGuardarCandidato.addEventListener("click", async function () {
    if (avisoServidorLocal()) {
      return;
    }

    const nombre = document.getElementById("nombreCandidato").value.trim();
    const rol = document.getElementById("rolCandidato").value.trim();
    const propuesta = document.getElementById("propuestaCandidato").value.trim();

    if (!nombre || !rol || !propuesta) {
      mensajeGuardado.textContent = "Completa nombre, rol y propuesta.";
      return;
    }

    mensajeGuardado.textContent = "Guardando...";

    try {
      const respuesta = await fetch("/api/candidatos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nombre: nombre,
          rol: rol,
          propuesta: propuesta
        })
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        mensajeGuardado.textContent =
          resultado.mensaje || "No se pudo guardar el perfil.";
        return;
      }

      mensajeGuardado.textContent =
        resultado.mensaje || "Perfil guardado correctamente.";

      document.getElementById("nombreCandidato").value = "";
      document.getElementById("rolCandidato").value = "";
      document.getElementById("propuestaCandidato").value = "";

      await cargarCandidatosGuardados();
    } catch (error) {
      mensajeGuardado.textContent =
        "No se pudo conectar con el servidor. Ejecuta node server.js y entra a http://localhost:3000";
      console.error(error);
    }
  });

  cargarCandidatosGuardados();
} else {
  console.error("Faltan elementos del formulario en index.html");
}
