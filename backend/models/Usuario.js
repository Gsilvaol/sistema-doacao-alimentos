const pool = require('../config/db'); 
const bcrypt = require("bcrypt");

class Usuario {
    static async criar(nome, email, senha, tipo, endereco, telefone) {
      const senhaCriptografada = await bcrypt.hash(senha, 10);
      const query = `
        INSERT INTO usuarios (nome, email, senha, tipo, endereco, telefone)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *;
      `;
      const values = [nome, email, senhaCriptografada, tipo, endereco, telefone];
      const { rows } = await pool.query(query, values);
      return rows[0];
    }
  
    static async buscarPorEmail(email) {
      const query = "SELECT * FROM usuarios WHERE email = $1;";
      const { rows } = await pool.query(query, [email]);
      return rows[0];
    }

    static async buscarPorId(id) {
      const query = "SELECT * FROM usuarios WHERE id = $1;";
      const { rows } = await pool.query(query, [id]);
      return rows[0];
    }

    // Contar usuários por tipo
    static async contarUsuariosPorTipo(tipo = null) {
      let query = "SELECT COUNT(*) FROM usuarios";
      const values = [];
      if (tipo) {
        query += " WHERE tipo = $1";
        values.push(tipo);
      }
      const { rows } = await pool.query(query, values);
      return parseInt(rows[0].count, 10);
    }
}
  
module.exports = Usuario;