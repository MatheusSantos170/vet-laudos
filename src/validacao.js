// Funções que conferem e limpam o que vem dos formulários.
//
// Cada função recebe o "body" do formulário e devolve:
//   { dados, erros }
// - dados: os valores já limpos, prontos para salvar no banco;
// - erros: uma lista de mensagens. Se estiver vazia, está tudo certo.
//
// Estas funções não usam o banco, então dá para testar sem MySQL
// (veja a pasta test/).

const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

// Tira espaços das pontas. Campo vazio vira null (vazio no banco).
function texto(valor) {
  if (valor === undefined || valor === null) return null;
  const limpo = String(valor).trim();
  return limpo === '' ? null : limpo;
}

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Confere os dígitos do CPF (a conta oficial dos dois últimos números).
function cpfValido(cpf) {
  const numeros = cpf.replace(/\D/g, '');
  if (numeros.length !== 11 || /^(\d)\1{10}$/.test(numeros)) return false;
  for (const tamanho of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < tamanho; i++) {
      soma += Number(numeros[i]) * (tamanho + 1 - i);
    }
    const digito = ((soma * 10) % 11) % 10;
    if (digito !== Number(numeros[tamanho])) return false;
  }
  return true;
}

function validarTutor(body) {
  const dados = {
    nome: texto(body.nome),
    cpf: texto(body.cpf),
    telefone: texto(body.telefone),
    email: texto(body.email),
    endereco: texto(body.endereco),
  };
  const erros = [];
  if (!dados.nome) erros.push('Informe o nome do tutor.');
  if (dados.cpf && !cpfValido(dados.cpf)) erros.push('O CPF não é válido.');
  if (dados.email && !emailValido(dados.email)) erros.push('O e-mail não é válido.');
  return { dados, erros };
}

function validarVeterinario(body) {
  const dados = {
    nome: texto(body.nome),
    crmv: texto(body.crmv),
    uf_crmv: texto(body.uf_crmv) && texto(body.uf_crmv).toUpperCase(),
    clinica: texto(body.clinica),
    telefone: texto(body.telefone),
    email: texto(body.email),
  };
  const erros = [];
  if (!dados.nome) erros.push('Informe o nome do veterinário.');
  if (!dados.crmv) erros.push('Informe o número do CRMV.');
  if (!UFS.includes(dados.uf_crmv)) erros.push('Escolha o estado (UF) do CRMV.');
  if (dados.email && !emailValido(dados.email)) erros.push('O e-mail não é válido.');
  return { dados, erros };
}

// Para o animal, a idade pode vir como data de nascimento
// OU como idade aproximada (campos idade_anos + idade_meses_resto).
// Guardamos tudo em meses, na coluna idade_meses.
function validarAnimal(body, hoje = new Date()) {
  const dados = {
    tutor_id: Number(body.tutor_id) || null,
    nome: texto(body.nome),
    especie: texto(body.especie),
    raca: texto(body.raca),
    sexo: texto(body.sexo),
    data_nascimento: texto(body.data_nascimento),
    idade_meses: null,
  };
  const erros = [];
  if (!dados.tutor_id) erros.push('Escolha o tutor do animal.');
  if (!dados.nome) erros.push('Informe o nome do animal.');
  if (!dados.especie) erros.push('Informe a espécie.');
  if (!['M', 'F'].includes(dados.sexo)) erros.push('Escolha o sexo do animal.');

  const anos = texto(body.idade_anos);
  const meses = texto(body.idade_meses_resto);

  if (dados.data_nascimento) {
    const data = new Date(`${dados.data_nascimento}T00:00:00`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dados.data_nascimento) || Number.isNaN(data.getTime())) {
      erros.push('A data de nascimento não é válida.');
    } else if (data > hoje) {
      erros.push('A data de nascimento não pode ser no futuro.');
    }
  } else if (anos || meses) {
    const a = Number(anos || 0);
    const m = Number(meses || 0);
    if (!Number.isInteger(a) || !Number.isInteger(m) || a < 0 || m < 0 || m > 11 || a > 60) {
      erros.push('A idade aproximada não é válida (anos de 0 a 60, meses de 0 a 11).');
    } else {
      dados.idade_meses = a * 12 + m;
    }
  } else {
    erros.push('Informe a data de nascimento ou a idade aproximada.');
  }
  return { dados, erros };
}

// Monta um texto como "2 anos e 3 meses" para mostrar na tela.
function descreverIdade(animal, hoje = new Date()) {
  let totalMeses = animal.idade_meses;
  let aproximada = true;
  if (animal.data_nascimento) {
    const nasc = new Date(`${animal.data_nascimento}T00:00:00`);
    totalMeses = (hoje.getFullYear() - nasc.getFullYear()) * 12
      + (hoje.getMonth() - nasc.getMonth())
      - (hoje.getDate() < nasc.getDate() ? 1 : 0);
    aproximada = false;
  }
  if (totalMeses === null || totalMeses === undefined) return '-';
  const anos = Math.floor(totalMeses / 12);
  const meses = totalMeses % 12;
  const partes = [];
  if (anos) partes.push(`${anos} ${anos === 1 ? 'ano' : 'anos'}`);
  if (meses || !anos) partes.push(`${meses} ${meses === 1 ? 'mês' : 'meses'}`);
  return (aproximada ? 'cerca de ' : '') + partes.join(' e ');
}

module.exports = {
  UFS,
  texto,
  emailValido,
  cpfValido,
  validarTutor,
  validarVeterinario,
  validarAnimal,
  descreverIdade,
};
