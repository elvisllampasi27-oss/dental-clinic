const pool = require("../config/db");

const Pago = {
  async getByTratamiento(tratamiento_id) {
    const [rows] = await pool.query(
      "SELECT * FROM pagos WHERE tratamiento_id = ? ORDER BY fecha DESC",
      [tratamiento_id],
    );
    return rows;
  },

  async getAll() {
    const [rows] = await pool.query(`
      SELECT pg.*,
        t.descripcion AS tratamiento_desc, t.costo AS tratamiento_costo,
        p.nombre AS paciente_nombre, p.apellido AS paciente_apellido
      FROM pagos pg
      JOIN tratamientos t ON pg.tratamiento_id = t.id
      JOIN pacientes p ON t.paciente_id = p.id
      ORDER BY pg.fecha DESC
    `);
    return rows;
  },

  async getTotalByTratamiento(tratamiento_id) {
    const [rows] = await pool.query(
      "SELECT COALESCE(SUM(monto), 0) AS total FROM pagos WHERE tratamiento_id = ?",
      [tratamiento_id],
    );
    return rows[0].total;
  },

  async create(data) {
    const { tratamiento_id, monto, metodo, fecha } = data;
    const [result] = await pool.query(
      "INSERT INTO pagos (tratamiento_id, monto, metodo, fecha) VALUES (?,?,?,?)",
      [tratamiento_id, monto, metodo || "efectivo", fecha],
    );
    return result.insertId;
  },

  async delete(id) {
    const [result] = await pool.query("DELETE FROM pagos WHERE id = ?", [id]);
    return result.affectedRows;
  },
};

module.exports = Pago;
