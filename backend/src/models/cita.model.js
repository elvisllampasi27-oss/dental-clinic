const pool = require("../config/db");

const Cita = {
  async getAll() {
    const [rows] = await pool.query(`
      SELECT c.*, 
        p.nombre AS paciente_nombre, p.apellido AS paciente_apellido,
        d.nombre AS dentista_nombre, d.apellido AS dentista_apellido
      FROM citas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN dentistas d ON c.dentista_id = d.id
      ORDER BY c.fecha DESC, c.hora DESC
    `);
    return rows;
  },

  async getById(id) {
    const [rows] = await pool.query(
      `
      SELECT c.*, 
        p.nombre AS paciente_nombre, p.apellido AS paciente_apellido,
        d.nombre AS dentista_nombre, d.apellido AS dentista_apellido
      FROM citas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN dentistas d ON c.dentista_id = d.id
      WHERE c.id = ?
    `,
      [id],
    );
    return rows[0];
  },

  async getByFecha(fecha) {
    const [rows] = await pool.query(
      `
      SELECT c.*, 
        p.nombre AS paciente_nombre, p.apellido AS paciente_apellido,
        d.nombre AS dentista_nombre, d.apellido AS dentista_apellido
      FROM citas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN dentistas d ON c.dentista_id = d.id
      WHERE c.fecha = ?
      ORDER BY c.hora ASC
    `,
      [fecha],
    );
    return rows;
  },

  // NUEVO: obtener citas entre dos fechas (para el horario semanal)
  async getByRangoFechas(fechaInicio, fechaFin) {
    const [rows] = await pool.query(
      `
      SELECT c.*, 
        p.nombre AS paciente_nombre, p.apellido AS paciente_apellido,
        d.nombre AS dentista_nombre, d.apellido AS dentista_apellido
      FROM citas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN dentistas d ON c.dentista_id = d.id
      WHERE c.fecha BETWEEN ? AND ?
      ORDER BY c.fecha ASC, c.hora ASC
    `,
      [fechaInicio, fechaFin],
    );
    return rows;
  },

  async create(data) {
    // duracion en horas: 1, 2 o 4 — por defecto 1
    const {
      paciente_id,
      dentista_id,
      fecha,
      hora,
      motivo,
      notas,
      duracion = 1,
    } = data;
    const [result] = await pool.query(
      "INSERT INTO citas (paciente_id, dentista_id, fecha, hora, motivo, notas, duracion) VALUES (?,?,?,?,?,?,?)",
      [paciente_id, dentista_id, fecha, hora, motivo, notas, duracion],
    );
    return result.insertId;
  },

  async updateEstado(id, estado) {
    const [result] = await pool.query("UPDATE citas SET estado=? WHERE id=?", [
      estado,
      id,
    ]);
    return result.affectedRows;
  },

  async update(id, data) {
    const {
      paciente_id,
      dentista_id,
      fecha,
      hora,
      motivo,
      estado,
      notas,
      duracion = 1,
    } = data;
    const [result] = await pool.query(
      "UPDATE citas SET paciente_id=?, dentista_id=?, fecha=?, hora=?, motivo=?, estado=?, notas=?, duracion=? WHERE id=?",
      [
        paciente_id,
        dentista_id,
        fecha,
        hora,
        motivo,
        estado,
        notas,
        duracion,
        id,
      ],
    );
    return result.affectedRows;
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM citas WHERE id = ?", [id]);
    return result.affectedRows;
  },
};

module.exports = Cita;
