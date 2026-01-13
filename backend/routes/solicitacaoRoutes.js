const express = require("express");
const solicitacaoController = require("../controllers/solicitacaoController");
const { autenticar, autorizar } = require("../middlewares/authMiddleware");


const router = express.Router();

// Rota para instituições solicitarem doações
router.post("/solicitacoes", autenticar, autorizar(['instituicao']), solicitacaoController.criarSolicitacao);

// Rota para instituições listarem suas próprias solicitações
router.get("/minhas-solicitacoes", autenticar, autorizar(['instituicao']), solicitacaoController.listarMinhasSolicitacoes);

// Rota para doadores/admin/instituições atualizarem o status de uma solicitação
router.put("/solicitacoes/:id/status", autenticar, autorizar(['doador', 'admin', 'instituicao']), solicitacaoController.atualizarStatusSolicitacao);


module.exports = router;