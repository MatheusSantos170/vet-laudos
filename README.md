# vet-laudos

Sistema web para um laboratório veterinário organizar tutores, animais e veterinários solicitantes, e, nas próximas etapas, emitir laudos de exames comparando os resultados com valores de referência por espécie e idade.

**Tecnologias:** Node.js, Express 5, MySQL, EJS, bcrypt, sessões com cookie protegido e testes com `node:test`.

![Tela inicial com o total de tutores, animais e veterinários](docs/prints/inicio.png)

| Lista de animais | Cadastro de animal |
|---|---|
| ![Lista de animais com busca, idade calculada e tutor](docs/prints/animais.png) | ![Formulário de novo animal com idade por data ou aproximada](docs/prints/novo-animal.png) |

![Lista de tutores](docs/prints/tutores.png)

*Os prints usam os dados de exemplo de `database/dados-exemplo.sql`. Todos são inventados.*

## Destaques técnicos

- **Segurança no login:** senha com hash bcrypt, cookie `httpOnly` e `sameSite`, e a mesma mensagem de erro para e-mail ou senha errados.
- **Proteção contra SQL injection e XSS:** consultas com parâmetros (`?`) e telas que escapam o texto.
- **Regras no banco:** chave estrangeira que impede apagar um tutor com animais e CRMV único por estado.
- **Código organizado por camadas:** rotas, validação, models (o único lugar com SQL) e telas, parecido com MVC.
- **Validação testada:** CPF, CRMV e idade do animal, com testes automáticos que não precisam do banco.

## O que já funciona (etapa 1)

- **Login com e-mail e senha.** A senha é guardada de forma protegida (hash com bcrypt).
- **Tutores** (donos dos animais): listar, buscar, cadastrar, editar e apagar.
- **Animais**, sempre ligados a um tutor: espécie, raça, sexo e idade (data de nascimento **ou** idade aproximada).
- **Veterinários solicitantes**: nome, CRMV com UF, clínica e contato.
- Telas simples em HTML, sem framework de front-end.

## Próximas etapas

1. Valores de referência por espécie e faixa etária.
2. Emissão de laudo (resultados do exame comparados com a referência).
3. Laudo em PDF.
4. Histórico de laudos por animal.

---

## Como rodar no seu computador

### 1. O que precisa ter instalado

- [Node.js](https://nodejs.org/) versão 18 ou mais nova (confira com `node -v`).
- MySQL 8 (ou MariaDB). No Windows, o instalador do MySQL já traz o **MySQL Workbench**, que ajuda bastante.

### 2. Baixar o projeto e instalar as dependências

```bash
git clone https://github.com/MatheusSantos170/vet-laudos.git
cd vet-laudos
npm install
```

`npm install` lê o `package.json` e baixa as bibliotecas para a pasta `node_modules/`.

### 3. Criar o banco de dados

O arquivo `database/schema.sql` cria o banco `vet_laudos` e as 4 tabelas.

Pelo terminal:

```bash
mysql -u root -p < database/schema.sql
```

Ou pelo **MySQL Workbench**: abra o arquivo (File > Open SQL Script) e clique no raio ⚡ para executar.

Quer ver o sistema com dados? Rode também os dados de exemplo (todos inventados):

```bash
mysql -u root -p vet_laudos < database/dados-exemplo.sql
```

### 4. Criar o arquivo `.env`

O `.env` guarda as senhas e configurações. Ele **não vai para o GitHub** (está no `.gitignore`).

```bash
cp .env.example .env
```

No Windows, pode só copiar o arquivo `.env.example` e renomear a cópia para `.env`.

Depois abra o `.env` e preencha:

- `DB_SENHA`: a senha do seu usuário do MySQL.
- `SEGREDO_SESSAO`: um texto longo e aleatório. Para gerar um:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 5. Criar o seu usuário de acesso

Não existe tela de "criar conta" (de propósito: só quem tem acesso ao servidor cria usuários).

```bash
npm run criar-usuario -- "Seu Nome" seu@email.com
```

O terminal vai pedir a senha (mínimo 8 caracteres).

### 6. Ligar o sistema

```bash
npm run dev
```

Abra **http://localhost:3000** e entre com o e-mail e a senha do passo 5.

O `npm run dev` reinicia o servidor sozinho sempre que você salva um arquivo. Para rodar "de verdade", use `npm start`.

### 7. Rodar os testes

```bash
npm test
```

Os testes conferem as validações (CPF, idade do animal, CRMV...) e não precisam do banco.

---

## Como o código está organizado

```
vet-laudos/
├── database/
│   ├── schema.sql          # cria o banco e as tabelas
│   └── dados-exemplo.sql   # dados inventados para testar
├── docs/prints/           # prints das telas usados no README
├── public/
│   └── css/estilo.css      # aparência das telas
├── scripts/
│   └── criar-usuario.js    # cria um usuário pelo terminal
├── src/
│   ├── server.js           # ponto de partida: lê o .env e liga o servidor
│   ├── app.js              # monta o Express: sessão, middlewares e rotas
│   ├── db.js               # conexão com o MySQL (pool de conexões)
│   ├── validacao.js        # confere os dados dos formulários
│   ├── middlewares/
│   │   ├── auth.js         # bloqueia quem não fez login
│   │   └── avisos.js       # mensagens tipo "Tutor salvo"
│   ├── models/             # SQL de cada tabela (só aqui tem SQL)
│   │   ├── usuarios.js
│   │   ├── tutores.js
│   │   ├── animais.js
│   │   └── veterinarios.js
│   ├── routes/             # o que fazer em cada endereço (URL)
│   │   ├── auth.js         # /login e /sair
│   │   ├── tutores.js
│   │   ├── animais.js
│   │   └── veterinarios.js
│   └── views/              # telas em EJS (HTML com JavaScript)
│       ├── partials/       # pedaços repetidos: topo, rodapé, erros, busca
│       ├── tutores/
│       ├── animais/
│       └── veterinarios/
├── test/
│   └── validacao.test.js
├── .env.example            # modelo do .env (sem senhas reais)
└── package.json
```

### O caminho de um clique

Exemplo: você clica em **Salvar** no formulário de tutor.

1. O navegador envia um `POST /tutores` com os campos do formulário.
2. Em `src/app.js`, o middleware `exigirLogin` confere se você está logado.
3. A rota em `src/routes/tutores.js` chama `validarTutor()` (`src/validacao.js`).
4. Se tiver erro, a rota mostra o formulário de novo com as mensagens.
5. Se estiver certo, chama `tutores.criar()` (`src/models/tutores.js`), que roda o `INSERT` no MySQL.
6. A rota guarda o aviso "Tutor cadastrado." e manda o navegador para `/tutores`.
7. A lista é montada pela tela `src/views/tutores/lista.ejs`.

Essa separação (rota, validação, model e tela) se parece com o padrão **MVC**: cada arquivo tem uma responsabilidade só.

### Endereços (rotas)

Os três cadastros seguem o mesmo padrão. Exemplo com tutores:

| Método | Endereço | O que faz |
|---|---|---|
| GET | `/tutores` | lista (aceita `?busca=`) |
| GET | `/tutores/novo` | formulário vazio |
| POST | `/tutores` | salva um novo |
| GET | `/tutores/:id/editar` | formulário preenchido |
| POST | `/tutores/:id` | salva as mudanças |
| POST | `/tutores/:id/apagar` | apaga |

Troque `tutores` por `animais` ou `veterinarios` para os outros cadastros.

### Como o login funciona

- **Hash da senha:** quando o usuário é criado, a senha passa pelo `bcrypt.hash()`. No banco fica só um texto embaralhado que não dá para "desembaralhar". No login, `bcrypt.compare()` faz a conta de novo com a senha digitada e compara.
- **Sessão:** depois do login, o servidor guarda quem você é (`req.session.usuario`) e o navegador recebe só um cookie com um código.
- **Proteções do cookie** (em `src/app.js`): `httpOnly` (o JavaScript da página não lê o cookie) e `sameSite: 'lax'` (outros sites não conseguem enviar formulários no seu nome).
- **Mensagem genérica:** "E-mail ou senha incorretos" aparece nos dois casos, para ninguém descobrir quais e-mails existem.

### Decisões do banco de dados

- `animais.tutor_id` é uma **chave estrangeira** com `ON DELETE RESTRICT`: o MySQL não deixa apagar um tutor que ainda tem animais. A rota pega esse erro e mostra uma mensagem amigável.
- `veterinarios` tem `UNIQUE (crmv, uf_crmv)`: o mesmo CRMV não entra duas vezes no mesmo estado.
- A idade aproximada é guardada em **meses** (`idade_meses`). Isso vai facilitar a próxima etapa, quando os valores de referência dependem da faixa etária (filhote, adulto, idoso).
- As consultas usam `?` no lugar dos valores. Isso evita **SQL injection** (quando alguém digita um comando SQL num campo do formulário).
- As telas usam `<%= %>`, que transforma `<` e `>` em texto. Isso evita que alguém salve um script num campo e ele rode na tela de outra pessoa (XSS).

---

## Limitações conhecidas (para melhorar depois)

- As sessões ficam na memória do servidor: ao reiniciar, todo mundo precisa entrar de novo. Em produção, guarde as sessões no MySQL (ex.: `express-mysql-session`).
- Não há limite de tentativas de login. Um próximo passo é usar `express-rate-limit`.
- Não há token CSRF nos formulários; o `sameSite: 'lax'` já ajuda, mas um token deixaria mais seguro.
- Ainda não há perfis de acesso (administrador, técnico...).

## Ideias para estudar mexendo no código

1. Adicione o campo **peso** ao animal (coluna no `schema.sql`, campo no formulário, validação e model).
2. Crie uma tela de **trocar a senha** do usuário logado.
3. Mostre na lista de tutores só 20 por página (**paginação** com `LIMIT` e `OFFSET`).
4. Escreva um teste novo em `test/validacao.test.js` para o e-mail inválido do veterinário.
