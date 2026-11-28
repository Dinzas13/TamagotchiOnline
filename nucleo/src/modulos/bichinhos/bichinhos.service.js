// Regras de negócio do bichinho + transações. Não conhece HTTP nem SQL.
import { ErroDeValidacao, NaoEncontrado, Conflito } from '../../erros.js';
import { ESPECIES, COMIDAS, COMIDA_PADRAO, avancarTempo, humorDe, acoes, ACOES_DA_API } from './instintos.js';

const MINUTO = 60 * 1000;
const SEM_PET = 'Você ainda não tem um pet.';

export function criarBichinhosService({ repo, escalaTempo = 1 }) {
  /** Recalcula o bichinho com o tempo real que passou e grava (dentro da transação). */
  async function atualizarTempo(linha, agora, tx) {
    const prox = avancarTempo(linha, agora, escalaTempo);
    const atualizado = await repo.atualizar(
      linha.id,
      { saciedade: prox.saciedade, energia: prox.energia, felicidade: prox.felicidade, dormindo: prox.dormindo, atualizadoEm: agora },
      tx
    );
    if (prox.acordouSozinho) await repo.registrarEvento({ bichinhoId: linha.id, tipo: 'auto_wake', criadoEm: agora }, tx);
    return atualizado;
  }

  /** Formato enviado ao site (chaves em inglês = "contrato" site <-> servidor). */
  function serializar(linha, agora) {
    const arredondar = (n) => Math.round(n * 10) / 10;
    return {
      id: linha.id,
      name: linha.nome,
      species: linha.especie,
      stats: {
        hunger: arredondar(linha.saciedade),
        sleep: arredondar(linha.energia),
        happiness: arredondar(linha.felicidade),
      },
      isSleeping: Boolean(linha.dormindo),
      mood: humorDe(linha),
      lastFedAt: linha.ultimaRefeicaoEm,
      minutesSinceLastMeal: Math.floor((agora - linha.ultimaRefeicaoEm) / MINUTO),
      ageDays: Math.floor(((agora - linha.criadoEm) / MINUTO / 60 / 24) * escalaTempo),
      createdAt: linha.criadoEm,
      serverTime: agora,
      timeScale: escalaTempo,
      foods: Object.entries(COMIDAS).map(([id, c]) => ({ id, name: c.nome, emoji: c.emoji, hunger: c.saciedade, happiness: c.felicidade })),
    };
  }

  return {
    async adotar(usuarioId, { nome, especie } = {}, agora = Date.now()) {
      const nomeLimpo = typeof nome === 'string' ? nome.trim() : '';
      if (nomeLimpo.length < 1 || nomeLimpo.length > 20) throw new ErroDeValidacao('Dê um nome ao pet com 1 a 20 caracteres.');
      if (!ESPECIES.includes(especie)) throw new ErroDeValidacao(`Espécie inválida. Escolha: ${ESPECIES.join(', ')}.`);
      return repo.transacao(async (tx) => {
        const novo = await repo.inserir(
          { usuarioId, nome: nomeLimpo, especie, saciedade: 80, energia: 90, felicidade: 80, dormindo: false,
            ultimaRefeicaoEm: agora, atualizadoEm: agora, criadoEm: agora },
          tx
        );
        if (!novo) throw new Conflito('Você já tem um pet. Apague o atual para adotar outro.');
        await repo.registrarEvento({ bichinhoId: novo.id, tipo: 'created', criadoEm: agora }, tx);
        return serializar(novo, agora);
      });
    },

    async consultar(usuarioId, agora = Date.now()) {
      return repo.transacao(async (tx) => {
        const linha = await repo.buscarPorUsuarioTravando(usuarioId, tx);
        if (!linha) throw new NaoEncontrado(SEM_PET);
        return serializar(await atualizarTempo(linha, agora, tx), agora);
      });
    },

    /** @param {'feed'|'play'|'sleep'|'wake'} acaoDaApi  @param {{food?: string}} opcoes */
    async agir(usuarioId, acaoDaApi, opcoes = {}, agora = Date.now()) {
      const definicao = ACOES_DA_API[acaoDaApi];
      if (!definicao) throw new NaoEncontrado('Ação desconhecida.');
      let comida;
      if (acaoDaApi === 'feed') {
        comida = opcoes?.food ?? COMIDA_PADRAO;
        if (!Object.hasOwn(COMIDAS, comida)) throw new ErroDeValidacao('Escolha uma comida válida.');
      }
      return repo.transacao(async (tx) => {
        const linha = await repo.buscarPorUsuarioTravando(usuarioId, tx);
        if (!linha) throw new NaoEncontrado(SEM_PET);
        const fresco = await atualizarTempo(linha, agora, tx);
        const mudancas = acoes[definicao.acao](fresco, agora, { comida }); // pode lançar AcaoRecusada (409)
        const salvo = await repo.atualizar(fresco.id, mudancas, tx);
        await repo.registrarEvento({ bichinhoId: fresco.id, tipo: definicao.evento, criadoEm: agora, detalhe: comida ?? null }, tx);
        return serializar(salvo, agora);
      });
    },

    async listarDiario(usuarioId, limite = 8) {
      const linha = await repo.buscarPorUsuario(usuarioId);
      if (!linha) throw new NaoEncontrado(SEM_PET);
      return repo.listarEventos(linha.id, Math.min(Math.max(Number(limite) || 8, 1), 30));
    },

    async apagar(usuarioId) {
      const linha = await repo.buscarPorUsuario(usuarioId);
      if (!linha) throw new NaoEncontrado(SEM_PET);
      await repo.apagar(linha.id);
    },
  };
}
