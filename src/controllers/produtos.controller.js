// =====================================================
// Controller de Produtos
// Contém a lógica de negócio do CRUD de produtos.
// As rotas (routes) apenas chamam essas funções.
// =====================================================

const { pool } = require('../database/connection');

// GET /produtos -> lista todos os produtos
async function listarProdutos(req, res) {
  try {
    const [produtos] = await pool.query('SELECT * FROM produtos ORDER BY id_produto DESC');
    res.json(produtos);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar produtos', detalhes: erro.message });
  }
}

// GET /produtos/:id -> busca um produto específico
async function buscarProdutoPorId(req, res) {
  try {
    const { id } = req.params;
    const [produtos] = await pool.query(
      'SELECT * FROM produtos WHERE id_produto = ?',
      [id]
    );

    if (produtos.length === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }

    res.json(produtos[0]);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar produto', detalhes: erro.message });
  }
}

// POST /produtos -> cadastra um novo produto
async function cadastrarProduto(req, res) {
  try {
    const { nome, descricao, preco, quantidade_estoque, categoria } = req.body;

    // Validação básica dos campos obrigatórios
    if (!nome || preco === undefined || quantidade_estoque === undefined) {
      return res.status(400).json({
        erro: 'Os campos nome, preco e quantidade_estoque são obrigatórios'
      });
    }

    const [resultado] = await pool.query(
      `INSERT INTO produtos (nome, descricao, preco, quantidade_estoque, categoria)
       VALUES (?, ?, ?, ?, ?)`,
      [nome, descricao || null, preco, quantidade_estoque, categoria || null]
    );

    res.status(201).json({
      mensagem: 'Produto cadastrado com sucesso!',
      id_produto: resultado.insertId
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao cadastrar produto', detalhes: erro.message });
  }
}

// PUT /produtos/:id -> atualiza um produto existente
async function atualizarProduto(req, res) {
  try {
    const { id } = req.params;
    const { nome, descricao, preco, quantidade_estoque, categoria } = req.body;

    const [resultado] = await pool.query(
      `UPDATE produtos
       SET nome = ?, descricao = ?, preco = ?, quantidade_estoque = ?, categoria = ?
       WHERE id_produto = ?`,
      [nome, descricao, preco, quantidade_estoque, categoria, id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }

    res.json({ mensagem: 'Produto atualizado com sucesso!' });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao atualizar produto', detalhes: erro.message });
  }
}

// DELETE /produtos/:id -> remove um produto
async function excluirProduto(req, res) {
  try {
    const { id } = req.params;
    const [resultado] = await pool.query(
      'DELETE FROM produtos WHERE id_produto = ?',
      [id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }

    res.json({ mensagem: 'Produto excluído com sucesso!' });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao excluir produto', detalhes: erro.message });
  }
}

module.exports = {
  listarProdutos,
  buscarProdutoPorId,
  cadastrarProduto,
  atualizarProduto,
  excluirProduto
};
