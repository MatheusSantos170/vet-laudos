// Ponto de partida do sistema: carrega o .env e liga o servidor.
require('dotenv').config({ quiet: true });

if (!process.env.SEGREDO_SESSAO) {
  console.error('Falta a variável SEGREDO_SESSAO no arquivo .env (veja o .env.example).');
  process.exit(1);
}

const app = require('./app');

const porta = Number(process.env.PORTA) || 3000;
app.listen(porta, () => {
  console.log(`vet-laudos rodando em http://localhost:${porta}`);
});
