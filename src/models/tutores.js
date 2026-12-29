// Funções de banco de dados para os tutores (CRUD:
// Create = criar, Read = ler, Update = atualizar, Delete = apagar).
const db = require('../db');

async function listar(busca) {
  if (busca) {
    const termo = `%${busca}%`;
    const [linhas] = await db.query(
      `SELECT t.*, COUNT(a.id) AS total_animais
         FROM tutores t
         LEFT JOIN animais a ON a.tutor_id = t.id
        WHERE t.nome LIKE ? OR t.cpf LIKE ? OR t.telefone LIKE ?
        GROUP BY t.id
        ORDER BY t.nome`,
      [termo, termo, termo],
    );
    return linhas;
  }
  const [linhas] = await db.query(
    `SELECT t.*, COUNT(a.id) AS total_animais
       FROM tutores t
       LEFT JOIN animais a ON a.tutor_id = t.id
      GROUP BY t.id
      ORDER BY t.nome`,
  );
  return linhas;
}

// Lista curta (só id e nome) para preencher o campo "tutor" do animal.
async function listarParaSelecao() {
  const [linhas] = await db.query('SELECT id, nome FROM tutores ORDER BY nome');
  return linhas;
}

async function buscarPorId(id) {
  const [linhas] = await db.query('SELECT * FROM tutores WHERE id = ?', [id]);
  return linhas[0] || null;
}

async function criar(dados) {
  const [resultado] = await db.query(
    'INSERT INTO tutores (nome, cpf, telefone, email, endereco) VALUES (?, ?, ?, ?, ?)',
    [dados.nome, dados.cpf, dados.telefone, dados.email, dados.endereco],
  );
  return resultado.insertId;
}

async function atualizar(id, dados) {
  await db.query(
    'UPDATE tutores SET nome = ?, cpf = ?, telefone = ?, email = ?, endereco = ? WHERE id = ?',
    [dados.nome, dados.cpf, dados.telefone, dados.email, dados.endereco, id],
  );
}

async function apagar(id) {
  await db.query('DELETE FROM tutores WHERE id = ?', [id]);
}

module.exports = { listar, listarParaSelecao, buscarPorId, criar, atualizar, apagar };
