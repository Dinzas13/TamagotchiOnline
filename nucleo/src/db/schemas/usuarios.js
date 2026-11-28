import { pgTable, integer, text, bigint } from 'drizzle-orm/pg-core';

// Quem joga. A senha NUNCA é guardada: só o hash (scrypt) dela.
export const usuarios = pgTable('usuarios', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  email: text('email').notNull().unique(),
  senhaHash: text('senha_hash').notNull(),
  criadoEm: bigint('criado_em', { mode: 'number' }).notNull(),
});
