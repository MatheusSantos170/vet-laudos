// Rotas do cadastro de veterinários solicitantes.
const express = require('express');
const veterinarios = require('../models/veterinarios');
const { validarVeterinario, UFS } = require('../validacao');

const router = express.Router();

function mostrarForm(res, { titulo, veterinario, erros, status = 200 }) {
  res.status(status).render('veterinarios/form', { titulo, veterinario, erros, ufs: UFS });
}

// Salva (criar ou atualizar) e trata o caso de CRMV repetido.
async function salvar(req, res, { id, titulo }) {
  const { dados, erros } = validarVeterinario(req.body);
  if (!erros.length) {
    try {
      if (id) await veterinarios.atualizar(id, dados);
      else await veterinarios.criar(dados);
      req.session.aviso = {
        tipo: 'sucesso', texto: id ? 'Veterinário atualizado.' : 'Veterinário cadastrado.',
      };
      return res.redirect('/veterinarios');
    } catch (erro) {
      // A tabela tem UNIQUE (crmv, uf_crmv): o banco recusa CRMV repetido.
      if (erro.code !== 'ER_DUP_ENTRY') throw erro;
      erros.push('Já existe um veterinário com este CRMV neste estado.');
    }
  }
  return mostrarForm(res, { titulo, veterinario: { ...dados, id }, erros, status: 400 });
}

router.get('/', async (req, res) => {
  const busca = String(req.query.busca || '').trim();
  const lista = await veterinarios.listar(busca);
  res.render('veterinarios/lista', { titulo: 'Veterinários', veterinarios: lista, busca });
});

router.get('/novo', (req, res) => {
  mostrarForm(res, { titulo: 'Novo veterinário', veterinario: {}, erros: [] });
});

router.post('/', (req, res) => salvar(req, res, { titulo: 'Novo veterinário' }));

router.get('/:id/editar', async (req, res, next) => {
  const veterinario = await veterinarios.buscarPorId(req.params.id);
  if (!veterinario) return next();
  mostrarForm(res, { titulo: 'Editar veterinário', veterinario, erros: [] });
});

router.post('/:id', async (req, res, next) => {
  const veterinario = await veterinarios.buscarPorId(req.params.id);
  if (!veterinario) return next();
  return salvar(req, res, { id: veterinario.id, titulo: 'Editar veterinário' });
});

router.post('/:id/apagar', async (req, res) => {
  await veterinarios.apagar(req.params.id);
  req.session.aviso = { tipo: 'sucesso', texto: 'Veterinário apagado.' };
  res.redirect('/veterinarios');
});

module.exports = router;
