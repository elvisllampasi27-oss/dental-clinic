const pool = require("../config/db");
const bcrypt = require("bcryptjs");

const Usuario = {
  async getByEmail(email) {
    const [rows] = await pool.query("SELECT * FROM usuarios WHERE email = ?", [
      email,
    ]);
    return rows[0];
  },

  async create(data) {
    const { email, password, rol, dentista_id } = data;
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO usuarios (email, password, rol, dentista_id) VALUES (?,?,?,?)",
      [email, hash, rol || "recepcionista", dentista_id || null],
    );
    return result.insertId;
  },

  async getAll() {
    const [rows] = await pool.query(
      "SELECT u.id, u.email, u.rol, u.created_at, d.nombre AS dentista_nombre, d.apellido AS dentista_apellido FROM usuarios u LEFT JOIN dentistas d ON u.dentista_id = d.id ORDER BY u.created_at DESC",
    );
    return rows;
  },
};

module.exports = Usuario;
