const jwt = require("jsonwebtoken");

const autenticar = (req, res, next) => {
  const token = req.headers["authorization"];

  if (!token) {
    return res.status(401).json({ mensagem: "Token não fornecido!" });
  }

  jwt.verify(
    token.replace("Bearer ", ""),
    process.env.JWT_SECRET,
    (err, decoded) => {
      if (err) {
        return res.status(401).json({ mensagem: "Token inválido!" });
      }

      req.usuarioId = decoded.id;
      next();
    }
  );
};


const autorizar = (tiposPermitidos) => {
  
    const tiposPermitidosCopia = [...tiposPermitidos]; 
  
    return (req, res, next) => {
    
    if (!req.usuarioId) {
     
      return res.status(403).json({ mensagem: "Acesso negado: Usuário não autenticado." });
    }

    const Usuario = require("../models/Usuario"); 
    Usuario.buscarPorId(req.usuarioId)
      .then(usuario => {
        
        if (!usuario) {
          
          return res.status(403).json({ mensagem: "Acesso negado: Usuário não encontrado." });
        }
        
        const userTypeFromDbNormalized = usuario.tipo ? String(usuario.tipo).trim().toLowerCase() : '';
        const allowedTypesNormalized = tiposPermitidosCopia.map(type => String(type).trim().toLowerCase());

        if (allowedTypesNormalized.includes(userTypeFromDbNormalized)) {
          req.usuarioTipo = usuario.tipo; 
          
          next();
        } else {
          
          return res.status(403).json({ mensagem: "Acesso negado: Você não tem permissão para esta ação." });
        }
      })
      .catch(err => {
        
        return res.status(500).json({ mensagem: "Erro interno do servidor durante a autorização." });
      });
  };
};

module.exports = { autenticar, autorizar };