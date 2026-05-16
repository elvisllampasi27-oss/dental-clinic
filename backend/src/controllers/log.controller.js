const pool = require("../config/db");

const logController = {
  async getAll(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 50;
      const offset = parseInt(req.query.offset) || 0;
      const { modulo, rol } = req.query;

      let where = [];
      let params = [];

      if (modulo) {
        where.push("modulo = ?");
        params.push(modulo);
      }
      if (rol) {
        where.push("rol = ?");
        params.push(rol);
      }

      // Doctor y Personal solo ven su propio log
      if (req.user.rol !== "admin") {
        where.push("usuario_id = ?");
        params.push(req.user.id);
      }

      const whereStr = where.length ? `WHERE ${where.join(" AND ")}` : "";

      const [rows] = await pool.query(
        `SELECT * FROM activity_log ${whereStr} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        [...params, limit, offset],
      );
      const [[{ total }]] = await pool.query(
        `SELECT COUNT(*) as total FROM activity_log ${whereStr}`,
        params,
      );

      res.json({ ok: true, data: rows, total });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async clear(req, res) {
    try {
      await pool.query(
        "DELETE FROM activity_log WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)",
      );
      res.json({
        ok: true,
        message: "Log limpiado (entradas mayores a 30 días)",
      });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },
};

module.exports = logController;
