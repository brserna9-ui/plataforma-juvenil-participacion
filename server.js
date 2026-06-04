const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const rutaCandidatos = path.join(__dirname, "data", "candidatos.json");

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

app.listen(PORT, function () {
  console.log("Servidor funcionando en http://localhost:" + PORT);
});