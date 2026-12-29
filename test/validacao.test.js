// Testes das validações. Rode com: npm test
// Usa o executor de testes que já vem no Node (node:test), sem instalar nada.
const test = require('node:test');
const assert = require('node:assert');
const {
  cpfValido, validarTutor, validarVeterinario, validarAnimal, descreverIdade,
} = require('../src/validacao');

test('CPF: aceita um CPF válido, com ou sem pontuação', () => {
  assert.equal(cpfValido('529.982.247-25'), true);
  assert.equal(cpfValido('52998224725'), true);
});

test('CPF: recusa dígitos errados e números repetidos', () => {
  assert.equal(cpfValido('529.982.247-26'), false);
  assert.equal(cpfValido('111.111.111-11'), false);
  assert.equal(cpfValido('123'), false);
});

test('Tutor: nome é obrigatório e campos vazios viram null', () => {
  const { dados, erros } = validarTutor({ nome: '  ', telefone: '' });
  assert.deepEqual(erros, ['Informe o nome do tutor.']);
  assert.equal(dados.telefone, null);
});

test('Tutor: aceita dados corretos', () => {
  const { erros } = validarTutor({ nome: 'Ana', cpf: '529.982.247-25', email: 'ana@exemplo.com' });
  assert.deepEqual(erros, []);
});

test('Veterinário: exige CRMV e UF válida, e deixa a UF em maiúscula', () => {
  assert.equal(validarVeterinario({ nome: 'Dra. Bia' }).erros.length, 2);
  const { dados, erros } = validarVeterinario({ nome: 'Dra. Bia', crmv: '12345', uf_crmv: 'sp' });
  assert.deepEqual(erros, []);
  assert.equal(dados.uf_crmv, 'SP');
});

test('Animal: idade aproximada é guardada em meses', () => {
  const { dados, erros } = validarAnimal({
    tutor_id: '1', nome: 'Rex', especie: 'Canina', sexo: 'M', idade_anos: '2', idade_meses_resto: '3',
  });
  assert.deepEqual(erros, []);
  assert.equal(dados.idade_meses, 27);
  assert.equal(dados.data_nascimento, null);
});

test('Animal: exige data de nascimento ou idade', () => {
  const { erros } = validarAnimal({ tutor_id: '1', nome: 'Mia', especie: 'Felina', sexo: 'F' });
  assert.ok(erros.includes('Informe a data de nascimento ou a idade aproximada.'));
});

test('Animal: recusa data de nascimento no futuro', () => {
  const hoje = new Date('2026-12-29T12:00:00');
  const { erros } = validarAnimal({
    tutor_id: '1', nome: 'Mia', especie: 'Felina', sexo: 'F', data_nascimento: '2027-01-10',
  }, hoje);
  assert.ok(erros.includes('A data de nascimento não pode ser no futuro.'));
});

test('Idade: descreve a partir da data ou da idade aproximada', () => {
  const hoje = new Date('2026-12-29T12:00:00');
  assert.equal(descreverIdade({ data_nascimento: '2024-09-15' }, hoje), '2 anos e 3 meses');
  assert.equal(descreverIdade({ idade_meses: 5 }, hoje), 'cerca de 5 meses');
  assert.equal(descreverIdade({ idade_meses: 12 }, hoje), 'cerca de 1 ano');
});
