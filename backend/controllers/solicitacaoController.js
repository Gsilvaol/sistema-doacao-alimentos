const Solicitacao = require("../models/Solicitacao");
const Doacao = require("../models/Doacao");
const Usuario = require("../models/Usuario"); 

const criarSolicitacao = async (req, res) => {
  const { doacao_id } = req.body;
  const instituicao_id = req.usuarioId;
  const instituicao_tipo = req.usuarioTipo; 

  if (instituicao_tipo !== 'instituicao') {
    return res.status(403).json({ mensagem: "Apenas instituições podem criar solicitações." });
  }

  try {
    if (!doacao_id) {
      return res.status(400).json({ mensagem: "ID da doação é obrigatório." });
    }

    // 1. Verificar se a doação existe e está disponível
    const doacao = await Doacao.buscarPorId(doacao_id); 
    if (!doacao) {
      return res.status(404).json({ mensagem: "Doação não encontrada." });
    }
    if (doacao.status !== 'disponivel') {
      return res.status(400).json({ mensagem: `Esta doação não está disponível para solicitação. Status atual: ${doacao.status}.` });
    }

    // 2. Verificar se a instituição já solicitou esta doação
    const solicitacoesExistentes = await Solicitacao.listarPorInstituicao(instituicao_id, null); 
    const jaSolicitou = solicitacoesExistentes.some(sol => sol.doacao_id === parseInt(doacao_id) && ['pendente', 'aprovada'].includes(sol.status));
    if (jaSolicitou) {
        return res.status(400).json({ mensagem: "Você já solicitou esta doação e a solicitação ainda está ativa." });
    }

    // 3. Criar a solicitação
    const novaSolicitacao = await Solicitacao.criar(doacao_id, instituicao_id);

    // 4. Atualizar o status da doação para 'em_processamento'
    await Doacao.atualizarStatus(doacao_id, 'em_processamento');

    res.status(201).json({
      mensagem: "Solicitação criada com sucesso!",
      solicitacao: novaSolicitacao,
    });
  } catch (error) {
    console.error("Erro ao criar solicitação:", error);
    res.status(400).json({ mensagem: error.message || "Erro ao criar solicitação." });
  }
};

const listarMinhasSolicitacoes = async (req, res) => {
  const instituicao_id = req.usuarioId;
  const instituicao_tipo = req.usuarioTipo;
  const { status } = req.query; 

  if (instituicao_tipo !== 'instituicao') {
    return res.status(403).json({ mensagem: "Apenas instituições podem listar suas solicitações." });
  }

  try {
    const solicitacoes = await Solicitacao.listarPorInstituicao(instituicao_id, status);
    res.json(solicitacoes);
  } catch (error) {
    console.error("Erro ao listar solicitações da instituição:", error);
    res.status(500).json({ mensagem: "Erro ao listar suas solicitações." });
  }
};

// Atualizar status de uma solicitação (pode ser usado por doador ou admin)
const atualizarStatusSolicitacao = async (req, res) => {
  const { id } = req.params; 
  const { novoStatus } = req.body;
  const usuario_id = req.usuarioId;
  const usuario_tipo = req.usuarioTipo;

  try {
    if (!novoStatus) {
      return res.status(400).json({ mensagem: "Novo status é obrigatório." });
    }

    // Buscar a solicitação para verificar permissões e doação
    const solicitacao = await Solicitacao.buscarPorId(id); 

    if (!solicitacao) {
      return res.status(404).json({ mensagem: "Solicitação não encontrada." });
    }

    const doacao = await Doacao.buscarPorId(solicitacao.doacao_id); 

    // Lógica de autorização para atualização do status da solicitação
    if (usuario_tipo === 'doador') {
        // Doador pode aceitar/recusar solicitações que foram feitas para SUAS doações
        if (doacao.doador_id !== usuario_id) {
            return res.status(403).json({ mensagem: "Acesso negado: Você não é o doador desta doação." });
        }
        if (!['aprovada', 'recusada'].includes(novoStatus)) {
            return res.status(400).json({ mensagem: "Doadores só podem definir status como 'aprovada' ou 'recusada'." });
        }
        // Se aprovada, a doação deve ir para 'solicitada' e outras solicitações para essa doação devem ser recusadas.
        if (novoStatus === 'aprovada') {
            await Doacao.atualizarStatus(doacao.id, 'solicitada');
            await Solicitacao.recusarOutrasSolicitacoesParaDoacao(doacao.id, solicitacao.id);
        }
        // Se recusada, a doação deve voltar para 'disponivel' (se não houver outra solicitação aprovada)
        if (novoStatus === 'recusada') {
            const outrasSolicitacoesAprovadas = await Solicitacao.buscarSolicitacoesAprovadasParaDoacao(doacao.id, solicitacao.id);
            if (outrasSolicitacoesAprovadas.length === 0) {
                await Doacao.atualizarStatus(doacao.id, 'disponivel');
            }
        }

    } else if (usuario_tipo === 'instituicao') {
        // Instituição pode marcar como 'concluida' se a doação já foi aprovada para ela
        if (solicitacao.instituicao_id !== usuario_id) {
            return res.status(403).json({ mensagem: "Acesso negado: Você não é a instituição desta solicitação." });
        }
        if (solicitacao.status !== 'aprovada' || novoStatus !== 'concluida') {
            return res.status(400).json({ mensagem: "Instituições só podem marcar solicitações 'aprovadas' como 'concluida'." });
        }
        await Doacao.atualizarStatus(doacao.id, 'entregue'); 
    } else if (usuario_tipo === 'admin') {
        // Admin pode mudar qualquer status
        if (!['pendente', 'aprovada', 'recusada', 'concluida'].includes(novoStatus)) {
            return res.status(400).json({ mensagem: "Admin: Status de solicitação inválido." });
        }
        // Lógica de atualização de status da doação deve ser consistente com o doador/instituição
        if (novoStatus === 'aprovada') {
            await Doacao.atualizarStatus(doacao.id, 'solicitada');
            await Solicitacao.recusarOutrasSolicitacoesParaDoacao(doacao.id, solicitacao.id);
        } else if (novoStatus === 'recusada') {
            await Doacao.atualizarStatus(doacao.id, 'disponivel');
        } else if (novoStatus === 'concluida') {
            await Doacao.atualizarStatus(doacao.id, 'entregue');
        }
    } else {
      return res.status(403).json({ mensagem: "Tipo de usuário não autorizado para esta ação." });
    }

    const solicitacaoAtualizada = await Solicitacao.atualizarStatus(id, novoStatus);

    res.json({
      mensagem: `Status da solicitação atualizado para '${novoStatus}'`,
      solicitacao: solicitacaoAtualizada,
    });
  } catch (error) {
    console.error("Erro ao atualizar status da solicitação:", error);
    res.status(400).json({ mensagem: error.message || "Erro ao atualizar status da solicitação." });
  }
};


module.exports = {
  criarSolicitacao,
  listarMinhasSolicitacoes,
  atualizarStatusSolicitacao
};