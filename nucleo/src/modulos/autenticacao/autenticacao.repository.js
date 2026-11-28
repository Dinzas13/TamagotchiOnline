// Só consultas Drizzle de usuários e sessões. Nenhuma regra aqui.
import { eq, lt } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { usuarios, sessoes } from '../../db/schemas/index.js';

const violouUnicidade = (erro) => (erro?.cause?.code ?? erro?.code) === '23505';

export const autenticacaoRepository = {
  async buscarUsuarioPorEmail(email, executor = db) {
    const [linha] = await executor.select().from(usuarios).where(eq(usuarios.email, email)).limit(1);
    return linha ?? null;
  },
  /** Devolve o usuário criado, ou null se o e-mail já existia. */
  async criarUsuario(dados, executor = db) {
    try {
      const [novo] = await executor.insert(usuarios).values(dados).returning();
      return novo;
    } catch (erro) {
      if (violouUnicidade(erro)) return null;
      throw erro;
    }
  },
  async criarSessao(dados, executor = db) { await executor.insert(sessoes).values(dados); },
  async buscarSessao(tokenHash, executor = db) {
    const [linha] = await executor
      .select({ usuarioId: usuarios.id, email: usuarios.email, expiraEm: sessoes.expiraEm })
      .from(sessoes)
      .innerJoin(usuarios, eq(sessoes.usuarioId, usuarios.id))
      .where(eq(sessoes.tokenHash, tokenHash))
      .limit(1);
    return linha ?? null;
  },
  async apagarSessao(tokenHash, executor = db) { await executor.delete(sessoes).where(eq(sessoes.tokenHash, tokenHash)); },
  async apagarSessoesExpiradas(agora, executor = db) { await executor.delete(sessoes).where(lt(sessoes.expiraEm, agora)); },
};
