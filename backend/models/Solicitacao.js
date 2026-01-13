const pool = require("../config/db"); 

class Solicitacao {
  static async criar(doacao_id, instituicao_id) {
    // Validações
    if (!doacao_id || !instituicao_id) {
      throw new Error("ID da doação e ID da instituição são obrigatórios.");
    }

    const query = `
      INSERT INTO solicitacoes (doacao_id, instituicao_id)
      VALUES ($1, $2)
      RETURNING *;
    `;
    const values = [doacao_id, instituicao_id];
    const { rows } = await pool.query(query, values);
    return rows[0];
  }

  static async listarPorInstituicao(instituicao_id, status = null) {
    let query = `
      SELECT
        s.id AS solicitacao_id,
        s.data_solicitacao,
        s.status,
        d.descricao AS doacao_descricao,
        d.quantidade AS doacao_quantidade,
        d.data_validade AS doacao_data_validade,
        u_doador.nome AS doador_nome,
        u_doador.telefone AS doador_telefone
      FROM solicitacoes s
      JOIN doacoes d ON s.doacao_id = d.id
      JOIN usuarios u_doador ON d.doador_id = u_doador.id
      WHERE s.instituicao_id = $1
    `;
    const values = [instituicao_id];
    let paramIndex = 2;

    if (status && status !== '') {
      query += ` AND s.status = $${paramIndex}`;
      values.push(status);
    }

    query += ` ORDER BY s.data_solicitacao DESC;`;

    const { rows } = await pool.query(query, values);
    return rows;
  }

  // Buscar solicitação por ID (necessário no controller para verificar)
  static async buscarPorId(id) {
    const query = `SELECT * FROM solicitacoes WHERE id = $1;`;
    const { rows } = await pool.query(query, [id]);
    return rows[0] || null;
  }

  static async atualizarStatus(solicitacao_id, novoStatus) {
    if (!["pendente", "aprovada", "recusada", "concluida"].includes(novoStatus)) {
        throw new Error("Status de solicitação inválido.");
    }

    const query = `
      UPDATE solicitacoes
      SET status = $1
      WHERE id = $2
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [novoStatus, solicitacao_id]);
    return rows[0];
  }

  // Recusar outras solicitações para a mesma doação (quando uma é aprovada)
  static async recusarOutrasSolicitacoesParaDoacao(doacao_id, solicitacao_id_aprovada) {
    const query = `
      UPDATE solicitacoes
      SET status = 'recusada'
      WHERE doacao_id = $1 AND id != $2 AND status = 'pendente'
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [doacao_id, solicitacao_id_aprovada]);
    return rows;
  }

  // Buscar solicitações aprovadas para uma doação (exceto uma específica)
  static async buscarSolicitacoesAprovadasParaDoacao(doacao_id, solicitacao_id_excluir = null) {
    let query = `
      SELECT * FROM solicitacoes
      WHERE doacao_id = $1 AND status = 'aprovada'
    `;
    const values = [doacao_id];
    if (solicitacao_id_excluir) {
      query += ` AND id != $2`;
      values.push(solicitacao_id_excluir);
    }
    const { rows } = await pool.query(query, values);
    return rows;
  }
}

module.exports = Solicitacao;