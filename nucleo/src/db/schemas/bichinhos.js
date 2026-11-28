import { pgTable, integer, text, doublePrecision, boolean, bigint } from 'drizzle-orm/pg-core';
import { usuarios } from './usuarios.js';

// Um bichinho por usuário. Barras de 0 a 100 (100 = ótimo):
//   saciedade (Fome) | energia (Sono) | felicidade (Humor)
// Datas em milissegundos (bigint, porque 32 bits não comportam milissegundos atuais).
export const bichinhos = pgTable('bichinhos', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  usuarioId: integer('usuario_id').notNull().unique().references(() => usuarios.id, { onDelete: 'cascade' }),
  nome: text('nome').notNull(),
  especie: text('especie', { enum: ['gotinha', 'gatinho', 'dino'] }).notNull(),
  saciedade: doublePrecision('saciedade').notNull(),
  energia: doublePrecision('energia').notNull(),
  felicidade: doublePrecision('felicidade').notNull(),
  dormindo: boolean('dormindo').notNull().default(false),
  ultimaRefeicaoEm: bigint('ultima_refeicao_em', { mode: 'number' }).notNull(),
  ultimaBrincadeiraEm: bigint('ultima_brincadeira_em', { mode: 'number' }),
  ultimoSonoEm: bigint('ultimo_sono_em', { mode: 'number' }),
  atualizadoEm: bigint('atualizado_em', { mode: 'number' }).notNull(),
  criadoEm: bigint('criado_em', { mode: 'number' }).notNull(),
});
