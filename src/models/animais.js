// Funções de banco de dados para os animais.
// Repare no JOIN: ele junta cada animal com o nome do seu tutor.
const db = require('../db');

async function listar({ busca, tutorId } = {}) {
  const condicoes = [];
  const valores = [];
  if (busca) {
    condicoes.push('(a.nome LIKE ? OR a.especie LIKE ? OR a.raca LIKE ? OR t.nome LIKE ?)');
    const termo = `%${busca}%`;
    valores.push(termo, termo, termo, termo);
  }
  if (tutorId) {
    condicoes.push('a.tutor_id = ?');
    valores.push(tutorId);
  }
  const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
  const [linhas] = await db.query(
    `SELECT a.*, t.nome AS tutor_nome
       FROM animais a
       JOIN tutores t ON t.id = a.tutor_id
       ${where}
      ORDER BY a.nome`,
    valores,
  );
  return linhas;
}

async function buscarPorId(id) {
  const [linhas] = await db.query(
    `SELECT a.*, t.nome AS tutor_nome
       FROM animais a
       JOIN tutores t ON t.id = a.tutor_id
      WHERE a.id = ?`,
    [id],
  );
  return linhas[0] || null;
}

async function criar(dados) {
  const [resultado] = await db.query(
    `INSERT INTO animais (tutor_id, nome, especie, raca, sexo, data_nascimento, idade_meses)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [dados.tutor_id, dados.nome, dados.especie, dados.raca, dados.sexo,
      dados.data_nascimento, dados.idade_meses],
  );
  return resultado.insertId;
}

async function atualizar(id, dados) {
  await db.query(
    `UPDATE animais
        SET tutor_id = ?, nome = ?, especie = ?, raca = ?, sexo = ?,
            data_nascimento = ?, idade_meses = ?
      WHERE id = ?`,
    [dados.tutor_id, dados.nome, dados.especie, dados.raca, dados.sexo,
      dados.data_nascimento, dados.idade_meses, id],
  );
}

async function apagar(id) {
  await db.query('DELETE FROM animais WHERE id = ?', [id]);
}

module.exports = { listar, buscarPorId, criar, atualizar, apagar };
