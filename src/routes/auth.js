// Rotas de entrada e saída do sistema (login e logout).
const express = require('express');
const bcrypt = require('bcryptjs');
const usuarios = require('../models/usuarios');

const router = express.Router();

// Um hash qualquer, usado quando o e-mail não existe.
// Assim a resposta demora o mesmo tempo nos dois casos e ninguém
// descobre quais e-mails estão cadastrados medindo o tempo.
const HASH_FALSO = bcrypt.hashSync('senha-que-ninguem-usa', 10);

router.get('/login', (req, res) => {
  if (req.session.usuario) return res.redirect('/');
  res.render('login', { titulo: 'Entrar', email: '' });
});

router.post('/login', async (req, res, next) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const senha = String(req.body.senha || '');

  const usuario = email ? await usuarios.buscarPorEmail(email) : null;
  // bcrypt.compare pega a senha digitada, calcula o hash e compara.
  const senhaCerta = await bcrypt.compare(senha, usuario ? usuario.senha_hash : HASH_FALSO);

  if (!usuario || !senhaCerta) {
    // Mensagem igual para e-mail errado e senha errada, de propósito.
    res.locals.aviso = { tipo: 'erro', texto: 'E-mail ou senha incorretos.' };
    return res.status(401).render('login', { titulo: 'Entrar', email });
  }

  // Cria uma sessão nova ao entrar (evita um ataque chamado "session fixation").
  req.session.regenerate((erro) => {
    if (erro) return next(erro);
    req.session.usuario = { id: usuario.id, nome: usuario.nome, email: usuario.email };
    req.session.aviso = { tipo: 'sucesso', texto: `Bem-vindo(a), ${usuario.nome}!` };
    return res.redirect('/');
  });
});

router.post('/sair', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('vetlaudos.sid');
    res.redirect('/login');
  });
});

module.exports = router;
