const router = require("express").Router();
const ctrl = require("../controllers/auth.controller");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const logAccion = require("../middlewares/log.middleware");

router.post("/login", ctrl.login);
router.get("/me", auth, ctrl.me);
router.get("/usuarios", auth, ctrl.getAll);

router.post(
  "/register",
  auth,
  role("admin"),
  logAccion(
    "usuarios",
    "CREAR",
    (req) => `Creó usuario: ${req.body.email} con rol ${req.body.rol}`,
  ),
  ctrl.register,
);

router.put(
  "/usuarios/:id",
  auth,
  role("admin"),
  logAccion(
    "usuarios",
    "EDITAR",
    (req) => `Editó usuario ID: ${req.params.id}`,
  ),
  ctrl.updateUsuario,
);

router.delete(
  "/usuarios/:id",
  auth,
  role("admin"),
  logAccion(
    "usuarios",
    "ELIMINAR",
    (req) => `Eliminó usuario ID: ${req.params.id}`,
  ),
  ctrl.deleteUsuario,
);

router.put("/change-password", auth, ctrl.changePassword);

module.exports = router;
