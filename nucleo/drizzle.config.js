// Configuração do Drizzle Kit: npm run banco:criar (push) e npm run banco:ver (studio)
import { defineConfig } from 'drizzle-kit';
import { DATABASE_URL } from './src/config/ambiente.js';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schemas/index.js',
  out: './drizzle',
  // DATABASE_URL_DIRETA (sem "-pooler") e melhor para criar tabelas; se nao existir, usa DATABASE_URL.
  dbCredentials: { url: process.env.DATABASE_URL_DIRETA || DATABASE_URL },
});
