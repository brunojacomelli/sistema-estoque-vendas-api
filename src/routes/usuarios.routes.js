// =====================================================
// Rotas de Usuários (cadastro, listagem e login)
// =====================================================

const express = require('express');
const router = express.Router();

const { listarUsuarios, cadastrarUsuario, login } = require('../controllers/usuarios.controller');
const { autenticar } = require('../middlewares/auth.middleware');

router.get('/', autenticar, listarUsuarios);  // GET  /usuarios       (lista, exige login)
router.post('/', cadastrarUsuario);           // POST /usuarios       (cadastro, público)
router.post('/login', login);                 // POST /usuarios/login (autenticação)

module.exports = router;
