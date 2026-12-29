// Aqui o aplicativo Express é montado: configurações, middlewares e rotas.
// O arquivo server.js só liga o servidor. Separar assim facilita testar.
const path = require('path');
const express = require('express');
const session = require('express-session');
const db = require('./db');
const { exigirLogin } = require('./middlewares/auth');
const { avisos } = require('./middlewares/avisos');

const app = express();

// Telas: usamos EJS (HTML com pedacinhos de JavaScript dentro).
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Arquivos fixos (CSS) ficam na pasta public/.
app.use(express.static(path.join(__dirname, '..', 'public')));

// Lê os dados enviados pelos formulários (req.body).
app.use(express.urlencoded({ extended: false }));

// Sessão: é o que "lembra" que a pessoa fez login.
// O navegador guarda só um cookie com um código; os dados ficam no servidor.
app.use(session({
  name: 'vetlaudos.sid',
  secret: process.env.SEGREDO_SESSAO,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true, // o JavaScript da página não consegue ler o cookie
    sameSite: 'lax', // outros sites não conseguem enviar formulários usando o cookie
    secure: process.env.NODE_ENV === 'production', // só HTTPS quando estiver no ar
    maxAge: 8 * 60 * 60 * 1000, // 8 horas
  },
}));

app.use(avisos);

// Rotas abertas (não precisam de login).
app.use(require('./routes/auth'));

// Daqui para baixo, tudo exige login.
app.use(exigirLogin);

app.get('/', async (req, res) => {
  // Painel inicial com a contagem de cada cadastro.
  const [[contagem]] = await db.query(
    `SELECT
       (SELECT COUNT(*) FROM tutores) AS tutores,
       (SELECT COUNT(*) FROM animais) AS animais,
       (SELECT COUNT(*) FROM veterinarios) AS veterinarios`,
  );
  res.render('inicio', { titulo: 'Início', contagem });
});

app.use('/tutores', require('./routes/tutores'));
app.use('/animais', require('./routes/animais'));
app.use('/veterinarios', require('./routes/veterinarios'));

// Nenhuma rota respondeu: página não encontrada.
app.use((req, res) => {
  res.status(404).render('erro', {
    titulo: 'Página não encontrada',
    mensagem: 'O endereço não existe ou o registro foi apagado.',
  });
});

// Algum erro aconteceu numa rota: mostra uma página amigável.
// (Os detalhes vão só para o terminal, não para quem está usando.)
// eslint-disable-next-line no-unused-vars
app.use((erro, req, res, next) => {
  console.error(erro);
  res.status(500).render('erro', {
    titulo: 'Algo deu errado',
    mensagem: 'Tente de novo. Se continuar, veja a mensagem no terminal do servidor.',
  });
});

module.exports = app;
