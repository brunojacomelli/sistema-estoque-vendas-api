// =====================================================
// Controller de Vendas
// O registro de uma venda precisa ser uma TRANSAÇÃO:
// - Inserir a venda
// - Inserir os itens da venda
// - Dar baixa no estoque de cada produto
// Se qualquer passo falhar, tudo é desfeito (rollback),
// para nunca deixar o estoque inconsistente.
// =====================================================

const { pool } = require('../database/connection');

// GET /vendas -> lista vendas com nome do cliente e do usuário
async function listarVendas(req, res) {
  try {
    const [vendas] = await pool.query(`
      SELECT v.id_venda, v.data_venda, v.valor_total, v.forma_pagamento, v.status,
             c.nome AS cliente, u.nome AS vendedor
      FROM vendas v
      JOIN clientes c ON c.id_cliente = v.id_cliente
      JOIN usuarios u ON u.id_usuario = v.id_usuario
      ORDER BY v.data_venda DESC
    `);
    res.json(vendas);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar vendas', detalhes: erro.message });
  }
}

// GET /vendas/:id -> detalhe de uma venda com seus itens
async function buscarVendaPorId(req, res) {
  try {
    const { id } = req.params;

    const [vendas] = await pool.query('SELECT * FROM vendas WHERE id_venda = ?', [id]);
    if (vendas.length === 0) {
      return res.status(404).json({ erro: 'Venda não encontrada' });
    }

    const [itens] = await pool.query(
      `SELECT iv.*, p.nome AS produto
       FROM itens_venda iv
       JOIN produtos p ON p.id_produto = iv.id_produto
       WHERE iv.id_venda = ?`,
      [id]
    );

    res.json({ ...vendas[0], itens });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar venda', detalhes: erro.message });
  }
}

// POST /vendas
// Corpo esperado:
// {
//   "id_cliente": 1,
//   "id_usuario": 1,
//   "forma_pagamento": "Pix",
//   "itens": [
//     { "id_produto": 1, "quantidade": 2 },
//     { "id_produto": 3, "quantidade": 1 }
//   ]
// }
async function registrarVenda(req, res) {
  const { id_cliente, id_usuario, forma_pagamento, itens } = req.body;

  if (!id_cliente || !id_usuario || !Array.isArray(itens) || itens.length === 0) {
    return res.status(400).json({
      erro: 'Os campos id_cliente, id_usuario e itens (lista não vazia) são obrigatórios'
    });
  }

  // Pega uma conexão exclusiva do pool para controlar a transação manualmente
  const conexao = await pool.getConnection();

  try {
    await conexao.beginTransaction();

    let valorTotal = 0;
    const itensProcessados = [];

    // 1) Verifica estoque e calcula subtotal de cada item
    for (const item of itens) {
      const [produtos] = await conexao.query(
        'SELECT * FROM produtos WHERE id_produto = ? FOR UPDATE',
        [item.id_produto]
      );

      if (produtos.length === 0) {
        throw new Error(`Produto id ${item.id_produto} não encontrado`);
      }

      const produto = produtos[0];

      if (produto.quantidade_estoque < item.quantidade) {
        throw new Error(
          `Estoque insuficiente para "${produto.nome}" (disponível: ${produto.quantidade_estoque})`
        );
      }

      const subtotal = Number(produto.preco) * item.quantidade;
      valorTotal += subtotal;

      itensProcessados.push({
        id_produto: produto.id_produto,
        quantidade: item.quantidade,
        preco_unitario: produto.preco,
        subtotal
      });
    }

    // 2) Insere o cabeçalho da venda
    const [resultadoVenda] = await conexao.query(
      `INSERT INTO vendas (id_cliente, id_usuario, valor_total, forma_pagamento)
       VALUES (?, ?, ?, ?)`,
      [id_cliente, id_usuario, valorTotal, forma_pagamento || null]
    );
    const idVenda = resultadoVenda.insertId;

    // 3) Insere os itens da venda e dá baixa no estoque
    for (const item of itensProcessados) {
      await conexao.query(
        `INSERT INTO itens_venda (id_venda, id_produto, quantidade, preco_unitario, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [idVenda, item.id_produto, item.quantidade, item.preco_unitario, item.subtotal]
      );

      await conexao.query(
        `UPDATE produtos SET quantidade_estoque = quantidade_estoque - ?
         WHERE id_produto = ?`,
        [item.quantidade, item.id_produto]
      );
    }

    // Tudo certo: confirma a transação
    await conexao.commit();

    res.status(201).json({
      mensagem: 'Venda registrada com sucesso!',
      id_venda: idVenda,
      valor_total: valorTotal
    });
  } catch (erro) {
    // Algo deu errado: desfaz tudo (nenhum dado fica salvo pela metade)
    await conexao.rollback();
    res.status(400).json({ erro: 'Não foi possível registrar a venda', detalhes: erro.message });
  } finally {
    conexao.release();
  }
}

module.exports = { listarVendas, buscarVendaPorId, registrarVenda };
