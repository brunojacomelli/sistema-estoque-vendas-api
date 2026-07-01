# Sistema de Controle de Estoque e Vendas — API Back-End

Projeto acadêmico desenvolvido para a disciplina **Desenvolvimento Web Back-End**.
A aplicação é uma API REST para controle de estoque e vendas de uma pequena empresa/comércio, permitindo o gerenciamento de produtos, clientes, usuários e vendas.

## 📌 Status do Projeto

- ✅ **AV1 (Entrega Parcial)** — 24/04/2026: planejamento, banco de dados e estrutura inicial da API
- 🔜 **AV2 (Entrega Final)** — 30/06/2026: API completa, autenticação, testes e front-end simples

## 🎯 Objetivo

Desenvolver uma aplicação Back-End capaz de:
- Cadastrar, consultar, atualizar e excluir produtos, clientes e usuários
- Registrar vendas com controle automático de estoque
- Disponibilizar todas as funcionalidades através de uma API REST

## 🛠️ Tecnologias Utilizadas

| Camada | Tecnologia |
|---|---|
| Linguagem | JavaScript |
| Back-End | Node.js |
| Framework | Express.js |
| Banco de Dados | MySQL |
| Autenticação | JWT (jsonwebtoken) + bcryptjs |
| Gerenciador do Banco | MySQL Workbench |
| Testes da API | Postman |
| Versionamento | Git / GitHub |
| Front-End (futuro) | HTML, CSS e JavaScript |

## 📁 Estrutura do Projeto

```
sistema-estoque-vendas-api/
├── database/
│   └── schema.sql                  # script de criação do banco + dados de teste
├── src/
│   ├── database/
│   │   └── connection.js           # conexão (pool) com o MySQL
│   ├── controllers/
│   │   ├── produtos.controller.js
│   │   ├── clientes.controller.js
│   │   ├── usuarios.controller.js
│   │   └── vendas.controller.js
│   ├── middlewares/
│   │   └── auth.middleware.js      # verificação do token JWT
│   └── routes/
│       ├── produtos.routes.js
│       ├── clientes.routes.js
│       ├── usuarios.routes.js
│       └── vendas.routes.js
├── server.js                       # arquivo principal do servidor
├── package.json
├── .env.example                    # modelo das variáveis de ambiente
└── .gitignore
```

## 🗄️ Modelo de Dados

- **usuarios** → quem opera o sistema (login)
- **clientes** → quem compra
- **produtos** → itens em estoque
- **vendas** → cabeçalho da venda (cliente, usuário, total, forma de pagamento)
- **itens_venda** → produtos vendidos em cada venda (relação N:N entre vendas e produtos)

O script completo está em [`database/schema.sql`](./database/schema.sql).

## ⚙️ Como Rodar o Projeto

### Pré-requisitos
- [Node.js](https://nodejs.org/) instalado (v18+)
- [MySQL](https://www.mysql.com/) instalado e rodando
- [Postman](https://www.postman.com/) (opcional, para testar a API)

### Passo a passo

1. **Clone o repositório**
   ```bash
   git clone <url-do-repositorio>
   cd sistema-estoque-vendas-api
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Crie o banco de dados**

   Abra o MySQL Workbench (ou o terminal do MySQL) e execute o script:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

4. **Configure as variáveis de ambiente**

   Copie o arquivo de exemplo e preencha com seus dados:
   ```bash
   cp .env.example .env
   ```

5. **Inicie o servidor**
   ```bash
   npm run dev
   ```

   O servidor estará rodando em `http://localhost:3000`.

## 📡 Rotas da API

### Usuários
| Método | Rota | Descrição | Autenticação |
|---|---|---|---|
| POST | `/usuarios` | Cadastra um novo usuário | Não |
| POST | `/usuarios/login` | Realiza login e retorna um token JWT | Não |
| GET | `/usuarios` | Lista os usuários | Sim |

### Produtos
| Método | Rota | Descrição | Autenticação |
|---|---|---|---|
| GET | `/produtos` | Lista todos os produtos | Não |
| GET | `/produtos/:id` | Busca um produto específico | Não |
| POST | `/produtos` | Cadastra um novo produto | Sim |
| PUT | `/produtos/:id` | Atualiza um produto | Sim |
| DELETE | `/produtos/:id` | Remove um produto | Sim |

### Clientes
| Método | Rota | Descrição | Autenticação |
|---|---|---|---|
| GET | `/clientes` | Lista todos os clientes | Sim |
| GET | `/clientes/:id` | Busca um cliente específico | Sim |
| POST | `/clientes` | Cadastra um novo cliente | Sim |
| PUT | `/clientes/:id` | Atualiza um cliente | Sim |
| DELETE | `/clientes/:id` | Remove um cliente | Sim |

### Vendas
| Método | Rota | Descrição | Autenticação |
|---|---|---|---|
| GET | `/vendas` | Lista todas as vendas | Sim |
| GET | `/vendas/:id` | Detalha uma venda (com itens) | Sim |
| POST | `/vendas` | Registra uma nova venda (dá baixa no estoque) | Sim |

> Rotas autenticadas exigem o header: `Authorization: Bearer <token>` (token obtido no login).

### Exemplo — Registrar uma venda

```http
POST /vendas
Authorization: Bearer <seu_token>
Content-Type: application/json

{
  "id_cliente": 1,
  "id_usuario": 1,
  "forma_pagamento": "Pix",
  "itens": [
    { "id_produto": 1, "quantidade": 2 },
    { "id_produto": 3, "quantidade": 1 }
  ]
}
```

A venda só é confirmada se houver estoque suficiente para **todos** os itens. Caso contrário, nada é salvo (operação em transação).

## 🧪 Testes

Os testes manuais da API foram realizados via navegador e Postman, conforme registrado na apresentação da AV1.

## 👥 Gestão do Projeto

A organização das entregas foi feita através do **Trello**, com colunas separando backlog, tarefas em andamento, concluídas e pendentes.

## 📅 Cronograma

| Período | Atividade |
|---|---|
| 07/04 a 24/04 | Planejamento, definição de tecnologias e AV1 |
| Maio | Banco de dados e estrutura Back-End |
| Junho | API completa, autenticação, front-end e testes |
| 30/06 | Apresentação final (AV2) |

## 📄 Licença

Projeto acadêmico — uso educacional.
