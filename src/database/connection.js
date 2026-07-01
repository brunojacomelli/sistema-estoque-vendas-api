// =====================================================
// Conexão com o banco de dados MySQL
// Utiliza um "pool" de conexões em vez de uma conexão
// única, o que é mais eficiente para uma API que recebe
// várias requisições simultâneas.
// =====================================================

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sistema_estoque_vendas',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Função simples para testar a conexão ao iniciar o servidor
async function testarConexao() {
  try {
    const conexao = await pool.getConnection();
    console.log('✅ Conectado ao banco MySQL com sucesso!');
    conexao.release();
  } catch (erro) {
    console.error('❌ Erro ao conectar ao banco MySQL:', erro.message);
  }
}

module.exports = { pool, testarConexao };
