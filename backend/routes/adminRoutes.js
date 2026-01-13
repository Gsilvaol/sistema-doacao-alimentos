const express = require("express");
const adminController = require("../controllers/adminController");
const { autenticar, autorizar } = require("../middlewares/authMiddleware");


const router = express.Router();

// Rota para o dashboard administrativo
router.get("/admin/relatorios", autenticar, autorizar(['admin']), adminController.getRelatoriosAdmin);


module.exports = router;