const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET — citas públicas de la semana (sin datos sensibles)
router.get("/semana", async (req, res) => {
  try {
    const { fechaInicio, fechaFin } = req.query;
    if (!fechaInicio || !fechaFin)
      return res
        .status(400)
        .json({ ok: false, message: "fechaInicio y fechaFin requeridos" });

    const [rows] = await pool.query(
      `
      SELECT 
        c.fecha, c.hora, c.duracion, c.motivo, c.estado,
        p.nombre AS paciente_nombre, p.apellido AS paciente_apellido,
        d.nombre AS dentista_nombre, d.apellido AS dentista_apellido
      FROM citas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN dentistas d ON c.dentista_id = d.id
      WHERE c.fecha BETWEEN ? AND ?
        AND c.estado != 'cancelada'
      ORDER BY c.fecha ASC, c.hora ASC
    `,
      [fechaInicio, fechaFin],
    );

    res.json({ ok: true, data: rows });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

// POST — solicitud de cita desde landing
router.post("/", async (req, res) => {
  try {
    const { nombre, telefono, email, motivo, fecha, hora } = req.body;
    if (!nombre || !telefono || !fecha || !hora)
      return res
        .status(400)
        .json({
          ok: false,
          message: "Nombre, teléfono, fecha y hora son obligatorios",
        });

    let [pacientes] = await pool.query(
      "SELECT id FROM pacientes WHERE telefono = ?",
      [telefono],
    );
    let paciente_id;

    if (pacientes.length > 0) {
      paciente_id = pacientes[0].id;
    } else {
      const partes = nombre.trim().split(" ");
      const pNombre = partes[0] || nombre;
      const pApell = partes.slice(1).join(" ") || "Sin apellido";
      const dni = "WEB-" + Date.now();
      const [result] = await pool.query(
        "INSERT INTO pacientes (nombre, apellido, dni, telefono, email) VALUES (?,?,?,?,?)",
        [pNombre, pApell, dni, telefono, email || null],
      );
      paciente_id = result.insertId;
    }

    const [dentistas] = await pool.query("SELECT id FROM dentistas LIMIT 1");
    if (dentistas.length === 0)
      return res
        .status(400)
        .json({ ok: false, message: "No hay dentistas registrados" });

    const dentista_id = dentistas[0].id;

    const [cita] = await pool.query(
      "INSERT INTO citas (paciente_id, dentista_id, fecha, hora, motivo, notas, duracion) VALUES (?,?,?,?,?,?,?)",
      [
        paciente_id,
        dentista_id,
        fecha,
        hora,
        motivo || "Evaluación dental",
        "Solicitud desde web",
        1,
      ],
    );

    res
      .status(201)
      .json({
        ok: true,
        message: "Cita solicitada correctamente",
        id: cita.insertId,
      });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
});

module.exports = router;
