// =====================================================
// Controller de Usuários
// Inclui cadastro, listagem e autenticação (login)
// usando bcrypt (hash de senha) e JWT (token de acesso).
// =====================================================

const { pool } = require('../database/connection');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SEGREDO_JWT = process.env.JWT_SECRET || 'segredo_padrao_trocar_em_producao';

// GET /usuarios -> lista usuários (sem expor a senha)
async function listarUsuarios(req, res) {
  try {
    const [usuarios] = await pool.query(
      'SELECT id_usuario, nome, email, perfil, data_criacao FROM usuarios'
    );
    res.json(usuarios);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar usuários', detalhes: erro.message });
  }
}

// POST /usuarios -> cadastra um novo usuário
async function cadastrarUsuario(req, res) {
  try {
    const { nome, email, senha, perfil } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Os campos nome, email e senha são obrigatórios' });
    }

    // Nunca salvar senha em texto puro: gera o hash com bcrypt
    const senhaHash = await bcrypt.hash(senha, 10);

    const [resultado] = await pool.query(
      `INSERT INTO usuarios (nome, email, senha, perfil)
       VALUES (?, ?, ?, ?)`,
      [nome, email, senhaHash, perfil || 'usuario']
    );

    res.status(201).json({
      mensagem: 'Usuário cadastrado com sucesso!',
      id_usuario: resultado.insertId
    });
  } catch (erro) {
    if (erro.errno === 1062) {
      return res.status(409).json({ erro: 'E-mail já cadastrado' });
    }
    res.status(500).json({ erro: 'Erro ao cadastrar usuário', detalhes: erro.message });
  }
}

// POST /usuarios/login -> autentica o usuário e retorna um token JWT
async function login(req, res) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha' });
    }

    const [usuarios] = await pool.query(
      'SELECT * FROM usuarios WHERE email = ?',
      [email]
    );

    if (usuarios.length === 0) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos' });
    }

    const usuario = usuarios[0];
    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

    if (!senhaCorreta) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos' });
    }

    // Gera o token JWT válido por 8 horas
    const token = jwt.sign(
      { id_usuario: usuario.id_usuario, perfil: usuario.perfil },
      SEGREDO_JWT,
      { expiresIn: '8h' }
    );

    res.json({
      mensagem: 'Login realizado com sucesso!',
      token,
      usuario: { id_usuario: usuario.id_usuario, nome: usuario.nome, perfil: usuario.perfil }
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao realizar login', detalhes: erro.message });
  }
}

module.exports = { listarUsuarios, cadastrarUsuario, login };
