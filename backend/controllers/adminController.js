const Usuario = require("../models/Usuario");
const Doacao = require("../models/Doacao");
const Solicitacao = require("../models/Solicitacao"); 

const getRelatoriosAdmin = async (req, res) => {
  const usuario_tipo = req.usuarioTipo; 

  if (usuario_tipo !== 'admin') {
    return res.status(403).json({ mensagem: "Acesso negado: Apenas administradores podem acessar relatórios." });
  }

  try {
    const totalDoacoes = await Doacao.contarTotalDoacoes();
    const doacoesPorStatus = await Doacao.contarDoacoesPorStatus();
    const totalUsuarios = await Usuario.contarUsuariosPorTipo(); 

    const doacoesPendentesCount = doacoesPorStatus.find(item => item.status === 'em_processamento')?.count || 0;

    res.json({
      totalDoacoes,
      totalUsuarios,
      doacoesPendentes: doacoesPendentesCount, 
      doacoesPorStatus,
    });
  } catch (error) {
    console.error("Erro ao gerar relatórios administrativos:", error);
    res.status(500).json({ mensagem: "Erro ao carregar relatórios administrativos." });
  }
};

module.exports = {
  getRelatoriosAdmin
};