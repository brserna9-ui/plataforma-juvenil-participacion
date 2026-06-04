const selectCandidato = document.getElementById("candidatoVoto");
const btnRegistrarVoto = document.getElementById("btnRegistrarVoto");
const mensajeVoto = document.getElementById("mensajeVoto");
const contenedorVotos = document.getElementById("contenedorVotos");

function avisoServidorLocal() {
  if (window.location.protocol === "file:") {
    if (mensajeVoto) {
      mensajeVoto.textContent =
        "Abre http://localhost:3000/votar.html con el servidor activo (node server.js).";
    }
    return true;
  }
  return false;
}

async function cargarCandidatosEnSelect() {
  if (!selectCandidato || avisoServidorLocal()) {
    return;
  }

  try {
    const respuesta = await fetch("/api/candidatos");
    if (!respuesta.ok) {
      throw new Error("No se pudieron cargar los perfiles.");
    }

    const candidatos = await respuesta.json();

    candidatos.forEach(function (candidato) {
      const opcion = document.createElement("option");
      opcion.value = candidato.nombre;
      opcion.textContent = candidato.nombre;
      selectCandidato.appendChild(opcion);
    });
  } catch (error) {
    console.error(error);
  }
}

async function cargarVotos() {
  if (!contenedorVotos || avisoServidorLocal()) {
    return;
  }

  try {
    const respuesta = await fetch("/api/votos");
    if (!respuesta.ok) {
      throw new Error("No se pudieron cargar los votos.");
    }

    const votos = await respuesta.json();
    contenedorVotos.innerHTML = "";

    if (votos.length === 0) {
      contenedorVotos.innerHTML =
        "<p class=\"mensaje-vacio\">Aún no hay votos pedagógicos registrados.</p>";
      return;
    }

    votos.forEach(function (voto) {
      const tarjeta = document.createElement("div");
      tarjeta.classList.add("tarjeta-guardada");

      tarjeta.innerHTML = `
        <h3>${voto.candidato}</h3>
        <p><strong>ID ficticio:</strong> ${voto.identificacion}</p>
        <p><strong>Fecha:</strong> ${new Date(voto.fecha).toLocaleString("es-CO")}</p>
      `;

      contenedorVotos.appendChild(tarjeta);
    });
  } catch (error) {
    contenedorVotos.innerHTML =
      "<p class=\"mensaje-error\">Error al cargar votos. Verifica el servidor.</p>";
    console.error(error);
  }
}

if (btnRegistrarVoto && mensajeVoto) {
  btnRegistrarVoto.addEventListener("click", async function () {
    if (avisoServidorLocal()) {
      return;
    }

    const identificacion = document.getElementById("identificacionVoto").value.trim();
    const candidato = selectCandidato.value.trim();

    if (!identificacion || !candidato) {
      mensajeVoto.textContent = "Completa la identificación ficticia y elige un perfil.";
      return;
    }

    mensajeVoto.textContent = "Registrando voto...";

    try {
      const respuesta = await fetch("/api/votos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          identificacion: identificacion,
          candidato: candidato
        })
      });

      const resultado = await respuesta.json();
      mensajeVoto.textContent =
        resultado.mensaje || "No se pudo registrar el voto.";

      if (respuesta.ok) {
        document.getElementById("identificacionVoto").value = "";
        selectCandidato.value = "";
        await cargarVotos();
      }
    } catch (error) {
      mensajeVoto.textContent =
        "No se pudo conectar con el servidor. Ejecuta node server.js";
      console.error(error);
    }
  });

  cargarCandidatosEnSelect();
  cargarVotos();
}
