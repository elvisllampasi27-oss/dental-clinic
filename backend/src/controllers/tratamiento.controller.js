const Tratamiento = require("../models/tratamiento.model");
const Pago = require("../models/pago.model");

const tratamientoController = {
  async getAll(req, res) {
    try {
      const { paciente_id } = req.query;
      const data = paciente_id
        ? await Tratamiento.getByPaciente(paciente_id)
        : await Tratamiento.getAll();
      res.json({ ok: true, data });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async getById(req, res) {
    try {
      const tratamiento = await Tratamiento.getById(req.params.id);
      if (!tratamiento)
        return res
          .status(404)
          .json({ ok: false, message: "Tratamiento no encontrado" });
      const pagos = await Pago.getByTratamiento(tratamiento.id);
      const totalPagado = await Pago.getTotalByTratamiento(tratamiento.id);
      res.json({
        ok: true,
        data: {
          ...tratamiento,
          pagos,
          totalPagado,
          saldo: tratamiento.costo - totalPagado,
        },
      });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async create(req, res) {
    try {
      const { paciente_id, dentista_id, descripcion, costo, fecha } = req.body;
      if (!paciente_id || !dentista_id || !descripcion || !costo || !fecha)
        return res
          .status(400)
          .json({ ok: false, message: "Faltan campos obligatorios" });
      const id = await Tratamiento.create(req.body);
      res.status(201).json({ ok: true, message: "Tratamiento creado", id });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async update(req, res) {
    try {
      const affected = await Tratamiento.update(req.params.id, req.body);
      if (!affected)
        return res
          .status(404)
          .json({ ok: false, message: "Tratamiento no encontrado" });
      res.json({ ok: true, message: "Tratamiento actualizado" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async delete(req, res) {
    try {
      const tratamiento = await Tratamiento.getById(req.params.id);
      if (!tratamiento)
        return res
          .status(404)
          .json({ ok: false, message: "Tratamiento no encontrado" });
      // Eliminar pagos asociados primero (evita FK constraint error)
      const pool = require("../config/db");
      await pool.query("DELETE FROM pagos WHERE tratamiento_id = ?", [
        req.params.id,
      ]);
      const affected = await Tratamiento.delete(req.params.id);
      res.json({ ok: true, message: "Tratamiento eliminado" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  // Pagos
  async addPago(req, res) {
    try {
      const { monto, metodo, fecha } = req.body;
      if (!monto || !fecha)
        return res
          .status(400)
          .json({ ok: false, message: "Monto y fecha requeridos" });
      const tratamiento = await Tratamiento.getById(req.params.id);
      if (!tratamiento)
        return res
          .status(404)
          .json({ ok: false, message: "Tratamiento no encontrado" });
      const totalPagado = await Pago.getTotalByTratamiento(req.params.id);
      if (
        parseFloat(totalPagado) + parseFloat(monto) >
        parseFloat(tratamiento.costo)
      )
        return res.status(400).json({
          ok: false,
          message: "El pago excede el costo del tratamiento",
        });
      const id = await Pago.create({
        tratamiento_id: req.params.id,
        monto,
        metodo,
        fecha,
      });
      res.status(201).json({ ok: true, message: "Pago registrado", id });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async deletePago(req, res) {
    try {
      const affected = await Pago.delete(req.params.pagoId);
      if (!affected)
        return res
          .status(404)
          .json({ ok: false, message: "Pago no encontrado" });
      res.json({ ok: true, message: "Pago eliminado" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async getAllPagos(req, res) {
    try {
      const data = await Pago.getAll();
      res.json({ ok: true, data });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },
};

module.exports = tratamientoController;
