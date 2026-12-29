// Cria um usuário para entrar no sistema.
// Não existe tela de cadastro de usuário de propósito: só quem tem
// acesso ao servidor consegue criar contas.
//
// Uso:
//   npm run criar-usuario -- "Seu Nome" seu@email.com
// A senha é pedida depois, no terminal (assim ela não fica no histórico).
require('dotenv').config({ quiet: true });
const readline = require('readline');
const bcrypt = require('bcryptjs');
const db = require('../src/db');
const usuarios = require('../src/models/usuarios');
const { emailValido } = require('../src/validacao');

function perguntarSenha(pergunta) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(pergunta, (resposta) => {
      rl.close();
      resolve(resposta);
    });
  });
}

async function main() {
  const [nome, emailBruto] = process.argv.slice(2);
  const email = String(emailBruto || '').trim().toLowerCase();
  if (!nome || !emailValido(email)) {
    console.log('Uso: npm run criar-usuario -- "Seu Nome" seu@email.com');
    process.exitCode = 1;
    return;
  }
  if (await usuarios.buscarPorEmail(email)) {
    console.log('Já existe um usuário com este e-mail.');
    process.exitCode = 1;
    return;
  }
  // SENHA_NOVO_USUARIO serve só para automatizar (ex.: testes).
  const senha = process.env.SENHA_NOVO_USUARIO || await perguntarSenha('Senha (mínimo 8 caracteres): ');
  if (senha.length < 8) {
    console.log('A senha precisa ter pelo menos 8 caracteres.');
    process.exitCode = 1;
    return;
  }
  // O número 12 é o "custo": quanto maior, mais lento para quem tentar adivinhar.
  const senhaHash = await bcrypt.hash(senha, 12);
  const id = await usuarios.criar({ nome, email, senhaHash });
  console.log(`Usuário criado (id ${id}). Já pode entrar com ${email}.`);
}

main()
  .catch((erro) => {
    console.error('Não consegui criar o usuário:', erro.message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
