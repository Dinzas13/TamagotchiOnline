import test from 'node:test';
import assert from 'node:assert/strict';
import { criarBichinhosService } from '../src/modulos/bichinhos/bichinhos.service.js';
import { criarRepoBichinhosFalso } from './falsos.js';

const HORA = 60 * 60 * 1000;
function novo() {
  const repo = criarRepoBichinhosFalso();
  return { repo, service: criarBichinhosService({ repo, escalaTempo: 1 }) };
}

test('adotar: barras iniciais e as 3 comidas', async () => {
  const { service } = novo();
  const pet = await service.adotar(1, { nome: '  Mochi ', especie: 'gatinho' }, 1000);
  assert.equal(pet.name, 'Mochi');
  assert.deepEqual(pet.stats, { hunger: 80, sleep: 90, happiness: 80 });
  assert.deepEqual(pet.foods.map((f) => f.id).sort(), ['bolo', 'maca', 'refeicao']);
});
test('adotar: valida nome/espécie; um pet por usuário', async () => {
  const { service } = novo();
  await assert.rejects(() => service.adotar(1, { nome: '', especie: 'dino' }), { status: 400 });
  await assert.rejects(() => service.adotar(1, { nome: 'x'.repeat(21), especie: 'dino' }), { status: 400 });
  await assert.rejects(() => service.adotar(1, { nome: 'Rex', especie: 'dragao' }), { status: 400 });
  await service.adotar(1, { nome: 'Rex', especie: 'dino' });
  await assert.rejects(() => service.adotar(1, { nome: 'Outro', especie: 'dino' }), { status: 409 });
  await service.adotar(2, { nome: 'Do outro', especie: 'dino' });
});
test('cada usuário só vê o próprio pet', async () => {
  const { service } = novo();
  await service.adotar(1, { nome: 'Do Um', especie: 'dino' });
  await assert.rejects(() => service.consultar(2), { status: 404 });
  assert.equal((await service.consultar(1)).name, 'Do Um');
});
test('tempo REAL: 4 h depois a fome caiu e foi GRAVADA', async () => {
  const { service, repo } = novo();
  const t0 = 5_000_000;
  await service.adotar(1, { nome: 'Tempo', especie: 'dino' }, t0);
  const a = await service.consultar(1, t0 + 4 * HORA);
  assert.ok(a.stats.hunger > 47 && a.stats.hunger < 49);
  assert.equal(a.minutesSinceLastMeal, 240);
  assert.equal(repo.bichinhos[0].atualizadoEm, t0 + 4 * HORA);
  const b = await service.consultar(1, t0 + 4 * HORA + 1000);
  assert.ok(Math.abs(b.stats.hunger - a.stats.hunger) < 0.5);
});
test('alimentar com cada comida e registrar qual foi no diário', async () => {
  const { service } = novo();
  await service.adotar(1, { nome: 'Mochi', especie: 'gatinho' }, 1000);
  await service.consultar(1, 1000 + 4 * HORA);
  const pet = await service.agir(1, 'feed', { food: 'bolo' }, 1000 + 4 * HORA);
  assert.ok(pet.stats.hunger > 67 && pet.stats.hunger < 69);
  assert.equal(pet.minutesSinceLastMeal, 0);
  const diario = await service.listarDiario(1);
  assert.equal(diario[0].type, 'feed'); assert.equal(diario[0].detail, 'bolo');
});
test('alimentar: comida inválida (400) e pet cheio (409)', async () => {
  const { service } = novo();
  await service.adotar(1, { nome: 'Mochi', especie: 'gatinho' }, 0);
  await assert.rejects(() => service.agir(1, 'feed', { food: 'pedra' }, 0), { status: 400 });
  await service.agir(1, 'feed', { food: 'refeicao' }, 0);
  await assert.rejects(() => service.agir(1, 'feed', { food: 'maca' }, 0), { status: 409 });
});
test('fluxo: brincar, dormir, bloquear ações dormindo, acordar', async () => {
  const { service } = novo();
  await service.adotar(1, { nome: 'Mochi', especie: 'gatinho' }, 0);
  const brincou = await service.agir(1, 'play', {}, 0);
  assert.equal(brincou.stats.happiness, 100); assert.equal(brincou.stats.sleep, 80);
  const dormindo = await service.agir(1, 'sleep', {}, 0);
  assert.equal(dormindo.isSleeping, true); assert.equal(dormindo.mood, 'sleeping');
  await assert.rejects(() => service.agir(1, 'play', {}, 0), { status: 409 });
  await assert.rejects(() => service.agir(1, 'feed', {}, 0), { status: 409 });
  await assert.rejects(() => service.agir(1, 'sleep', {}, 0), { status: 409 });
  assert.equal((await service.agir(1, 'wake', {}, 0)).isSleeping, false);
  await assert.rejects(() => service.agir(1, 'wake', {}, 0), { status: 409 });
});
test('dormindo por tempo suficiente, acorda sozinho e registra no diário', async () => {
  const { service } = novo();
  await service.adotar(1, { nome: 'Mochi', especie: 'gatinho' }, 0);
  await service.agir(1, 'play', {}, 0);
  await service.agir(1, 'sleep', {}, 0);
  assert.equal((await service.consultar(1, 3 * HORA)).isSleeping, false);
  assert.ok((await service.listarDiario(1)).map((e) => e.type).includes('auto_wake'));
});
test('ação desconhecida (404) e sem pet (404)', async () => {
  const { service } = novo();
  await assert.rejects(() => service.agir(1, 'voar', {}, 0), { status: 404 });
  await assert.rejects(() => service.agir(1, 'feed', {}, 0), { status: 404 });
});
test('apagar remove o pet e o diário; dá para adotar outro', async () => {
  const { service, repo } = novo();
  await service.adotar(1, { nome: 'Mochi', especie: 'gatinho' }, 0);
  await service.apagar(1);
  await assert.rejects(() => service.consultar(1), { status: 404 });
  assert.equal(repo.eventos.length, 0);
  await service.adotar(1, { nome: 'Novo', especie: 'dino' }, 0);
});
