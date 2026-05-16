const Dentista = require("../models/dentista.model");

const dentistaController = {
  async getAll(req, res) {
    try {
      const dentistas = await Dentista.getAll();
      res.json({ ok: true, data: dentistas });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async getById(req, res) {
    try {
      const dentista = await Dentista.getById(req.params.id);
      if (!dentista)
        return res
          .status(404)
          .json({ ok: false, message: "Dentista no encontrado" });
      res.json({ ok: true, data: dentista });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async create(req, res) {
    try {
      const { nombre, apellido, email } = req.body;
      if (!nombre || !apellido || !email)
        return res
          .status(400)
          .json({
            ok: false,
            message: "Nombre, apellido y email son obligatorios",
          });
      const id = await Dentista.create(req.body);
      res.status(201).json({ ok: true, message: "Dentista creado", id });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY")
        return res
          .status(400)
          .json({ ok: false, message: "El email ya está registrado" });
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async update(req, res) {
    try {
      const affected = await Dentista.update(req.params.id, req.body);
      if (!affected)
        return res
          .status(404)
          .json({ ok: false, message: "Dentista no encontrado" });
      res.json({ ok: true, message: "Dentista actualizado" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async delete(req, res) {
    try {
      const affected = await Dentista.delete(req.params.id);
      if (!affected)
        return res
          .status(404)
          .json({ ok: false, message: "Dentista no encontrado" });
      res.json({ ok: true, message: "Dentista eliminado" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },
};

module.exports = dentistaController;
