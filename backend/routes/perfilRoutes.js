// perfilRoutes.js
const express = require("express");
const router = express.Router();
const { autenticar, autorizar } = require("../middlewares/authMiddleware");
const Usuario = require("../models/Usuario");


// Rota para obter o perfil do usuário
router.get("/perfil", autenticar, async (req, res) => {
    try {
        const usuario = await Usuario.buscarPorId(req.usuarioId);

        if (!usuario) {
            return res.status(404).json({ mensagem: "Usuário não encontrado!" });
        }

        const { id, nome, email, tipo, endereco, telefone } = usuario;
        res.json({ id, nome, email, tipo, endereco, telefone });
    } catch (error) {
        console.error("Erro ao carregar perfil:", error);
        res.status(500).json({ mensagem: "Erro ao carregar perfil do usuário!" });
    }
});

module.exports = router;