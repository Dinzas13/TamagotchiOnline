// Conexão com o Neon (Postgres) controlada pelo Drizzle ORM.
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { DATABASE_URL, NA_VERCEL } from '../config/ambiente.js';
import * as schema from './schemas/index.js';

const pool = new pg.Pool({
  connectionString: DATABASE_URL,
  max: NA_VERCEL ? 3 : 10, // funcoes serverless: poucas conexoes por instancia
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 15_000, // o Neon "acorda" depois de parado
});

// O Neon fecha conexões ociosas; sem este ouvinte o Node derrubaria o servidor.
pool.on('error', (erro) => console.error('Conexão ociosa com o banco encerrada:', erro.message));

export const db = drizzle({ client: pool, schema });
export { pool };
