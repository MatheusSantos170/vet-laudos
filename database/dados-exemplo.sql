-- =============================================================
-- Dados de exemplo (todos inventados) para ver o sistema funcionando.
-- Rode depois do schema.sql:
--   mysql -u root -p vet_laudos < database/dados-exemplo.sql
-- Nenhum nome, CPF, telefone ou e-mail aqui é de uma pessoa real.
-- =============================================================

USE vet_laudos;
SET NAMES utf8mb4;

INSERT INTO tutores (nome, cpf, telefone, email, endereco) VALUES
  ('Ana Ribeiro',     NULL, '(11) 90000-0001', 'ana@exemplo.com',     'Rua das Flores, 100'),
  ('Bruno Carvalho',  NULL, '(11) 90000-0002', 'bruno@exemplo.com',   'Av. Central, 250'),
  ('Carla Mendes',    NULL, '(11) 90000-0003', NULL,                  'Rua do Parque, 12'),
  ('Diego Fernandes', NULL, NULL,              'diego@exemplo.com',   NULL);

INSERT INTO animais (tutor_id, nome, especie, raca, sexo, data_nascimento, idade_meses) VALUES
  (1, 'Thor',  'Cão',  'Labrador',          'M', '2021-03-15', NULL),
  (1, 'Mel',   'Gato', 'Sem raça definida', 'F', NULL,         18),
  (2, 'Pipoca','Cão',  'Shih-tzu',          'F', '2015-07-02', NULL),
  (3, 'Fred',  'Gato', 'Siamês',            'M', NULL,         4),
  (4, 'Luna',  'Cão',  'Border collie',     'F', '2023-11-20', NULL);

INSERT INTO veterinarios (nome, crmv, uf_crmv, clinica, telefone, email) VALUES
  ('Dra. Helena Souza', '00001', 'SP', 'Clínica Patas Felizes', '(11) 3000-0001', 'helena@exemplo.com'),
  ('Dr. Marcos Lima',   '00002', 'SP', 'Hospital Vet Centro',   '(11) 3000-0002', NULL),
  ('Dra. Paula Rocha',  '00003', 'RJ', NULL,                    NULL,             'paula@exemplo.com');
