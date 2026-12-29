// "Middleware" é uma função que roda ANTES da rota.
// Esta aqui confere se a pessoa fez login. Se não fez, manda para /login.
function exigirLogin(req, res, next) {
  if (req.session.usuario) {
    return next(); // está logado: segue para a página pedida
  }
  req.session.aviso = { tipo: 'erro', texto: 'Faça login para continuar.' };
  return res.redirect('/login');
}

module.exports = { exigirLogin };
