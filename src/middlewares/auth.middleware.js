// =====================================================
// Middleware de Autenticação
// Verifica se a requisição possui um token JWT válido
// antes de permitir o acesso a rotas protegidas.
// =====================================================

const jwt = require('jsonwebtoken');

const SEGREDO_JWT = process.env.JWT_SECRET || 'segredo_padrao_trocar_em_producao';

function autenticar(req, res, next) {
  const authHeader = req.headers['authorization'];

  // Espera o formato: "Bearer <token>"
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ erro: 'Token de acesso não informado' });
  }

  jwt.verify(token, SEGREDO_JWT, (erro, usuario) => {
    if (erro) {
      return res.status(403).json({ erro: 'Token inválido ou expirado' });
    }

    req.usuario = usuario; // disponibiliza os dados do usuário logado para as próximas rotas
    next();
  });
}

module.exports = { autenticar };
