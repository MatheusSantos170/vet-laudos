// Funções de banco de dados para os veterinários solicitantes.
const db = require('../db');

async function listar(busca) {
  if (busca) {
    const termo = `%${busca}%`;
    const [linhas] = await db.query(
      `SELECT * FROM veterinarios
        WHERE nome LIKE ? OR crmv LIKE ? OR clinica LIKE ?
        ORDER BY nome`,
      [termo, termo, termo],
    );
    return linhas;
  }
  const [linhas] = await db.query('SELECT * FROM veterinarios ORDER BY nome');
  return linhas;
}

async function buscarPorId(id) {
  const [linhas] = await db.query('SELECT * FROM veterinarios WHERE id = ?', [id]);
  return linhas[0] || null;
}

async function criar(dados) {
  const [resultado] = await db.query(
    `INSERT INTO veterinarios (nome, crmv, uf_crmv, clinica, telefone, email)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [dados.nome, dados.crmv, dados.uf_crmv, dados.clinica, dados.telefone, dados.email],
  );
  return resultado.insertId;
}

async function atualizar(id, dados) {
  await db.query(
    `UPDATE veterinarios
        SET nome = ?, crmv = ?, uf_crmv = ?, clinica = ?, telefone = ?, email = ?
      WHERE id = ?`,
    [dados.nome, dados.crmv, dados.uf_crmv, dados.clinica, dados.telefone, dados.email, id],
  );
}

async function apagar(id) {
  await db.query('DELETE FROM veterinarios WHERE id = ?', [id]);
}

module.exports = { listar, buscarPorId, criar, atualizar, apagar };
