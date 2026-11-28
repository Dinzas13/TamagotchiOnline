import test from 'node:test';
import assert from 'node:assert/strict';
import { criarAutenticacaoService } from '../src/modulos/autenticacao/autenticacao.service.js';
import { criarRepoAutenticacaoFalso } from './falsos.js';

const DIA = 24 * 60 * 60 * 1000;
function novo() {
  const repo = criarRepoAutenticacaoFalso();
  return { repo, service: criarAutenticacaoService({ repo, diasDeSessao: 90 }) };
}

test('cadastrar: e-mail em minúsculas, senha só como hash, sessão aberta', async () => {
  const { repo, service } = novo();
  const r = await service.cadastrar({ email: '  Ana@Exemplo.COM ', senha: 'senhaForte1' });
  assert.equal(r.user.email, 'ana@exemplo.com');
  assert.equal(r.token.length, 64);
  assert.ok(!repo.usuarios[0].senhaHash.includes('senhaForte1'));
  assert.notEqual(repo.sessoes[0].tokenHash, r.token);
});
test('cadastrar: valida e-mail e senha', async () => {
  const { service } = novo();
  await assert.rejects(() => service.cadastrar({ email: 'nao-e-email', senha: 'senhaForte1' }), { status: 400 });
  await assert.rejects(() => service.cadastrar({ email: 'a@b.com', senha: 'curta' }), { status: 400 });
  await assert.rejects(() => service.cadastrar({ email: 'a@b.com' }), { status: 400 });
});
test('cadastrar: e-mail repetido dá conflito (mesmo com maiúsculas)', async () => {
  const { service } = novo();
  await service.cadastrar({ email: 'ana@exemplo.com', senha: 'senhaForte1' });
  await assert.rejects(() => service.cadastrar({ email: 'ANA@exemplo.com', senha: 'outraSenha1' }), { status: 409 });
});
test('entrar: senha errada e e-mail inexistente dão a MESMA mensagem 401', async () => {
  const { service } = novo();
  await service.cadastrar({ email: 'ana@exemplo.com', senha: 'senhaForte1' });
  assert.ok((await service.entrar({ email: 'Ana@exemplo.com', senha: 'senhaForte1' })).token);
  const e1 = await service.entrar({ email: 'ana@exemplo.com', senha: 'errada123' }).catch((e) => e);
  const e2 = await service.entrar({ email: 'ninguem@exemplo.com', senha: 'qualquer123' }).catch((e) => e);
  assert.equal(e1.status, 401); assert.equal(e2.status, 401);
  assert.equal(e1.message, e2.message);
});
test('validarSessao: aceita válido, recusa inventado e expirado', async () => {
  const { service } = novo();
  const agora = 1_000_000;
  const { token } = await service.cadastrar({ email: 'ana@exemplo.com', senha: 'senhaForte1' }, agora);
  assert.equal((await service.validarSessao(token, agora + 1000)).email, 'ana@exemplo.com');
  await assert.rejects(() => service.validarSessao('inventado', agora), { status: 401 });
  await assert.rejects(() => service.validarSessao('', agora), { status: 401 });
  await assert.rejects(() => service.validarSessao(token, agora + 91 * DIA), { status: 401 });
});
test('sair: o token deixa de funcionar; dois aparelhos são independentes', async () => {
  const { service } = novo();
  await service.cadastrar({ email: 'ana@exemplo.com', senha: 'senhaForte1' });
  const celular = await service.entrar({ email: 'ana@exemplo.com', senha: 'senhaForte1' });
  const pc = await service.entrar({ email: 'ana@exemplo.com', senha: 'senhaForte1' });
  await service.sair(celular.token);
  await assert.rejects(() => service.validarSessao(celular.token), { status: 401 });
  assert.equal((await service.validarSessao(pc.token)).email, 'ana@exemplo.com');
});
