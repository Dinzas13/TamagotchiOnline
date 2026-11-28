// Último middleware: transforma qualquer erro em JSON. Precisa dos 4 parâmetros.
export function tratarErros(erro, req, res, next) {
  if (res.headersSent) return next(erro);
  if (erro.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON inválido.' });
  if (erro.status && erro.status < 500) return res.status(erro.status).json({ error: erro.message });
  console.error(erro);
  res.status(500).json({ error: 'Erro interno do servidor.' });
}
