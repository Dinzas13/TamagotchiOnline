import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarHashDaSenha, conferirSenha, novoTokenDeSessao, hashDoToken } from '../src/modulos/autenticacao/senhas.js';

test('o hash não contém a senha e muda a cada vez (sal aleatório)', async () => {
  const a = await gerarHashDaSenha('minhaSenha123');
  const b = await gerarHashDaSenha('minhaSenha123');
  assert.ok(!a.includes('minhaSenha123'));
  assert.notEqual(a, b);
});
test('conferirSenha aceita a certa e recusa a errada', async () => {
  const hash = await gerarHashDaSenha('minhaSenha123');
  assert.equal(await conferirSenha('minhaSenha123', hash), true);
  assert.equal(await conferirSenha('minhaSenha124', hash), false);
  assert.equal(await conferirSenha('x', 'lixo-no-banco'), false);
});
test('tokens são longos, únicos e o hash é estável', () => {
  const t1 = novoTokenDeSessao();
  assert.equal(t1.length, 64);
  assert.notEqual(t1, novoTokenDeSessao());
  assert.equal(hashDoToken(t1), hashDoToken(t1));
  assert.notEqual(hashDoToken(t1), t1);
});
