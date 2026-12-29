-- =============================================================
-- Banco de dados do vet-laudos (etapa 1: login e cadastros)
-- Rode este arquivo uma vez para criar o banco e as tabelas:
--   mysql -u root -p < database/schema.sql
-- =============================================================

CREATE DATABASE IF NOT EXISTS vet_laudos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vet_laudos;

-- Pessoas que podem entrar no sistema (funcionários do laboratório).
-- A senha NUNCA é guardada como texto: guardamos só o "hash" dela.
CREATE TABLE IF NOT EXISTS usuarios (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(120) NOT NULL,
  email       VARCHAR(160) NOT NULL UNIQUE,
  senha_hash  VARCHAR(100) NOT NULL,
  criado_em   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Donos dos animais.
CREATE TABLE IF NOT EXISTS tutores (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(120) NOT NULL,
  cpf         VARCHAR(14)  NULL,
  telefone    VARCHAR(20)  NULL,
  email       VARCHAR(160) NULL,
  endereco    VARCHAR(255) NULL,
  criado_em   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Animais. Cada animal pertence a um tutor (chave estrangeira tutor_id).
-- A idade pode vir de duas formas:
--   - data_nascimento, quando o tutor sabe a data;
--   - idade_meses, uma idade aproximada, quando não sabe.
-- Guardar a idade em meses facilita, mais tarde, achar a faixa etária
-- certa nos valores de referência (filhote, adulto, idoso).
CREATE TABLE IF NOT EXISTS animais (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tutor_id        INT UNSIGNED NOT NULL,
  nome            VARCHAR(80)  NOT NULL,
  especie         VARCHAR(40)  NOT NULL,
  raca            VARCHAR(80)  NULL,
  sexo            ENUM('M', 'F') NOT NULL,
  data_nascimento DATE NULL,
  idade_meses     SMALLINT UNSIGNED NULL,
  criado_em       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_animais_tutor
    FOREIGN KEY (tutor_id) REFERENCES tutores(id)
    ON DELETE RESTRICT   -- não deixa apagar um tutor que ainda tem animais
) ENGINE=InnoDB;

-- Veterinários que pedem os exames (solicitantes).
CREATE TABLE IF NOT EXISTS veterinarios (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(120) NOT NULL,
  crmv        VARCHAR(20)  NOT NULL,
  uf_crmv     CHAR(2)      NOT NULL,
  clinica     VARCHAR(120) NULL,
  telefone    VARCHAR(20)  NULL,
  email       VARCHAR(160) NULL,
  criado_em   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  -- O mesmo CRMV não pode aparecer duas vezes no mesmo estado.
  UNIQUE KEY uk_crmv (crmv, uf_crmv)
) ENGINE=InnoDB;
