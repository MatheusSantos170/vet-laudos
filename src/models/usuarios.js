// Tudo que mexe na tabela "usuarios" fica aqui.
// As rotas não escrevem SQL: elas chamam estas funções.
const db = require('../db');

async function buscarPorEmail(email) {
  // O "?" é trocado pelo valor com segurança (evita SQL injection).
  const [linhas] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
  return linhas[0] || null;
}

async function criar({ nome, email, senhaHash }) {
  const [resultado] = await db.query(
    'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
    [nome, email, senhaHash],
  );
  return resultado.insertId;
}

module.exports = { buscarPorEmail, criar };
