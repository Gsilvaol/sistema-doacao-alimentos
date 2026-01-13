const Doacao = require("../models/Doacao");
const Usuario = require("../models/Usuario"); 

const criarDoacao = async (req, res) => {
  const { descricao, quantidade, data_validade, categoria } = req.body; 
  const doador_id = req.usuarioId;
  const doador_tipo = req.usuarioTipo; 

  if (doador_tipo !== 'doador') {
    return res.status(403).json({ mensagem: "Apenas doadores podem criar doações." });
  }

  try {
    // Validação básica
    if (!descricao || !quantidade || !data_validade || !categoria) {
      return res.status(400).json({ mensagem: "Todos os campos são obrigatórios" });
    }

    const novaDoacao = await Doacao.criar(
      doador_id,
      descricao,
      quantidade,
      data_validade,
      categoria 
    );
    res.status(201).json({ mensagem: "Doação cadastrada com sucesso!", doacao: novaDoacao });
  } catch (error) {
    console.error("Erro ao criar doação:", error);
    res.status(400).json({ mensagem: error.message || "Erro ao criar doação" });
  }
};

const listarDoacoes = async (req, res) => {
  const doador_id = req.usuarioId;
  const doador_tipo = req.usuarioTipo;

  if (doador_tipo !== 'doador') {
    return res.status(403).json({ mensagem: "Acesso negado: Apenas doadores podem listar suas próprias doações." });
  }

  try {
    const doacoes = await Doacao.listarPorUsuario(doador_id);
    res.json(doacoes);
  } catch (error) {
    console.error("Erro ao listar doações do usuário:", error);
    res.status(500).json({ mensagem: "Erro ao listar doações" });
  }
};

// Listar doações disponíveis para instituições
const listarDoacoesDisponiveis = async (req, res) => {
  const { categoria, busca } = req.query;
  const instituicao_id = req.usuarioId;
  const instituicao_tipo = req.usuarioTipo;

  if (instituicao_tipo !== 'instituicao') {
    return res.status(403).json({ mensagem: "Apenas instituições podem visualizar doações disponíveis." });
  }

  try {
    const doacoes = await Doacao.listarDisponiveis(categoria, busca);
    res.json(doacoes);
  } catch (error) {
    console.error("Erro ao listar doações disponíveis:", error);
    res.status(500).json({ mensagem: "Erro ao listar doações disponíveis" });
  }
};


const buscarDoacao = async (req, res) => {
  const { id } = req.params;
  const doador_id = req.usuarioId;
  const doador_tipo = req.usuarioTipo;

  if (doador_tipo !== 'doador') {
    return res.status(403).json({ mensagem: "Acesso negado: Apenas doadores podem buscar suas próprias doações." });
  }

  try {
    const doacao = await Doacao.buscarPorId(id, doador_id);
    
    if (!doacao) {
      return res.status(404).json({ mensagem: "Doação não encontrada" });
    }
    
    res.json(doacao);
  } catch (error) {
    console.error("Erro ao buscar doação:", error);
    res.status(500).json({ mensagem: "Erro ao buscar doação" });
  }
};

const atualizarDoacao = async (req, res) => {
  const { id } = req.params;
  const { descricao, quantidade, data_validade, categoria } = req.body; 
  const doador_id = req.usuarioId;
  const doador_tipo = req.usuarioTipo;

  if (doador_tipo !== 'doador') {
    return res.status(403).json({ mensagem: "Apenas doadores podem atualizar doações." });
  }

  try {
    // Validações
    if (!descricao || !quantidade || !data_validade || !categoria) {
      return res.status(400).json({ mensagem: "Todos os campos são obrigatórios" });
    }

    // Verifica se a doação existe e pertence ao usuário
    const doacaoExistente = await Doacao.buscarPorId(id, doador_id);
    if (!doacaoExistente) {
      return res.status(404).json({ mensagem: "Doação não encontrada ou você não tem permissão." });
    }

    const doacaoAtualizada = await Doacao.atualizar(
      id,
      descricao,
      quantidade,
      data_validade,
      categoria 
    );
    res.json({ mensagem: "Doação atualizada com sucesso!", doacao: doacaoAtualizada });
  } catch (error) {
    console.error("Erro ao atualizar doação:", error);
    res.status(400).json({ mensagem: error.message || "Erro ao atualizar doação" });
  }
};

const deletarDoacao = async (req, res) => {
  const { id } = req.params;
  const doador_id = req.usuarioId;
  const doador_tipo = req.usuarioTipo;

  if (doador_tipo !== 'doador') {
    return res.status(403).json({ mensagem: "Apenas doadores podem deletar doações." });
  }

  try {
    // Verifica se a doação existe e pertence ao usuário
    const doacaoExistente = await Doacao.buscarPorId(id, doador_id);
    if (!doacaoExistente) {
      return res.status(404).json({ mensagem: "Doação não encontrada ou você não tem permissão." });
    }

    const doacaoDeletada = await Doacao.deletar(id);
    res.json({ mensagem: "Doação excluída com sucesso!", doacao: doacaoDeletada });
  } catch (error) {
    console.error("Erro ao deletar doação:", error);
    res.status(400).json({ mensagem: error.message || "Erro ao deletar doação" });
  }
};

module.exports = {
  criarDoacao,
  listarDoacoes,
  listarDoacoesDisponiveis, 
  buscarDoacao,
  atualizarDoacao,
  deletarDoacao
};