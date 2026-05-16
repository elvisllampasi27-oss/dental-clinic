const router = require("express").Router();
const ctrl = require("../controllers/dentista.controller");
const role = require("../middlewares/role.middleware");
const logAccion = require("../middlewares/log.middleware");

router.get("/", ctrl.getAll);
router.get("/:id", ctrl.getById);

router.post(
  "/",
  role("admin"),
  logAccion(
    "dentistas",
    "CREAR",
    (req) => `Creó dentista: ${req.body.nombre} ${req.body.apellido}`,
  ),
  ctrl.create,
);

router.put(
  "/:id",
  role("admin"),
  logAccion(
    "dentistas",
    "EDITAR",
    (req) => `Editó dentista ID: ${req.params.id}`,
  ),
  ctrl.update,
);

router.delete(
  "/:id",
  role("admin"),
  logAccion(
    "dentistas",
    "ELIMINAR",
    (req) => `Eliminó dentista ID: ${req.params.id}`,
  ),
  ctrl.delete,
);

module.exports = router;
