const pool = require("../config/db");

const Dentista = {
  async getAll() {
    const [rows] = await pool.query(
      "SELECT * FROM dentistas ORDER BY created_at DESC",
    );
    return rows;
  },

  async getById(id) {
    const [rows] = await pool.query("SELECT * FROM dentistas WHERE id = ?", [
      id,
    ]);
    return rows[0];
  },

  async create(data) {
    const { nombre, apellido, especialidad, telefono, email } = data;
    const [result] = await pool.query(
      "INSERT INTO dentistas (nombre, apellido, especialidad, telefono, email) VALUES (?,?,?,?,?)",
      [nombre, apellido, especialidad, telefono, email],
    );
    return result.insertId;
  },

  async update(id, data) {
    const { nombre, apellido, especialidad, telefono, email } = data;
    const [result] = await pool.query(
      "UPDATE dentistas SET nombre=?, apellido=?, especialidad=?, telefono=?, email=? WHERE id=?",
      [nombre, apellido, especialidad, telefono, email, id],
    );
    return result.affectedRows;
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM dentistas WHERE id = ?", [
      id,
    ]);
    return result.affectedRows;
  },
};

module.exports = Dentista;
