const router = require("express").Router();
const ctrl = require("../controllers/log.controller");
const role = require("../middlewares/role.middleware");

router.get("/", ctrl.getAll);
router.delete("/", role("admin"), ctrl.clear);

module.exports = router;
