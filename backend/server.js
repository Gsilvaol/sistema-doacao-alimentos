const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const doacaoRoutes = require("./routes/doacaoRoutes");
const perfilRoutes = require("./routes/perfilRoutes");
const solicitacaoRoutes = require("./routes/solicitacaoRoutes");
const adminRoutes = require("./routes/adminRoutes");
require("dotenv").config();

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// Rotas
app.use("/api", authRoutes);
app.use("/api", doacaoRoutes);
app.use("/api", perfilRoutes);
app.use("/api", solicitacaoRoutes);
app.use("/api", adminRoutes);


// Testar a conexão com o banco de dados
const pool = require("./config/db"); 

pool.query("SELECT NOW()", (err, res) => {
  if (err) {
    console.error("Erro ao conectar ao banco de dados:", err);
  } else {
    console.log("Conexão com o banco de dados bem-sucedida:", res.rows[0]);
  }
});

// Iniciar o servidor
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});