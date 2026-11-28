// Só consultas Drizzle de bichinhos e eventos. `executor` = db OU uma transação (tx).
import { eq, desc } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { bichinhos, eventos } from '../../db/schemas/index.js';

const violouUnicidade = (erro) => (erro?.cause?.code ?? erro?.code) === '23505';

export const bichinhosRepository = {
  /** Várias operações como uma só: ou todas dão certo, ou nenhuma. */
  transacao: (funcao) => db.transaction(funcao),

  async buscarPorUsuario(usuarioId, executor = db) {
    const [linha] = await executor.select().from(bichinhos).where(eq(bichinhos.usuarioId, usuarioId)).limit(1);
    return linha ?? null;
  },
  // FOR UPDATE trava a linha até o fim da transação (duas requisições simultâneas não se atropelam)
  async buscarPorUsuarioTravando(usuarioId, executor) {
    const [linha] = await executor.select().from(bichinhos).where(eq(bichinhos.usuarioId, usuarioId)).limit(1).for('update');
    return linha ?? null;
  },
  /** Devolve o bichinho criado, ou null se esse usuário já tinha um. */
  async inserir(dados, executor = db) {
    try {
      const [novo] = await executor.insert(bichinhos).values(dados).returning();
      return novo;
    } catch (erro) {
      if (violouUnicidade(erro)) return null;
      throw erro;
    }
  },
  async atualizar(id, dados, executor = db) {
    const [linha] = await executor.update(bichinhos).set(dados).where(eq(bichinhos.id, id)).returning();
    return linha;
  },
  async registrarEvento({ bichinhoId, tipo, criadoEm, detalhe = null }, executor = db) {
    await executor.insert(eventos).values({ bichinhoId, tipo, criadoEm, detalhe });
  },
  async listarEventos(bichinhoId, limite, executor = db) {
    return executor
      .select({ type: eventos.tipo, at: eventos.criadoEm, detail: eventos.detalhe })
      .from(eventos)
      .where(eq(eventos.bichinhoId, bichinhoId))
      .orderBy(desc(eventos.criadoEm), desc(eventos.id))
      .limit(limite);
  },
  async apagar(id, executor = db) { await executor.delete(bichinhos).where(eq(bichinhos.id, id)); },
};
