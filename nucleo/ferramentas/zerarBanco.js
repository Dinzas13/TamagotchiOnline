// APAGA as tabelas do jogo no Neon. Use ao mudar o formato das tabelas:
//   npm run banco:zerar -- --confirmar   e depois   npm run banco:criar
import pg from 'pg';
import { DATABASE_URL } from '../src/config/ambiente.js';

if (!process.argv.includes('--confirmar')) {
  console.log('\n  Isto APAGA todas as contas e pets do banco.');
  console.log('  Para continuar: npm run banco:zerar -- --confirmar\n');
  process.exit(1);
}
const cliente = new pg.Client({ connectionString: DATABASE_URL });
await cliente.connect();
await cliente.query('DROP TABLE IF EXISTS eventos, sessoes, bichinhos, usuarios CASCADE');
await cliente.end();
console.log('\n  Tabelas apagadas. Agora rode: npm run banco:criar\n');
