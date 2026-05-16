const pool = require("../config/db");

const Paciente = {
  async getAll() {
    const [rows] = await pool.query(
      "SELECT * FROM pacientes ORDER BY created_at DESC",
    );
    return rows;
  },

  async getById(id) {
    const [rows] = await pool.query("SELECT * FROM pacientes WHERE id = ?", [
      id,
    ]);
    return rows[0];
  },

  async create(data) {
    const {
      nombre,
      apellido,
      dni,
      telefono,
      email,
      fecha_nacimiento,
      direccion,
    } = data;
    const [result] = await pool.query(
      "INSERT INTO pacientes (nombre, apellido, dni, telefono, email, fecha_nacimiento, direccion) VALUES (?,?,?,?,?,?,?)",
      [nombre, apellido, dni, telefono, email, fecha_nacimiento, direccion],
    );
    return result.insertId;
  },

  async update(id, data) {
    const {
      nombre,
      apellido,
      dni,
      telefono,
      email,
      fecha_nacimiento,
      direccion,
    } = data;
    const [result] = await pool.query(
      "UPDATE pacientes SET nombre=?, apellido=?, dni=?, telefono=?, email=?, fecha_nacimiento=?, direccion=? WHERE id=?",
      [nombre, apellido, dni, telefono, email, fecha_nacimiento, direccion, id],
    );
    return result.affectedRows;
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM pacientes WHERE id = ?", [
      id,
    ]);
    return result.affectedRows;
  },
};

module.exports = Paciente;
