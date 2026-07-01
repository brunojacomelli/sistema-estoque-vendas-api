// =====================================================
// Rotas de Produtos
// =====================================================

const express = require('express');
const router = express.Router();

const {
  listarProdutos,
  buscarProdutoPorId,
  cadastrarProduto,
  atualizarProduto,
  excluirProduto
} = require('../controllers/produtos.controller');

const { autenticar } = require('../middlewares/auth.middleware');

router.get('/', listarProdutos);                  // GET    /produtos
router.get('/:id', buscarProdutoPorId);            // GET    /produtos/:id
router.post('/', autenticar, cadastrarProduto);    // POST   /produtos
router.put('/:id', autenticar, atualizarProduto);  // PUT    /produtos/:id
router.delete('/:id', autenticar, excluirProduto); // DELETE /produtos/:id

module.exports = router;
