// Senhas e tokens só com o módulo "crypto" do Node.
//  - Senha: scrypt com sal aleatório (não dá para desfazer o hash).
//  - Token de sessão: 32 bytes aleatórios; no banco fica só o SHA-256 dele.
import { scrypt, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

export async function gerarHashDaSenha(senha) {
  const sal = randomBytes(16);
  const chave = await scryptAsync(senha, sal, 64);
  return `scrypt:${sal.toString('hex')}:${chave.toString('hex')}`;
}

export async function conferirSenha(senha, armazenado) {
  const [algoritmo, salHex, hashHex] = String(armazenado).split(':');
  if (algoritmo !== 'scrypt' || !salHex || !hashHex) return false;
  const esperado = Buffer.from(hashHex, 'hex');
  const obtido = await scryptAsync(senha, Buffer.from(salHex, 'hex'), esperado.length);
  return timingSafeEqual(obtido, esperado);
}

export const novoTokenDeSessao = () => randomBytes(32).toString('hex');
export const hashDoToken = (token) => createHash('sha256').update(String(token)).digest('hex');
