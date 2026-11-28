// Lê o .env (via dotenv) e exporta as configurações do projeto.
import 'dotenv/config';

export const PORTA = Number(process.env.PORT) || 3000;
export const DATABASE_URL = process.env.DATABASE_URL;
export const ESCALA_TEMPO = Number(process.env.TIME_SCALE) > 0 ? Number(process.env.TIME_SCALE) : 1;
export const DIAS_DE_SESSAO = Number(process.env.SESSAO_DIAS) > 0 ? Number(process.env.SESSAO_DIAS) : 90;
// CORS_ORIGIN aceita varias origens separadas por virgula (ex.: https://meu-site.vercel.app,http://localhost:5500)
export const ORIGENS_CORS = (process.env.CORS_ORIGIN || '').split(',').map((o) => o.trim().replace(/\/$/, '')).filter(Boolean);
export const NA_VERCEL = Boolean(process.env.VERCEL);
export const CONFIAR_NO_PROXY = process.env.TRUST_PROXY === '1' || NA_VERCEL;

if (!DATABASE_URL) {
  throw new Error('Defina DATABASE_URL no arquivo .env (a string de conexão do Neon).');
}
