const pool = require("../config/db"); 

class Doacao {
  static async criar(doador_id, descricao, quantidade, data_validade, categoria) {
    const dataAtual = new Date();
    const dataValidade = new Date(data_validade);

    // Validações adicionais para novos campos
    if (!descricao || !quantidade || !data_validade || !categoria) {
      throw new Error("Todos os campos são obrigatórios");
    }

    if (isNaN(quantidade) || quantidade <= 0) {
      throw new Error("Quantidade deve ser um número positivo");
    }

    if (dataValidade < dataAtual) {
      throw new Error("Data de validade não pode ser anterior à data atual");
    }

    if (!["perecivel", "nao-perecivel"].includes(categoria)) {
        throw new Error("Categoria inválida. Use 'perecivel' ou 'nao-perecivel'.");
    }

    const query = `
      INSERT INTO doacoes (doador_id, descricao, quantidade, data_validade, categoria)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    const values = [doador_id, descricao, quantidade, data_validade, categoria];
    const { rows } = await pool.query(query, values);
    return rows[0];
  }

  // Listar doações feitas pelo doador
  static async listarPorUsuario(doador_id) {
    const query = `
      SELECT
        d.*,
        COALESCE(s.status, d.status) AS status_geral, -- Prioriza status da solicitação se existir
        s.instituicao_id,
        u_inst.nome AS instituicao_nome -- Nome da instituição se houver solicitação
      FROM doacoes d
      LEFT JOIN solicitacoes s ON d.id = s.doacao_id
      LEFT JOIN usuarios u_inst ON s.instituicao_id = u_inst.id
      WHERE d.doador_id = $1
      ORDER BY d.data_validade ASC;
    `;
    const { rows } = await pool.query(query, [doador_id]);
    return rows;
  }

  // Buscar doação específica de um doador (ou por ID genérico)
  static async buscarPorId(id, doador_id = null) { 
    let query = `SELECT * FROM doacoes WHERE id = $1`;
    const values = [id];

    if (doador_id) {
      query += ` AND doador_id = $2`;
      values.push(doador_id);
    }
    
    const { rows } = await pool.query(query, values);
    return rows[0] || null;
  }

  static async atualizar(id, descricao, quantidade, data_validade, categoria) { 
    // Validações
    if (!descricao || !quantidade || !data_validade || !categoria) {
      throw new Error("Todos os campos são obrigatórios");
    }

    if (isNaN(quantidade) || quantidade <= 0) {
      throw new Error("Quantidade deve ser um número positivo");
    }

    const dataValidade = new Date(data_validade);
    if (dataValidade < new Date()) {
      throw new Error("Data de validade não pode ser anterior à data atual");
    }

    if (!["perecivel", "nao-perecivel"].includes(categoria)) {
        throw new Error("Categoria inválida. Use 'perecivel' ou 'nao-perecivel'.");
    }

    const query = `
      UPDATE doacoes
      SET descricao = $1, quantidade = $2, data_validade = $3, categoria = $4
      WHERE id = $5
      RETURNING *;
    `;
    const values = [descricao, quantidade, data_validade, categoria, id];
    const { rows } = await pool.query(query, values);
    
    if (!rows[0]) {
      throw new Error("Doação não encontrada");
    }
    
    return rows[0];
  }

  static async deletar(id) {
    const query = "DELETE FROM doacoes WHERE id = $1 RETURNING *;";
    const { rows } = await pool.query(query, [id]);
    
    if (!rows[0]) {
      throw new Error("Doação não encontrada");
    }
    
    return rows[0];
  }

  // Listar doações disponíveis para instituições (sem solicitação ou status 'disponivel')
  static async listarDisponiveis(categoria = null, busca = null) {
    let query = `
      SELECT
        d.id,
        d.descricao,
        d.quantidade,
        d.data_validade,
        d.categoria,
        u.nome AS doador_nome -- Nome do doador
      FROM doacoes d
      JOIN usuarios u ON d.doador_id = u.id
      WHERE d.status = 'disponivel' AND d.data_validade > NOW() -- Apenas disponíveis e não vencidas
    `;
    const values = [];
    let paramIndex = 1;

    if (categoria && categoria !== '') {
      query += ` AND d.categoria = $${paramIndex}`;
      values.push(categoria);
      paramIndex++;
    }

    if (busca && busca !== '') {
      query += ` AND d.descricao ILIKE $${paramIndex}`; 
      values.push(`%${busca}%`);
      paramIndex++;
    }

    query += ` ORDER BY d.data_validade ASC;`;

    const { rows } = await pool.query(query, values);
    return rows;
  }

  // Contar doações por status (para admin)
  static async contarDoacoesPorStatus() {
    const query = `
      SELECT status, COUNT(*) AS count
      FROM doacoes
      GROUP BY status;
    `;
    const { rows } = await pool.query(query);
    return rows;
  }

  // Contar total de doações (para admin)
  static async contarTotalDoacoes() {
    const query = `SELECT COUNT(*) FROM doacoes;`;
    const { rows } = await pool.query(query);
    return parseInt(rows[0].count, 10);
  }

  // Atualizar status de uma doação (usado por solicitação)
  static async atualizarStatus(doacao_id, novoStatus) {
    const query = `
      UPDATE doacoes
      SET status = $1
      WHERE id = $2
      RETURNING *;
    `;
    const { rows } = await pool.query(query, [novoStatus, doacao_id]);
    return rows[0];
  }

}

module.exports = Doacao;