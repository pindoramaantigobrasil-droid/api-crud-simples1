const express = require("express");
const app = express();
app.use(express.json());

// Banco de dados FAKE (em memória)
let produtos = [
  { id: 1, nome: "Teclado", preco: 100, categoria: "Periféricos" },
  { id: 2, nome: "Mouse", preco: 50, categoria: "Periféricos" }
];

// 4) Contador de ID separado da lista
let proximoId = 3;

// 5) Mensagens personalizadas de erro (centralizadas)
const ERROS = {
  PRODUTO_NAO_ENCONTRADO: "Produto não encontrado",
  CAMPOS_OBRIGATORIOS: "Nome, preço e categoria são obrigatórios",
  PRECO_NEGATIVO: "Preço não pode ser negativo",
  NOME_INVALIDO: "Nome para busca é obrigatório"
};

// ===============================
// GET - Listar todos os produtos
// ===============================
app.get("/produtos", (req, res) => {
  res.json(produtos);
});

// ===============================
// 3) GET - Buscar produto pelo nome
// Ex.: /produtos/nome/Mouse
// ===============================
app.get("/produtos/nome/:nome", (req, res) => {
  const nomeBusca = (req.params.nome || "").toLowerCase();

  if (!nomeBusca) {
    return res.status(400).json({ mensagem: ERROS.NOME_INVALIDO });
  }

  const encontrados = produtos.filter(p =>
    p.nome.toLowerCase().includes(nomeBusca)
  );

  if (encontrados.length === 0) {
    return res.status(404).json({ mensagem: ERROS.PRODUTO_NAO_ENCONTRADO });
  }

  res.json(encontrados);
});

// ===============================
// GET - Buscar produto por ID
// ===============================
app.get("/produtos/:id", (req, res) => {
  const id = Number(req.params.id);
  const produto = produtos.find(p => p.id === id);

  if (!produto) {
    return res.status(404).json({ mensagem: ERROS.PRODUTO_NAO_ENCONTRADO });
  }

  res.json(produto);
});

// ===============================
// POST - Criar novo produto
// Regras:
// 1) Adicionar campo categoria
// 2) Não permitir preço negativo
// 4) Usar contador proximoId
// 5) Mensagem personalizada
// ===============================
app.post("/produtos", (req, res) => {
  const { nome, preco, categoria } = req.body;

  if (!nome || preco === undefined || !categoria) {
    return res.status(400).json({ mensagem: ERROS.CAMPOS_OBRIGATORIOS });
  }

  if (Number(preco) < 0) {
    return res.status(400).json({ mensagem: ERROS.PRECO_NEGATIVO });
  }

  const novoProduto = {
    id: proximoId++,
    nome,
    preco: Number(preco),
    categoria
  };

  produtos.push(novoProduto);
  res.status(201).json(novoProduto);
});

// ===============================
// PUT - Atualizar produto
// Regras:
// 1) categoria pode ser atualizada
// 2) não permitir preço negativo
// 5) mensagens personalizadas
// ===============================
app.put("/produtos/:id", (req, res) => {
  const id = Number(req.params.id);
  const { nome, preco, categoria } = req.body;

  const produto = produtos.find(p => p.id === id);
  if (!produto) {
    return res.status(404).json({ mensagem: ERROS.PRODUTO_NAO_ENCONTRADO });
  }

  if (preco !== undefined && Number(preco) < 0) {
    return res.status(400).json({ mensagem: ERROS.PRECO_NEGATIVO });
  }

  produto.nome = nome ?? produto.nome;
  produto.preco = preco !== undefined ? Number(preco) : produto.preco;
  produto.categoria = categoria ?? produto.categoria;

  res.json(produto);
});

// ===============================
// DELETE - Remover produto
// ===============================
app.delete("/produtos/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = produtos.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({ mensagem: ERROS.PRODUTO_NAO_ENCONTRADO });
  }

  produtos.splice(index, 1);
  res.json({ mensagem: "Produto removido com sucesso" });
});

// Iniciar servidor
app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});