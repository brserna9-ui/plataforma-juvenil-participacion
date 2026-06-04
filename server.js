const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const rutaCandidatos = path.join(__dirname, "data", "candidatos.json");
const rutaVotos = path.join(__dirname, "data", "votos.json");

function leerCandidatos() {
  if (!fs.existsSync(rutaCandidatos)) {
    fs.mkdirSync(path.dirname(rutaCandidatos), { recursive: true });
    fs.writeFileSync(rutaCandidatos, "[]", "utf8");
    return [];
  }

  const data = fs.readFileSync(rutaCandidatos, "utf8");
  const candidatos = JSON.parse(data);

  if (!Array.isArray(candidatos)) {
    throw new Error("candidatos.json debe contener un arreglo []");
  }

  return candidatos;
}

function guardarCandidatos(candidatos) {
  fs.writeFileSync(rutaCandidatos, JSON.stringify(candidatos, null, 2));
}

function leerVotos() {
  if (!fs.existsSync(rutaVotos)) {
    fs.mkdirSync(path.dirname(rutaVotos), { recursive: true });
    fs.writeFileSync(rutaVotos, "[]", "utf8");
    return [];
  }

  const data = fs.readFileSync(rutaVotos, "utf8");
  const votos = JSON.parse(data);

  if (!Array.isArray(votos)) {
    throw new Error("votos.json debe contener un arreglo []");
  }

  return votos;
}

function guardarVotos(votos) {
  fs.writeFileSync(rutaVotos, JSON.stringify(votos, null, 2));
}

app.get("/api/candidatos", function (req, res) {
  try {
    const candidatos = leerCandidatos();
    res.json(candidatos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al leer candidatos.json" });
  }
});

app.post("/api/candidatos", function (req, res) {
  try {
    const nuevoCandidato = {
      id: Date.now(),
      nombre: req.body.nombre,
      rol: req.body.rol,
      propuesta: req.body.propuesta,
      estado: "Perfil de práctica académica"
    };

    if (!nuevoCandidato.nombre || !nuevoCandidato.rol || !nuevoCandidato.propuesta) {
      return res.status(400).json({
        mensaje: "Faltan datos obligatorios"
      });
    }

    const candidatos = leerCandidatos();
    candidatos.push(nuevoCandidato);
    guardarCandidatos(candidatos);

    res.status(201).json({
      mensaje: "Perfil guardado correctamente",
      candidato: nuevoCandidato
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al guardar el perfil en candidatos.json" });
  }
});

app.get("/api/votos", function (req, res) {
  try {
    const votos = leerVotos();
    res.json(votos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al leer votos.json" });
  }
});

app.post("/api/votos", function (req, res) {
  try {
    const identificacion = req.body.identificacion;
    const candidato = req.body.candidato;

    if (!identificacion || !candidato) {
      return res.status(400).json({
        mensaje: "Faltan datos: identificación o candidato"
      });
    }

    const votos = leerVotos();

    const yaVoto = votos.find(function (voto) {
      return voto.identificacion === identificacion;
    });

    if (yaVoto) {
      return res.status(400).json({
        mensaje: "Esta identificación ya registró un voto pedagógico"
      });
    }

    const nuevoVoto = {
      id: Date.now(),
      identificacion: identificacion,
      candidato: candidato,
      fecha: new Date().toISOString()
    };

    votos.push(nuevoVoto);
    guardarVotos(votos);

    res.status(201).json({
      mensaje: "Voto pedagógico guardado correctamente",
      voto: nuevoVoto
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al guardar el voto en votos.json" });
  }
});

app.listen(PORT, function () {
  console.log("Servidor funcionando en http://localhost:" + PORT);
});
