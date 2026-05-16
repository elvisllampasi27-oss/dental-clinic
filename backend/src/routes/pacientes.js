const router = require("express").Router();
const ctrl = require("../controllers/paciente.controller");
const role = require("../middlewares/role.middleware");
const logAccion = require("../middlewares/log.middleware");

router.get("/", ctrl.getAll);
router.get("/:id", ctrl.getById);
router.get("/:id/historial", ctrl.getHistorial);

router.post(
  "/",
  role("admin", "doctor", "personal"),
  logAccion(
    "pacientes",
    "CREAR",
    (req) => `Creó paciente: ${req.body.nombre} ${req.body.apellido}`,
  ),
  ctrl.create,
);

router.put(
  "/:id",
  role("admin", "doctor", "personal"),
  logAccion(
    "pacientes",
    "EDITAR",
    (req) => `Editó paciente ID: ${req.params.id}`,
  ),
  ctrl.update,
);

router.delete(
  "/:id",
  role("admin", "doctor", "personal"),
  logAccion(
    "pacientes",
    "ELIMINAR",
    (req) => `Eliminó paciente ID: ${req.params.id}`,
  ),
  ctrl.delete,
);

module.exports = router;
