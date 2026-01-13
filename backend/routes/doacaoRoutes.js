const express = require("express");
const doacaoController = require("../controllers/doacaoController");
const { autenticar, autorizar } = require("../middlewares/authMiddleware");


const router = express.Router();

// Rotas para doadores 
router.post("/doacoes", autenticar, autorizar(['doador']), doacaoController.criarDoacao);
router.get("/doacoes", autenticar, autorizar(['doador']), doacaoController.listarDoacoes);
router.get("/doacoes/:id", autenticar, autorizar(['doador']), doacaoController.buscarDoacao);
router.put("/doacoes/:id", autenticar, autorizar(['doador']), doacaoController.atualizarDoacao);
router.delete("/doacoes/:id", autenticar, autorizar(['doador']), doacaoController.deletarDoacao);


// Rota para instituições visualizarem doações disponíveis
router.get("/doacoes/disponiveis", autenticar, autorizar(['instituicao']), doacaoController.listarDoacoesDisponiveis);

// ROTA: Acompanhamento de doações para doadores
// Esta rota usa listarDoacoes, que já filtra por doador_id e inclui status de solicitação
router.get("/acompanhamento-doacoes", autenticar, autorizar(['doador']), doacaoController.listarDoacoes); 

module.exports = router;