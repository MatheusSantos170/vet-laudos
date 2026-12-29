// Avisos que aparecem uma vez no topo da página
// (ex.: "Tutor salvo com sucesso").
//
// A rota guarda o aviso na sessão antes de redirecionar.
// Este middleware tira o aviso da sessão e entrega para a tela (res.locals),
// então ele aparece só uma vez.
function avisos(req, res, next) {
  res.locals.aviso = req.session.aviso || null;
  delete req.session.aviso;
  res.locals.usuario = req.session.usuario || null;
  next();
}

module.exports = { avisos };
