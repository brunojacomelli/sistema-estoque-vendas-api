// =====================================================
// Rotas de Clientes
// =====================================================

const express = require('express');
const router = express.Router();

const {
  listarClientes,
  buscarClientePorId,
  cadastrarCliente,
  atualizarCliente,
  excluirCliente
} = require('../controllers/clientes.controller');

const { autenticar } = require('../middlewares/auth.middleware');

router.get('/', autenticar, listarClientes);          // GET    /clientes
router.get('/:id', autenticar, buscarClientePorId);   // GET    /clientes/:id
router.post('/', autenticar, cadastrarCliente);       // POST   /clientes
router.put('/:id', autenticar, atualizarCliente);     // PUT    /clientes/:id
router.delete('/:id', autenticar, excluirCliente);    // DELETE /clientes/:id

module.exports = router;
