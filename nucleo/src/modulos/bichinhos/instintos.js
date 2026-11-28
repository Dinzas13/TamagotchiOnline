// Regras do bichinho. Funções PURAS (sem banco e sem HTTP), fáceis de testar.
// Barras de 0 a 100 (100 = ótimo): saciedade (Fome) | energia (Sono) | felicidade (Humor)
import { Conflito } from '../../erros.js';

export const ESPECIES = ['gotinha', 'gatinho', 'dino'];

// As 3 comidas da cozinha. O site recebe esta lista junto com o pet (uma só "fonte da verdade").
export const COMIDAS = {
  maca:     { nome: 'Maçã',     emoji: '🍎', saciedade: 15, felicidade: 2 },
  refeicao: { nome: 'Refeição', emoji: '🍲', saciedade: 35, felicidade: 3 },
  bolo:     { nome: 'Bolo',     emoji: '🍰', saciedade: 20, felicidade: 12 },
};
export const COMIDA_PADRAO = 'refeicao';

// Taxas por HORA de jogo.
export const TAXAS = {
  acordado: { saciedade: -8, energia: -5, felicidade: -3, penalidadeFome: -5, penalidadeCansaco: -3 },
  dormindo: { saciedade: -3, energia: +18, felicidade: -1, penalidadeFome: -4 },
};
export const LIMITES = { fome: 25, cansado: 20, sonolento: 25, triste: 30 };

// Se o jogador sumir por muito tempo, simulamos no máximo 3 dias.
const MAXIMO_MINUTOS_DE_JOGO = 3 * 24 * 60;
export const limitar = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n));

/** Estado atual com base no TEMPO REAL desde `atualizadoEm`. escala: 1 = real; 60 = 1 min vale 1 h. */
export function avancarTempo(bicho, agoraMs, escala = 1) {
  const msReais = Math.max(0, agoraMs - bicho.atualizadoEm);
  let restante = Math.min((msReais / 60000) * escala, MAXIMO_MINUTOS_DE_JOGO);
  let { saciedade, energia, felicidade } = bicho;
  let dormindo = Boolean(bicho.dormindo);
  let acordouSozinho = false;

  while (restante > 0) {
    const passo = Math.min(1, restante);
    restante -= passo;
    const horas = passo / 60;
    const t = dormindo ? TAXAS.dormindo : TAXAS.acordado;
    saciedade += t.saciedade * horas;
    energia += t.energia * horas;
    felicidade += t.felicidade * horas;
    if (saciedade < LIMITES.fome) felicidade += t.penalidadeFome * horas;
    if (dormindo) {
      if (energia >= 100) { energia = 100; dormindo = false; acordouSozinho = true; }
    } else if (energia < LIMITES.cansado) {
      felicidade += t.penalidadeCansaco * horas;
    }
    saciedade = limitar(saciedade);
    energia = limitar(energia);
    felicidade = limitar(felicidade);
  }
  return { saciedade, energia, felicidade, dormindo, acordouSozinho };
}

/** Humor atual (nomes em inglês: viram classes CSS no site). */
export function humorDe(bicho) {
  if (bicho.dormindo) return 'sleeping';
  if (bicho.saciedade < LIMITES.fome) return 'hungry';
  if (bicho.energia < LIMITES.sonolento) return 'sleepy';
  if (bicho.felicidade < LIMITES.triste) return 'sad';
  if (bicho.felicidade >= 70 && bicho.saciedade >= 50 && bicho.energia >= 50) return 'happy';
  return 'neutral';
}

/** Ação impossível no momento (ex.: alimentar quem dorme). Vira HTTP 409. */
export class AcaoRecusada extends Conflito {}

export const acoes = {
  alimentar(bicho, agora, { comida = COMIDA_PADRAO } = {}) {
    const alimento = COMIDAS[comida];
    if (!alimento) throw new AcaoRecusada('Essa comida não existe.');
    if (bicho.dormindo) throw new AcaoRecusada('Shhh... seu pet está dormindo.');
    if (bicho.saciedade >= 95) throw new AcaoRecusada('Seu pet não está com fome agora.');
    return {
      saciedade: limitar(bicho.saciedade + alimento.saciedade),
      felicidade: limitar(bicho.felicidade + alimento.felicidade),
      ultimaRefeicaoEm: agora,
    };
  },
  brincar(bicho, agora) {
    if (bicho.dormindo) throw new AcaoRecusada('Shhh... seu pet está dormindo.');
    if (bicho.energia < 15) throw new AcaoRecusada('Seu pet está cansado demais para brincar.');
    if (bicho.saciedade < 10) throw new AcaoRecusada('Seu pet está com muita fome para brincar.');
    return {
      felicidade: limitar(bicho.felicidade + 20),
      energia: limitar(bicho.energia - 10),
      saciedade: limitar(bicho.saciedade - 5),
      ultimaBrincadeiraEm: agora,
    };
  },
  dormir(bicho, agora) {
    if (bicho.dormindo) throw new AcaoRecusada('Seu pet já está dormindo.');
    if (bicho.energia > 90) throw new AcaoRecusada('Seu pet ainda não está com sono.');
    return { dormindo: true, ultimoSonoEm: agora };
  },
  acordar(bicho) {
    if (!bicho.dormindo) throw new AcaoRecusada('Seu pet já está acordado.');
    return { dormindo: false };
  },
};

// Nome da ação na URL da API -> função em `acoes` / tipo gravado no diário
export const ACOES_DA_API = {
  feed: { acao: 'alimentar', evento: 'feed' },
  play: { acao: 'brincar', evento: 'play' },
  sleep: { acao: 'dormir', evento: 'sleep' },
  wake: { acao: 'acordar', evento: 'wake' },
};
