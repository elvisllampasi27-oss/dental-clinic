const pool = require("../config/db");

const logAccion =
  (modulo, accion, getDescripcion) => async (req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = async (data) => {
      if (data?.ok !== false && req.user) {
        try {
          const descripcion = getDescripcion
            ? getDescripcion(req, data)
            : `${accion} en ${modulo}`;
          await pool.query(
            "INSERT INTO activity_log (usuario_id, usuario_email, rol, accion, modulo, descripcion, ip) VALUES (?,?,?,?,?,?,?)",
            [
              req.user.id,
              req.user.email,
              req.user.rol,
              accion,
              modulo,
              descripcion,
              req.ip || req.connection?.remoteAddress || "unknown",
            ],
          );
        } catch (e) {
          console.error("Log error:", e.message);
        }
      }
      return originalJson(data);
    };
    next();
  };

module.exports = logAccion;
