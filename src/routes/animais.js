// Rotas do cadastro de animais. Mesmo padrão das rotas de tutores.
const express = require('express');
const animais = require('../models/animais');
const tutores = require('../models/tutores');
const { validarAnimal, descreverIdade } = require('../validacao');

const router = express.Router();

// Espécies sugeridas no formulário (a pessoa ainda pode digitar outra).
const ESPECIES = ['Canina', 'Felina', 'Equina', 'Bovina', 'Ave', 'Coelho', 'Roedor', 'Réptil'];

// Mostra o formulário com a lista de tutores para escolher.
async function mostrarForm(res, { titulo, animal, erros, status = 200 }) {
  const listaTutores = await tutores.listarParaSelecao();
  res.status(status).render('animais/form', {
    titulo, animal, erros, tutores: listaTutores, especies: ESPECIES,
  });
}

// Prepara a idade para os campos "anos" e "meses" do formulário.
function comIdadeSeparada(animal) {
  if (animal.idade_meses === null || animal.idade_meses === undefined) return animal;
  return {
    ...animal,
    idade_anos: Math.floor(animal.idade_meses / 12),
    idade_meses_resto: animal.idade_meses % 12,
  };
}

router.get('/', async (req, res) => {
  const busca = String(req.query.busca || '').trim();
  const lista = await animais.listar({ busca });
  res.render('animais/lista', {
    titulo: 'Animais', animais: lista, busca, descreverIdade,
  });
});

router.get('/novo', async (req, res) => {
  // Se veio de um tutor (?tutor=5), o tutor já vem escolhido.
  await mostrarForm(res, {
    titulo: 'Novo animal', animal: { tutor_id: Number(req.query.tutor) || null }, erros: [],
  });
});

router.post('/', async (req, res) => {
  const { dados, erros } = validarAnimal(req.body);
  if (dados.tutor_id && !(await tutores.buscarPorId(dados.tutor_id))) {
    erros.push('O tutor escolhido não existe.');
  }
  if (erros.length) {
    return mostrarForm(res, {
      titulo: 'Novo animal', animal: { ...req.body, ...dados }, erros, status: 400,
    });
  }
  await animais.criar(dados);
  req.session.aviso = { tipo: 'sucesso', texto: 'Animal cadastrado.' };
  res.redirect('/animais');
});

router.get('/:id/editar', async (req, res, next) => {
  const animal = await animais.buscarPorId(req.params.id);
  if (!animal) return next();
  await mostrarForm(res, { titulo: 'Editar animal', animal: comIdadeSeparada(animal), erros: [] });
});

router.post('/:id', async (req, res, next) => {
  const animal = await animais.buscarPorId(req.params.id);
  if (!animal) return next();
  const { dados, erros } = validarAnimal(req.body);
  if (dados.tutor_id && !(await tutores.buscarPorId(dados.tutor_id))) {
    erros.push('O tutor escolhido não existe.');
  }
  if (erros.length) {
    return mostrarForm(res, {
      titulo: 'Editar animal', animal: { ...req.body, ...dados, id: animal.id }, erros, status: 400,
    });
  }
  await animais.atualizar(animal.id, dados);
  req.session.aviso = { tipo: 'sucesso', texto: 'Animal atualizado.' };
  res.redirect('/animais');
});

router.post('/:id/apagar', async (req, res) => {
  await animais.apagar(req.params.id);
  req.session.aviso = { tipo: 'sucesso', texto: 'Animal apagado.' };
  res.redirect('/animais');
});

module.exports = router;
