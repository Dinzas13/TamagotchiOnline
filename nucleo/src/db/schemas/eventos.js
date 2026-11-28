import { pgTable, integer, text, bigint, index } from 'drizzle-orm/pg-core';
import { bichinhos } from './bichinhos.js';

// Diário do bichinho. "detalhe" guarda, por exemplo, qual comida foi servida.
export const TIPOS_DE_EVENTO = ['created', 'feed', 'play', 'sleep', 'wake', 'auto_wake'];

export const eventos = pgTable(
  'eventos',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    bichinhoId: integer('bichinho_id').notNull().references(() => bichinhos.id, { onDelete: 'cascade' }),
    tipo: text('tipo', { enum: TIPOS_DE_EVENTO }).notNull(),
    detalhe: text('detalhe'),
    criadoEm: bigint('criado_em', { mode: 'number' }).notNull(),
  },
  (t) => [index('idx_eventos_bichinho').on(t.bichinhoId, t.criadoEm)]
);
