-- =====================================================
-- Sistema de Controle de Estoque e Vendas
-- Script de criação do banco de dados (MySQL)
-- =====================================================

CREATE DATABASE IF NOT EXISTS sistema_estoque_vendas
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE sistema_estoque_vendas;

-- ---------------------------------------------------
-- Tabela: usuarios
-- Armazena quem opera o sistema (login/autenticação)
-- ---------------------------------------------------
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,           -- salva com hash (bcrypt), nunca texto puro
    perfil VARCHAR(30) DEFAULT 'usuario',  -- 'admin' ou 'usuario'
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------
-- Tabela: clientes
-- ---------------------------------------------------
CREATE TABLE clientes (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) UNIQUE,
    telefone VARCHAR(20),
    email VARCHAR(100),
    endereco VARCHAR(150)
);

-- ---------------------------------------------------
-- Tabela: produtos
-- Controle de estoque (quantidade_estoque nunca negativo)
-- ---------------------------------------------------
CREATE TABLE produtos (
    id_produto INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    preco DECIMAL(10,2) NOT NULL,
    quantidade_estoque INT NOT NULL DEFAULT 0,
    categoria VARCHAR(50),
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,
    CHECK (quantidade_estoque >= 0)
);

-- ---------------------------------------------------
-- Tabela: vendas
-- Cabeçalho da venda (quem comprou, quem registrou, total)
-- ---------------------------------------------------
CREATE TABLE vendas (
    id_venda INT AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT NOT NULL,
    id_usuario INT NOT NULL,
    data_venda DATETIME DEFAULT CURRENT_TIMESTAMP,
    valor_total DECIMAL(10,2) NOT NULL,
    forma_pagamento VARCHAR(30),
    status VARCHAR(20) DEFAULT 'concluida', -- concluida / cancelada
    FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente),
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

-- ---------------------------------------------------
-- Tabela: itens_venda
-- Detalhe da venda (N:N entre vendas e produtos)
-- ---------------------------------------------------
CREATE TABLE itens_venda (
    id_item_venda INT AUTO_INCREMENT PRIMARY KEY,
    id_venda INT NOT NULL,
    id_produto INT NOT NULL,
    quantidade INT NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (id_venda) REFERENCES vendas(id_venda) ON DELETE CASCADE,
    FOREIGN KEY (id_produto) REFERENCES produtos(id_produto)
);

-- ---------------------------------------------------
-- Índices para otimizar consultas frequentes
-- ---------------------------------------------------
CREATE INDEX idx_vendas_cliente ON vendas(id_cliente);
CREATE INDEX idx_vendas_data ON vendas(data_venda);
CREATE INDEX idx_itens_venda ON itens_venda(id_venda);

-- ---------------------------------------------------
-- Dados de teste (mesmos do PDF, para manter consistência)
-- ---------------------------------------------------
INSERT INTO produtos (nome, descricao, preco, quantidade_estoque, categoria) VALUES
('Mouse Gamer', 'Mouse com iluminação RGB', 89.90, 20, 'Informática'),
('Teclado Mecânico', 'Teclado mecânico ABNT2', 199.90, 10, 'Informática'),
('Monitor 24 Polegadas', 'Monitor Full HD', 799.90, 5, 'Informática');

INSERT INTO usuarios (nome, email, senha, perfil) VALUES
('Administrador', 'admin@sistema.com', '$2b$10$exemploHashSubstituirNoCadastroReal', 'admin');

INSERT INTO clientes (nome, cpf, telefone, email, endereco) VALUES
('Cliente Teste', '000.000.000-00', '(21) 90000-0000', 'cliente@teste.com', 'Rua Exemplo, 123');
