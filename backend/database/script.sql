CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(100) NOT NULL,
    tipo VARCHAR(50) NOT NULL, -- 'doador', 'instituicao', 'admin'
    endereco VARCHAR(200),
    telefone VARCHAR(20)
);

-- Tabela de Doações (adicionando status e categoria)
CREATE TABLE doacoes (
    id SERIAL PRIMARY KEY,
    doador_id INT NOT NULL,
    descricao TEXT NOT NULL,
    quantidade INT NOT NULL,
    data_validade DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'disponivel', -- 'disponivel', 'em_processamento', 'solicitada', 'entregue', 'cancelada'
    categoria VARCHAR(50) NOT NULL, -- 'perecivel', 'nao-perecivel' (para o filtro de instituições)
    FOREIGN KEY (doador_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Tabela de Solicitações (para vincular instituições a doações)
CREATE TABLE solicitacoes (
    id SERIAL PRIMARY KEY,
    doacao_id INT NOT NULL,
    instituicao_id INT NOT NULL,
    data_solicitacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'pendente', -- 'pendente', 'aprovada', 'recusada', 'concluida'
    FOREIGN KEY (doacao_id) REFERENCES doacoes(id) ON DELETE CASCADE,
    FOREIGN KEY (instituicao_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Índices 
CREATE INDEX idx_doacoes_doador_id ON doacoes (doador_id);
CREATE INDEX idx_doacoes_status ON doacoes (status);
CREATE INDEX idx_doacoes_categoria ON doacoes (categoria);
CREATE INDEX idx_solicitacoes_doacao_id ON solicitacoes (doacao_id);
CREATE INDEX idx_solicitacoes_instituicao_id ON solicitacoes (instituicao_id);
CREATE INDEX idx_solicitacoes_status ON solicitacoes (status);