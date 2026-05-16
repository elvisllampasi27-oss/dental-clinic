const router = require("express").Router();
const ctrl = require("../controllers/cita.controller");
const role = require("../middlewares/role.middleware");
const logAccion = require("../middlewares/log.middleware");

router.get("/", ctrl.getAll);
router.get("/:id", ctrl.getById);

// Ruta PÚBLICA — formulario landing
router.post(
  "/",
  role("admin", "doctor", "personal"),
  logAccion(
    "citas",
    "CREAR",
    (req) => `Creó cita para paciente ID: ${req.body.paciente_id}`,
  ),
  ctrl.create,
);

router.put(
  "/:id",
  role("admin", "doctor", "personal"),
  logAccion("citas", "EDITAR", (req) => `Editó cita ID: ${req.params.id}`),
  ctrl.update,
);

router.patch(
  "/:id/estado",
  role("admin", "doctor", "personal"),
  logAccion(
    "citas",
    "ESTADO",
    (req) => `Cambió estado cita ID: ${req.params.id} a ${req.body.estado}`,
  ),
  ctrl.updateEstado,
);

router.delete(
  "/:id",
  role("admin", "doctor", "personal"),
  logAccion("citas", "ELIMINAR", (req) => `Eliminó cita ID: ${req.params.id}`),
  ctrl.delete,
);

module.exports = router;
