// Só HTTP: lê o pedido, chama o service e responde.
export function criarAutenticacaoController(service) {
  return {
    async cadastrar(req, res) {
      const { email, password } = req.body ?? {}; // Express 5: req.body pode ser undefined
      res.status(201).json(await service.cadastrar({ email, senha: password }));
    },
    async entrar(req, res) {
      const { email, password } = req.body ?? {};
      res.json(await service.entrar({ email, senha: password }));
    },
    async eu(req, res) { res.json({ user: req.usuario }); },
    async sair(req, res) {
      await service.sair(req.sessaoToken);
      res.json({ ok: true });
    },
  };
}
