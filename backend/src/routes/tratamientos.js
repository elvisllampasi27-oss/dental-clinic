const router = require("express").Router();
const ctrl = require("../controllers/tratamiento.controller");
const role = require("../middlewares/role.middleware");
const logAccion = require("../middlewares/log.middleware");

router.get("/", ctrl.getAll);
router.get("/pagos", ctrl.getAllPagos);
router.get("/:id", ctrl.getById);

router.post(
  "/",
  role("admin", "doctor"),
  logAccion(
    "tratamientos",
    "CREAR",
    (req) => `Creó tratamiento: ${req.body.descripcion}`,
  ),
  ctrl.create,
);

router.put(
  "/:id",
  role("admin", "doctor"),
  logAccion(
    "tratamientos",
    "EDITAR",
    (req) => `Editó tratamiento ID: ${req.params.id}`,
  ),
  ctrl.update,
);

router.delete(
  "/:id",
  role("admin", "doctor"),
  logAccion(
    "tratamientos",
    "ELIMINAR",
    (req) => `Eliminó tratamiento ID: ${req.params.id}`,
  ),
  ctrl.delete,
);

router.post(
  "/:id/pagos",
  role("admin", "doctor", "personal"),
  logAccion(
    "pagos",
    "CREAR",
    (req) => `Registró pago en tratamiento ID: ${req.params.id}`,
  ),
  ctrl.addPago,
);

router.delete(
  "/:id/pagos/:pagoId",
  role("admin", "doctor", "personal"),
  logAccion(
    "pagos",
    "ELIMINAR",
    (req) => `Eliminó pago ID: ${req.params.pagoId}`,
  ),
  ctrl.deletePago,
);

module.exports = router;
