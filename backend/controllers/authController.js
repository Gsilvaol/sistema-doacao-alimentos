const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const Usuario = require("../models/Usuario"); 
// Função para validar e-mail
const validarEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const login = async (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ mensagem: "Email e senha são obrigatórios!" });
  }

  try {
    const usuario = await Usuario.buscarPorEmail(email);
    if (!usuario) {
      return res.status(400).json({ mensagem: "Usuário não encontrado!" });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
      return res.status(400).json({ mensagem: "Senha incorreta!" });
    }

    // Adiciona o 'tipo' do usuário ao payload do token JWT
    const token = jwt.sign({ id: usuario.id, tipo: usuario.tipo }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    
    // Retorna o token E o tipo de usuário na resposta
    res.json({ token, tipo: usuario.tipo }); 
  } catch (error) {
    console.error("Erro no login:", error);
    res.status(500).json({ mensagem: "Erro no servidor!" });
  }
};

const cadastrar = async (req, res) => {
  const { nome, email, senha, tipo, endereco, telefone } = req.body;

  // Validações
  if (!nome || !email || !senha || !tipo || !endereco || !telefone) {
    return res.status(400).json({ mensagem: "Todos os campos são obrigatórios!" });
  }

  if (!validarEmail(email)) {
    return res.status(400).json({ mensagem: "E-mail inválido!" });
  }

  if (senha.length < 6) {
    return res.status(400).json({ mensagem: "Senha deve ter no mínimo 6 caracteres!" });
  }

  if (!["doador", "instituicao"].includes(tipo)) {
    return res.status(400).json({ mensagem: "Tipo de usuário inválido!" });
  }

  try {
    // Verifica se usuário já existe
    const usuarioExistente = await Usuario.buscarPorEmail(email);
    if (usuarioExistente) {
      return res.status(400).json({ mensagem: "E-mail já cadastrado!" });
    }

    // Cria o novo usuário
    const novoUsuario = await Usuario.criar(
      nome,
      email,
      senha,
      tipo,
      endereco,
      telefone
    );
    
    res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso!",
      usuario: {
        id: novoUsuario.id,
        nome: novoUsuario.nome,
        email: novoUsuario.email,
        tipo: novoUsuario.tipo
      }
    });
  } catch (error) {
    console.error("Erro no cadastro:", error);
    res.status(500).json({ 
      mensagem: "Erro ao cadastrar usuário",
      erro: process.env.NODE_ENV === "development" ? error.message : null
    });
  }
};

module.exports = { login, cadastrar };