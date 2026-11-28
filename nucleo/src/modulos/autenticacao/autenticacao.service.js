// Regras de cadastro, login e sessão. Não conhece HTTP nem SQL: recebe o repository pronto.
import { ErroDeValidacao, NaoAutorizado, Conflito } from '../../erros.js';
import { gerarHashDaSenha, conferirSenha, novoTokenDeSessao, hashDoToken } from './senhas.js';

const DIA_EM_MS = 24 * 60 * 60 * 1000;
const FORMATO_DE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const normalizarEmail = (email) => (typeof email === 'string' ? email.trim().toLowerCase() : '');

function validarCredenciais(email, senha) {
  if (!email || email.length > 254 || !FORMATO_DE_EMAIL.test(email)) throw new ErroDeValidacao('Digite um e-mail válido.');
  if (typeof senha !== 'string' || senha.length < 8 || senha.length > 128) {
    throw new ErroDeValidacao('A senha precisa ter de 8 a 128 caracteres.');
  }
}

export function criarAutenticacaoService({ repo, diasDeSessao = 90 }) {
  let hashFalso; // gasta o mesmo tempo quando o e-mail não existe (não revela quem tem conta)

  async function abrirSessao(usuario, agora) {
    const token = novoTokenDeSessao();
    await repo.criarSessao({
      usuarioId: usuario.id,
      tokenHash: hashDoToken(token),
      criadoEm: agora,
      expiraEm: agora + diasDeSessao * DIA_EM_MS,
    });
    return { token, user: { id: usuario.id, email: usuario.email } };
  }

  return {
    async cadastrar({ email, senha }, agora = Date.now()) {
      const emailLimpo = normalizarEmail(email);
      validarCredenciais(emailLimpo, senha);
      if (await repo.buscarUsuarioPorEmail(emailLimpo)) throw new Conflito('Este e-mail já tem cadastro. Tente entrar.');
      const usuario = await repo.criarUsuario({
        email: emailLimpo,
        senhaHash: await gerarHashDaSenha(senha),
        criadoEm: agora,
      });
      if (!usuario) throw new Conflito('Este e-mail já tem cadastro. Tente entrar.');
      return abrirSessao(usuario, agora);
    },

    async entrar({ email, senha }, agora = Date.now()) {
      const emailLimpo = normalizarEmail(email);
      if (!emailLimpo || typeof senha !== 'string' || !senha) throw new ErroDeValidacao('Informe e-mail e senha.');
      const usuario = await repo.buscarUsuarioPorEmail(emailLimpo);
      if (!usuario) {
        hashFalso ??= await gerarHashDaSenha('senha-falsa');
        await conferirSenha(senha, hashFalso);
        throw new NaoAutorizado('E-mail ou senha incorretos.');
      }
      if (!(await conferirSenha(senha, usuario.senhaHash))) throw new NaoAutorizado('E-mail ou senha incorretos.');
      await repo.apagarSessoesExpiradas(agora);
      return abrirSessao(usuario, agora);
    },

    async validarSessao(token, agora = Date.now()) {
      if (typeof token !== 'string' || !token) throw new NaoAutorizado();
      const sessao = await repo.buscarSessao(hashDoToken(token));
      if (!sessao || sessao.expiraEm < agora) throw new NaoAutorizado('Sessão expirada. Entre novamente.');
      return { id: sessao.usuarioId, email: sessao.email };
    },

    async sair(token) { await repo.apagarSessao(hashDoToken(token)); },
  };
}
