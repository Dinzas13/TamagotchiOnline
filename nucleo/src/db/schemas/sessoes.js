import { pgTable, integer, text, bigint, index } from 'drizzle-orm/pg-core';
import { usuarios } from './usuarios.js';

// Cada aparelho logado tem uma sessão. Guardamos só o hash do token.
export const sessoes = pgTable(
  'sessoes',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    usuarioId: integer('usuario_id').notNull().references(() => usuarios.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    criadoEm: bigint('criado_em', { mode: 'number' }).notNull(),
    expiraEm: bigint('expira_em', { mode: 'number' }).notNull(),
  },
  (t) => [index('idx_sessoes_usuario').on(t.usuarioId)]
);
