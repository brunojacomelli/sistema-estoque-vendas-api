// =====================================================
// Controller de Clientes
// =====================================================

const { pool } = require('../database/connection');

// GET /clientes
async function listarClientes(req, res) {
  try {
    const [clientes] = await pool.query('SELECT * FROM clientes ORDER BY id_cliente DESC');
    res.json(clientes);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar clientes', detalhes: erro.message });
  }
}

// GET /clientes/:id
async function buscarClientePorId(req, res) {
  try {
    const { id } = req.params;
    const [clientes] = await pool.query(
      'SELECT * FROM clientes WHERE id_cliente = ?',
      [id]
    );

    if (clientes.length === 0) {
      return res.status(404).json({ erro: 'Cliente não encontrado' });
    }

    res.json(clientes[0]);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar cliente', detalhes: erro.message });
  }
}

// POST /clientes
async function cadastrarCliente(req, res) {
  try {
    const { nome, cpf, telefone, email, endereco } = req.body;

    if (!nome) {
      return res.status(400).json({ erro: 'O campo nome é obrigatório' });
    }

    const [resultado] = await pool.query(
      `INSERT INTO clientes (nome, cpf, telefone, email, endereco)
       VALUES (?, ?, ?, ?, ?)`,
      [nome, cpf || null, telefone || null, email || null, endereco || null]
    );

    res.status(201).json({
      mensagem: 'Cliente cadastrado com sucesso!',
      id_cliente: resultado.insertId
    });
  } catch (erro) {
    // erro 1062 do MySQL = violação de UNIQUE (cpf duplicado, por exemplo)
    if (erro.errno === 1062) {
      return res.status(409).json({ erro: 'CPF já cadastrado para outro cliente' });
    }
    res.status(500).json({ erro: 'Erro ao cadastrar cliente', detalhes: erro.message });
  }
}

// PUT /clientes/:id
async function atualizarCliente(req, res) {
  try {
    const { id } = req.params;
    const { nome, cpf, telefone, email, endereco } = req.body;

    const [resultado] = await pool.query(
      `UPDATE clientes
       SET nome = ?, cpf = ?, telefone = ?, email = ?, endereco = ?
       WHERE id_cliente = ?`,
      [nome, cpf, telefone, email, endereco, id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Cliente não encontrado' });
    }

    res.json({ mensagem: 'Cliente atualizado com sucesso!' });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao atualizar cliente', detalhes: erro.message });
  }
}

// DELETE /clientes/:id
async function excluirCliente(req, res) {
  try {
    const { id } = req.params;
    const [resultado] = await pool.query(
      'DELETE FROM clientes WHERE id_cliente = ?',
      [id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Cliente não encontrado' });
    }

    res.json({ mensagem: 'Cliente excluído com sucesso!' });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao excluir cliente', detalhes: erro.message });
  }
}

module.exports = {
  listarClientes,
  buscarClientePorId,
  cadastrarCliente,
  atualizarCliente,
  excluirCliente
};
