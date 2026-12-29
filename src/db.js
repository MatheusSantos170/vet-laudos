// Conexão com o MySQL.
//
// Usamos um "pool": um grupo de conexões abertas que o sistema reaproveita.
// Assim não precisamos abrir e fechar uma conexão nova a cada página.
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORTA) || 3306,
  user: process.env.DB_USUARIO || 'root',
  password: process.env.DB_SENHA || '',
  database: process.env.DB_NOME || 'vet_laudos',
  connectionLimit: 10,
  // Devolve as datas como texto 'AAAA-MM-DD' em vez de objetos Date,
  // o que evita problemas de fuso horário nos formulários.
  dateStrings: true,
});

module.exports = pool;
