// =====================================================
// Rotas de Vendas
// =====================================================

const express = require('express');
const router = express.Router();

const { listarVendas, buscarVendaPorId, registrarVenda } = require('../controllers/vendas.controller');
const { autenticar } = require('../middlewares/auth.middleware');

router.get('/', autenticar, listarVendas);          // GET  /vendas
router.get('/:id', autenticar, buscarVendaPorId);   // GET  /vendas/:id
router.post('/', autenticar, registrarVenda);       // POST /vendas

module.exports = router;
