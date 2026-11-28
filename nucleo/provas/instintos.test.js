import test from 'node:test';
import assert from 'node:assert/strict';
import { avancarTempo, humorDe, acoes, AcaoRecusada, COMIDAS } from '../src/modulos/bichinhos/instintos.js';

const HORA = 60 * 60 * 1000;
const bicho = (extra = {}) => ({ saciedade: 100, energia: 100, felicidade: 100, dormindo: false, atualizadoEm: 0, ...extra });

test('sem tempo passado, nada muda', () => {
  const r = avancarTempo(bicho(), 0);
  assert.equal(r.saciedade, 100);
  assert.equal(r.energia, 100);
});
test('fome aumenta ~8 pontos por hora acordado', () => {
  const r = avancarTempo(bicho(), 2 * HORA);
  assert.ok(Math.abs(r.saciedade - 84) < 0.5);
  assert.ok(Math.abs(r.energia - 90) < 0.5);
});
test('barras nunca passam de 0 nem de 100', () => {
  const r = avancarTempo(bicho(), 100 * HORA);
  assert.equal(r.saciedade, 0); assert.equal(r.energia, 0); assert.equal(r.felicidade, 0);
});
test('dormindo, a energia sobe e o pet acorda sozinho ao chegar em 100', () => {
  const r = avancarTempo(bicho({ energia: 20, dormindo: true }), 4.5 * HORA);
  assert.equal(r.dormindo, false);
  assert.equal(r.acordouSozinho, true);
  assert.ok(r.energia > 95 && r.energia <= 100);
  const ainda = avancarTempo(bicho({ energia: 20, dormindo: true }), 2 * HORA);
  assert.equal(ainda.dormindo, true);
  assert.ok(Math.abs(ainda.energia - 56) < 0.5);
});
test('escala de tempo acelera o jogo (60x)', () => {
  const r = avancarTempo(bicho(), 2 * 60 * 1000, 60);
  assert.ok(Math.abs(r.saciedade - 84) < 0.5);
});
test('muita fome derruba a felicidade mais rápido', () => {
  const a = avancarTempo(bicho({ saciedade: 100 }), 2 * HORA);
  const b = avancarTempo(bicho({ saciedade: 10 }), 2 * HORA);
  assert.ok(b.felicidade < a.felicidade);
});
test('humores', () => {
  assert.equal(humorDe({ dormindo: true, saciedade: 0, energia: 0, felicidade: 0 }), 'sleeping');
  assert.equal(humorDe({ dormindo: false, saciedade: 10, energia: 80, felicidade: 80 }), 'hungry');
  assert.equal(humorDe({ dormindo: false, saciedade: 80, energia: 10, felicidade: 80 }), 'sleepy');
  assert.equal(humorDe({ dormindo: false, saciedade: 80, energia: 80, felicidade: 10 }), 'sad');
  assert.equal(humorDe({ dormindo: false, saciedade: 80, energia: 80, felicidade: 90 }), 'happy');
  assert.equal(humorDe({ dormindo: false, saciedade: 60, energia: 60, felicidade: 50 }), 'neutral');
});
test('alimentar: cada comida tem seu efeito e registra o horário', () => {
  const base = { dormindo: false, saciedade: 40, felicidade: 50 };
  const refeicao = acoes.alimentar(base, 123, { comida: 'refeicao' });
  assert.equal(refeicao.saciedade, 40 + COMIDAS.refeicao.saciedade);
  assert.equal(refeicao.ultimaRefeicaoEm, 123);
  const bolo = acoes.alimentar(base, 1, { comida: 'bolo' });
  assert.equal(bolo.saciedade, 60); assert.equal(bolo.felicidade, 62);
  assert.equal(acoes.alimentar(base, 1, { comida: 'maca' }).saciedade, 55);
});
test('alimentar: recusa se cheio, dormindo ou comida inexistente', () => {
  assert.throws(() => acoes.alimentar({ dormindo: false, saciedade: 99, felicidade: 50 }, 1), AcaoRecusada);
  assert.throws(() => acoes.alimentar({ dormindo: true, saciedade: 10, felicidade: 50 }, 1), AcaoRecusada);
  assert.throws(() => acoes.alimentar({ dormindo: false, saciedade: 10, felicidade: 50 }, 1, { comida: 'pedra' }), AcaoRecusada);
});
test('brincar: cansa e dá felicidade; recusa se exausto', () => {
  const ok = acoes.brincar({ dormindo: false, saciedade: 50, energia: 50, felicidade: 50 }, 1);
  assert.equal(ok.felicidade, 70); assert.equal(ok.energia, 40);
  assert.throws(() => acoes.brincar({ dormindo: false, saciedade: 50, energia: 5, felicidade: 50 }, 1), AcaoRecusada);
});
test('dormir e acordar', () => {
  assert.equal(acoes.dormir({ dormindo: false, energia: 50 }, 1).dormindo, true);
  assert.throws(() => acoes.dormir({ dormindo: false, energia: 95 }, 1), AcaoRecusada);
  assert.equal(acoes.acordar({ dormindo: true }).dormindo, false);
  assert.throws(() => acoes.acordar({ dormindo: false }), AcaoRecusada);
});
