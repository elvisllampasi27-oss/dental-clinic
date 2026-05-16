const pool = require("../config/db");

const Tratamiento = {
  async getAll() {
    const [rows] = await pool.query(`
      SELECT t.*,
        p.nombre AS paciente_nombre, p.apellido AS paciente_apellido,
        d.nombre AS dentista_nombre, d.apellido AS dentista_apellido
      FROM tratamientos t
      JOIN pacientes p ON t.paciente_id = p.id
      JOIN dentistas d ON t.dentista_id = d.id
      ORDER BY t.fecha DESC
    `);
    return rows;
  },

  async getByPaciente(paciente_id) {
    const [rows] = await pool.query(
      `
      SELECT t.*,
        d.nombre AS dentista_nombre, d.apellido AS dentista_apellido
      FROM tratamientos t
      JOIN dentistas d ON t.dentista_id = d.id
      WHERE t.paciente_id = ?
      ORDER BY t.fecha DESC
    `,
      [paciente_id],
    );
    return rows;
  },

  async getById(id) {
    const [rows] = await pool.query(
      `
      SELECT t.*,
        p.nombre AS paciente_nombre, p.apellido AS paciente_apellido,
        d.nombre AS dentista_nombre, d.apellido AS dentista_apellido
      FROM tratamientos t
      JOIN pacientes p ON t.paciente_id = p.id
      JOIN dentistas d ON t.dentista_id = d.id
      WHERE t.id = ?
    `,
      [id],
    );
    return rows[0];
  },

  async create(data) {
    const {
      paciente_id,
      dentista_id,
      cita_id,
      descripcion,
      costo,
      estado,
      fecha,
    } = data;
    const [result] = await pool.query(
      "INSERT INTO tratamientos (paciente_id, dentista_id, cita_id, descripcion, costo, estado, fecha) VALUES (?,?,?,?,?,?,?)",
      [
        paciente_id,
        dentista_id,
        cita_id || null,
        descripcion,
        costo,
        estado || "pendiente",
        fecha,
      ],
    );
    return result.insertId;
  },

  async update(id, data) {
    const { descripcion, costo, estado, fecha } = data;
    const [result] = await pool.query(
      "UPDATE tratamientos SET descripcion=?, costo=?, estado=?, fecha=? WHERE id=?",
      [descripcion, costo, estado, fecha, id],
    );
    return result.affectedRows;
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM tratamientos WHERE id = ?", [
      id,
    ]);
    return result.affectedRows;
  },
};

module.exports = Tratamiento;
