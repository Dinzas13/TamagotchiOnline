// Só HTTP. O dono do pet vem de req.usuario (middleware exigirSessao).
export function criarBichinhosController(service) {
  return {
    async adotar(req, res) {
      const { name, species } = req.body ?? {};
      res.status(201).json({ pet: await service.adotar(req.usuario.id, { nome: name, especie: species }) });
    },
    async consultar(req, res) { res.json({ pet: await service.consultar(req.usuario.id) }); },
    async agir(req, res) { res.json({ pet: await service.agir(req.usuario.id, req.params.acao, req.body ?? {}) }); },
    async diario(req, res) { res.json({ events: await service.listarDiario(req.usuario.id, req.query.limit) }); },
    async apagar(req, res) {
      await service.apagar(req.usuario.id);
      res.json({ ok: true });
    },
  };
}
