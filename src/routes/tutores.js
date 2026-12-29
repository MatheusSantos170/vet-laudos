// Rotas do cadastro de tutores.
//
// GET  /tutores              -> lista (com busca)
// GET  /tutores/novo         -> formulário vazio
// POST /tutores              -> salva um tutor novo
// GET  /tutores/:id/editar   -> formulário preenchido
// POST /tutores/:id          -> salva as mudanças
// POST /tutores/:id/apagar   -> apaga
const express = require('express');
const tutores = require('../models/tutores');
const animais = require('../models/animais');
const { validarTutor } = require('../validacao');

const router = express.Router();

router.get('/', async (req, res) => {
  const busca = String(req.query.busca || '').trim();
  const lista = await tutores.listar(busca);
  res.render('tutores/lista', { titulo: 'Tutores', tutores: lista, busca });
});

router.get('/novo', (req, res) => {
  res.render('tutores/form', { titulo: 'Novo tutor', tutor: {}, erros: [] });
});

router.post('/', async (req, res) => {
  const { dados, erros } = validarTutor(req.body);
  if (erros.length) {
    return res.status(400).render('tutores/form', { titulo: 'Novo tutor', tutor: dados, erros });
  }
  await tutores.criar(dados);
  req.session.aviso = { tipo: 'sucesso', texto: 'Tutor cadastrado.' };
  res.redirect('/tutores');
});

router.get('/:id/editar', async (req, res, next) => {
  const tutor = await tutores.buscarPorId(req.params.id);
  if (!tutor) return next(); // vai para a página "não encontrado"
  const animaisDoTutor = await animais.listar({ tutorId: tutor.id });
  res.render('tutores/form', {
    titulo: 'Editar tutor', tutor, erros: [], animais: animaisDoTutor,
  });
});

router.post('/:id', async (req, res, next) => {
  const tutor = await tutores.buscarPorId(req.params.id);
  if (!tutor) return next();
  const { dados, erros } = validarTutor(req.body);
  if (erros.length) {
    return res.status(400).render('tutores/form', {
      titulo: 'Editar tutor', tutor: { ...dados, id: tutor.id }, erros,
    });
  }
  await tutores.atualizar(tutor.id, dados);
  req.session.aviso = { tipo: 'sucesso', texto: 'Tutor atualizado.' };
  res.redirect('/tutores');
});

router.post('/:id/apagar', async (req, res) => {
  try {
    await tutores.apagar(req.params.id);
    req.session.aviso = { tipo: 'sucesso', texto: 'Tutor apagado.' };
  } catch (erro) {
    // O banco não deixa apagar um tutor que ainda tem animais (ON DELETE RESTRICT).
    if (erro.code !== 'ER_ROW_IS_REFERENCED_2') throw erro;
    req.session.aviso = {
      tipo: 'erro',
      texto: 'Este tutor tem animais cadastrados. Apague ou mude os animais de tutor antes.',
    };
  }
  res.redirect('/tutores');
});

module.exports = router;
