const express = require("express");
const cors = require("cors");
require("dotenv").config();
require("./config/db");

const auth = require("./middlewares/auth.middleware");
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({
    message: "🦷 Clínica Dental API funcionando",
    version: "1.0.0",
    status: "ok",
  });
});

// Auth (pública)
app.use("/api/auth", require("./routes/auth"));

// Ruta pública de citas (landing)
app.use("/api/citas/publica", require("./routes/citas-publica"));

// Rutas protegidas
app.use("/api/pacientes", auth, require("./routes/pacientes"));
app.use("/api/dentistas", auth, require("./routes/dentistas"));
app.use("/api/citas", auth, require("./routes/citas"));
app.use("/api/tratamientos", auth, require("./routes/tratamientos"));
app.use("/api/logs", auth, require("./routes/logs"));
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
