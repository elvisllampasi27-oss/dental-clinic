const Cita = require("../models/cita.model");

const citaController = {
  async getAll(req, res) {
    try {
      const { fecha, fechaInicio, fechaFin } = req.query;

      // Filtro por rango (para el horario semanal)
      if (fechaInicio && fechaFin) {
        const citas = await Cita.getByRangoFechas(fechaInicio, fechaFin);
        return res.json({ ok: true, data: citas });
      }

      // Filtro por fecha exacta (comportamiento original)
      const citas = fecha ? await Cita.getByFecha(fecha) : await Cita.getAll();
      res.json({ ok: true, data: citas });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async getById(req, res) {
    try {
      const cita = await Cita.getById(req.params.id);
      if (!cita)
        return res
          .status(404)
          .json({ ok: false, message: "Cita no encontrada" });
      res.json({ ok: true, data: cita });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async create(req, res) {
    try {
      const { paciente_id, dentista_id, fecha, hora } = req.body;
      if (!paciente_id || !dentista_id || !fecha || !hora)
        return res.status(400).json({
          ok: false,
          message: "Paciente, dentista, fecha y hora son obligatorios",
        });
      const id = await Cita.create(req.body);
      res.status(201).json({ ok: true, message: "Cita creada", id });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async update(req, res) {
    try {
      const affected = await Cita.update(req.params.id, req.body);
      if (!affected)
        return res
          .status(404)
          .json({ ok: false, message: "Cita no encontrada" });
      res.json({ ok: true, message: "Cita actualizada" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async updateEstado(req, res) {
    try {
      const { estado } = req.body;
      const estados = ["pendiente", "confirmada", "completada", "cancelada"];
      if (!estados.includes(estado))
        return res.status(400).json({ ok: false, message: "Estado no válido" });
      const affected = await Cita.updateEstado(req.params.id, estado);
      if (!affected)
        return res
          .status(404)
          .json({ ok: false, message: "Cita no encontrada" });
      res.json({ ok: true, message: "Estado actualizado" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async delete(req, res) {
    try {
      const affected = await Cita.delete(req.params.id);
      if (!affected)
        return res
          .status(404)
          .json({ ok: false, message: "Cita no encontrada" });
      res.json({ ok: true, message: "Cita eliminada" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },
};

module.exports = citaController;
