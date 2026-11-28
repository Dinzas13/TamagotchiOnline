// Repositories FALSOS (em memória) com a mesma interface dos reais: testam os services sem banco.
export function criarRepoAutenticacaoFalso() {
  const usuarios = [];
  const sessoes = [];
  let proximoId = 1;
  return {
    usuarios, sessoes,
    async buscarUsuarioPorEmail(email) { return usuarios.find((u) => u.email === email) ?? null; },
    async criarUsuario(dados) {
      if (usuarios.some((u) => u.email === dados.email)) return null;
      const novo = { id: proximoId++, ...dados };
      usuarios.push(novo);
      return novo;
    },
    async criarSessao(dados) { sessoes.push({ ...dados }); },
    async buscarSessao(tokenHash) {
      const s = sessoes.find((x) => x.tokenHash === tokenHash);
      if (!s) return null;
      const u = usuarios.find((x) => x.id === s.usuarioId);
      return { usuarioId: u.id, email: u.email, expiraEm: s.expiraEm };
    },
    async apagarSessao(tokenHash) {
      const i = sessoes.findIndex((s) => s.tokenHash === tokenHash);
      if (i >= 0) sessoes.splice(i, 1);
    },
    async apagarSessoesExpiradas(agora) {
      for (let i = sessoes.length - 1; i >= 0; i--) if (sessoes[i].expiraEm < agora) sessoes.splice(i, 1);
    },
  };
}

export function criarRepoBichinhosFalso() {
  const bichinhos = [];
  const eventos = [];
  let proximoId = 1;
  let proximoEvento = 1;
  const copia = (x) => (x ? { ...x } : null);
  return {
    bichinhos, eventos,
    transacao: (funcao) => funcao(null),
    async buscarPorUsuario(usuarioId) { return copia(bichinhos.find((b) => b.usuarioId === usuarioId)); },
    async buscarPorUsuarioTravando(usuarioId) { return copia(bichinhos.find((b) => b.usuarioId === usuarioId)); },
    async inserir(dados) {
      if (bichinhos.some((b) => b.usuarioId === dados.usuarioId)) return null;
      const novo = { id: proximoId++, ultimaBrincadeiraEm: null, ultimoSonoEm: null, ...dados };
      bichinhos.push(novo);
      return copia(novo);
    },
    async atualizar(id, dados) {
      const b = bichinhos.find((x) => x.id === id);
      Object.assign(b, dados);
      return copia(b);
    },
    async registrarEvento({ bichinhoId, tipo, criadoEm, detalhe = null }) {
      eventos.push({ id: proximoEvento++, bichinhoId, tipo, criadoEm, detalhe });
    },
    async listarEventos(bichinhoId, limite) {
      return eventos.filter((e) => e.bichinhoId === bichinhoId)
        .sort((a, b) => b.criadoEm - a.criadoEm || b.id - a.id).slice(0, limite)
        .map((e) => ({ type: e.tipo, at: e.criadoEm, detail: e.detalhe }));
    },
    async apagar(id) {
      const i = bichinhos.findIndex((b) => b.id === id);
      if (i >= 0) bichinhos.splice(i, 1);
      for (let k = eventos.length - 1; k >= 0; k--) if (eventos[k].bichinhoId === id) eventos.splice(k, 1);
    },
  };
}
