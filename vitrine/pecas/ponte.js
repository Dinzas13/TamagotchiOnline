// Ponte entre o site e a API. Guarda a sessão (token de login) neste aparelho.
import { CONFIG } from './ajustes.js';

const base = CONFIG.API_BASE.replace(/\/$/, '');
const CHAVE_TOKEN = 'tama.sessao';
const CHAVE_EMAIL = 'tama.email';

export class ApiError extends Error {
  constructor(mensagem, status) { super(mensagem); this.status = status; } // status 0 = sem conexão
}

const memoria = {}; // se o navegador bloquear o localStorage, a sessão vale só até fechar a aba
const guardado = {
  ler: (k) => { try { return localStorage.getItem(k); } catch { return memoria[k] ?? null; } },
  gravar: (k, v) => { try { localStorage.setItem(k, v); } catch { memoria[k] = v; } },
  apagar: (k) => { try { localStorage.removeItem(k); } catch { delete memoria[k]; } },
};

async function pedir(metodo, caminho, corpo) {
  const cabecalhos = { 'Content-Type': 'application/json' };
  const token = guardado.ler(CHAVE_TOKEN);
  if (token) cabecalhos.Authorization = `Bearer ${token}`;
  let resposta;
  try {
    resposta = await fetch(base + caminho, { method: metodo, headers: cabecalhos, body: corpo ? JSON.stringify(corpo) : undefined });
  } catch {
    throw new ApiError('Sem conexão com o servidor.', 0);
  }
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new ApiError(dados.error || 'Algo deu errado. Tente de novo.', resposta.status);
  return dados;
}

function iniciarSessao({ token, user }) {
  guardado.gravar(CHAVE_TOKEN, token);
  guardado.gravar(CHAVE_EMAIL, user.email);
  return user;
}

export const Api = {
  temSessao: () => Boolean(guardado.ler(CHAVE_TOKEN)),
  emailSalvo: () => guardado.ler(CHAVE_EMAIL),
  limparSessao() { guardado.apagar(CHAVE_TOKEN); guardado.apagar(CHAVE_EMAIL); },

  cadastrar: async (email, senha) => iniciarSessao(await pedir('POST', '/api/auth/cadastro', { email, password: senha })),
  entrar: async (email, senha) => iniciarSessao(await pedir('POST', '/api/auth/login', { email, password: senha })),
  async eu() {
    const { user } = await pedir('GET', '/api/auth/eu');
    guardado.gravar(CHAVE_EMAIL, user.email);
    return user;
  },
  async sair() {
    try { await pedir('POST', '/api/auth/logout'); } catch { /* sem internet: sai só neste aparelho */ }
    Api.limparSessao();
  },

  criarPet: async (nome, especie) => (await pedir('POST', '/api/pets', { name: nome, species: especie })).pet,
  getPet: async () => (await pedir('GET', '/api/pets/me')).pet,
  agir: async (acao, corpo) => (await pedir('POST', `/api/pets/me/${acao}`, corpo)).pet,
  diario: async () => (await pedir('GET', '/api/pets/me/events?limit=8')).events,
  apagarPet: async () => { await pedir('DELETE', '/api/pets/me'); },
};
