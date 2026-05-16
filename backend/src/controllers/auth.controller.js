const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Usuario = require("../models/usuario.model");
const pool = require("../config/db");

const authController = {
  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password)
        return res
          .status(400)
          .json({ ok: false, message: "Email y contraseña requeridos" });
      const user = await Usuario.getByEmail(email);
      if (!user)
        return res
          .status(401)
          .json({ ok: false, message: "Credenciales incorrectas" });
      const valid = await bcrypt.compare(password, user.password);
      if (!valid)
        return res
          .status(401)
          .json({ ok: false, message: "Credenciales incorrectas" });
      const token = jwt.sign(
        { id: user.id, email: user.email, rol: user.rol },
        process.env.JWT_SECRET,
        { expiresIn: "8h" },
      );
      // Log de login
      try {
        await pool.query(
          "INSERT INTO activity_log (usuario_id, usuario_email, rol, accion, modulo, descripcion) VALUES (?,?,?,?,?,?)",
          [user.id, user.email, user.rol, "LOGIN", "auth", `Inició sesión`],
        );
      } catch (e) {}
      res.json({
        ok: true,
        token,
        user: { id: user.id, email: user.email, rol: user.rol },
      });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async register(req, res) {
    try {
      const { email, password, rol, dentista_id } = req.body;
      if (!email || !password)
        return res
          .status(400)
          .json({ ok: false, message: "Email y contraseña requeridos" });
      const existe = await Usuario.getByEmail(email);
      if (existe)
        return res
          .status(400)
          .json({ ok: false, message: "El email ya está registrado" });
      const id = await Usuario.create({ email, password, rol, dentista_id });
      res.status(201).json({ ok: true, message: "Usuario creado", id });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async me(req, res) {
    res.json({ ok: true, user: req.user });
  },

  async getAll(req, res) {
    try {
      const usuarios = await Usuario.getAll();
      res.json({ ok: true, data: usuarios });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async updateUsuario(req, res) {
    try {
      const { email, rol, dentista_id } = req.body;
      const [result] = await pool.query(
        "UPDATE usuarios SET email=?, rol=?, dentista_id=? WHERE id=?",
        [email, rol, dentista_id || null, req.params.id],
      );
      if (!result.affectedRows)
        return res
          .status(404)
          .json({ ok: false, message: "Usuario no encontrado" });
      res.json({ ok: true, message: "Usuario actualizado" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async deleteUsuario(req, res) {
    try {
      const [result] = await pool.query("DELETE FROM usuarios WHERE id=?", [
        req.params.id,
      ]);
      if (!result.affectedRows)
        return res
          .status(404)
          .json({ ok: false, message: "Usuario no encontrado" });
      res.json({ ok: true, message: "Usuario eliminado" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },

  async changePassword(req, res) {
    try {
      const { password_actual, password_nuevo } = req.body;
      if (!password_actual || !password_nuevo)
        return res
          .status(400)
          .json({ ok: false, message: "Ambas contraseñas son requeridas" });
      const [rows] = await pool.query("SELECT * FROM usuarios WHERE id=?", [
        req.user.id,
      ]);
      if (!rows[0])
        return res
          .status(404)
          .json({ ok: false, message: "Usuario no encontrado" });
      const valid = await bcrypt.compare(password_actual, rows[0].password);
      if (!valid)
        return res
          .status(400)
          .json({ ok: false, message: "Contraseña actual incorrecta" });
      const hash = await bcrypt.hash(password_nuevo, 10);
      await pool.query("UPDATE usuarios SET password=? WHERE id=?", [
        hash,
        req.user.id,
      ]);
      res.json({ ok: true, message: "Contraseña actualizada" });
    } catch (error) {
      res.status(500).json({ ok: false, message: error.message });
    }
  },
};

module.exports = authController;
