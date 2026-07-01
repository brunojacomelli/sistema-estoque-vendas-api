// =====================================================
// server.js
// Arquivo principal do servidor Back-End
// Sistema de Controle de Estoque e Vendas
// =====================================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { testarConexao } = require('./src/database/connection');

// Importação das rotas
const produtosRoutes = require('./src/routes/produtos.routes');
const clientesRoutes = require('./src/routes/clientes.routes');
const usuariosRoutes = require('./src/routes/usuarios.routes');
const vendasRoutes = require('./src/routes/vendas.routes');

const app = express();
const PORTA = process.env.PORT || 3000;

// Middlewares globais
app.use(cors());           // permite que o futuro front-end acesse a API
app.use(express.json());   // permite receber JSON no corpo das requisições

// Rota raiz, apenas para checar se a API está no ar
app.get('/', (req, res) => {
  res.json({ mensagem: 'API do Sistema de Controle de Estoque e Vendas funcionando!' });
});

// Registro das rotas da aplicação
app.use('/produtos', produtosRoutes);
app.use('/clientes', clientesRoutes);
app.use('/usuarios', usuariosRoutes);
app.use('/vendas', vendasRoutes);

// Middleware para rotas não encontradas (404)
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

// Inicializa o servidor
app.listen(PORTA, async () => {
  console.log(`Servidor rodando na porta ${PORTA}`);
  await testarConexao();
});
