const Paciente = require("../models/paciente.model");

const pacienteController = {
  async getAll(req, res) {
    try {
      const pacientes = await Paciente.getAll();
      res.json({ ok: true, data: pacientes });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async getById(req, res) {
    try {
      const paciente = await Paciente.getById(req.params.id);
      if (!paciente)
        return res
          .status(404)
          .json({ ok: false, message: "Paciente no encontrado" });
      res.json({ ok: true, data: paciente });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async create(req, res) {
    try {
      const { nombre, apellido, dni } = req.body;
      if (!nombre || !apellido || !dni)
        return res.status(400).json({
          ok: false,
          message: "Nombre, apellido y DNI son obligatorios",
        });
      const id = await Paciente.create(req.body);
      res.status(201).json({ ok: true, message: "Paciente creado", id });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY")
        return res
          .status(400)
          .json({ ok: false, message: "El DNI ya está registrado" });
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async update(req, res) {
    try {
      const affected = await Paciente.update(req.params.id, req.body);
      if (!affected)
        return res
          .status(404)
          .json({ ok: false, message: "Paciente no encontrado" });
      res.json({ ok: true, message: "Paciente actualizado" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async delete(req, res) {
    try {
      const affected = await Paciente.delete(req.params.id);
      if (!affected)
        return res
          .status(404)
          .json({ ok: false, message: "Paciente no encontrado" });
      res.json({ ok: true, message: "Paciente eliminado" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },
  async getHistorial(req, res) {
    try {
      const pool = require("../config/db");
      const id = req.params.id;

      const [paciente] = await pool.query(
        "SELECT * FROM pacientes WHERE id = ?",
        [id],
      );
      if (!paciente[0])
        return res
          .status(404)
          .json({ ok: false, message: "Paciente no encontrado" });

      const [citas] = await pool.query(
        `
        SELECT c.*, d.nombre AS dentista_nombre, d.apellido AS dentista_apellido
        FROM citas c
        JOIN dentistas d ON c.dentista_id = d.id
        WHERE c.paciente_id = ?
        ORDER BY c.fecha DESC, c.hora DESC
      `,
        [id],
      );

      const [tratamientos] = await pool.query(
        `
        SELECT t.*, d.nombre AS dentista_nombre, d.apellido AS dentista_apellido,
          COALESCE((SELECT SUM(monto) FROM pagos WHERE tratamiento_id = t.id), 0) AS total_pagado
        FROM tratamientos t
        JOIN dentistas d ON t.dentista_id = d.id
        WHERE t.paciente_id = ?
        ORDER BY t.fecha DESC
      `,
        [id],
      );

      const [pagos] = await pool.query(
        `
        SELECT pg.*, t.descripcion AS tratamiento_desc
        FROM pagos pg
        JOIN tratamientos t ON pg.tratamiento_id = t.id
        WHERE t.paciente_id = ?
        ORDER BY pg.fecha DESC
      `,
        [id],
      );

      const totalCobrado = pagos.reduce((s, p) => s + parseFloat(p.monto), 0);
      const totalDeuda = tratamientos.reduce(
        (s, t) => s + (parseFloat(t.costo) - parseFloat(t.total_pagado)),
        0,
      );

      res.json({
        ok: true,
        data: {
          paciente: paciente[0],
          citas,
          tratamientos,
          pagos,
          resumen: {
            totalCitas: citas.length,
            citasPendientes: citas.filter((c) => c.estado === "pendiente")
              .length,
            totalTratamientos: tratamientos.length,
            totalCobrado,
            totalDeuda: Math.max(totalDeuda, 0),
          },
        },
      });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },
};

module.exports = pacienteController;
