import { NaoAutorizado } from '../erros.js';

// Lê "Authorization: Bearer <token>", descobre o usuário e coloca em req.usuario.
export function criarExigirSessao(autenticacaoService) {
  return async (req, res, next) => {
    try {
      const [tipo, token] = (req.get('authorization') ?? '').split(' ');
      if (tipo !== 'Bearer' || !token) throw new NaoAutorizado('Faça login para continuar.');
      req.usuario = await autenticacaoService.validarSessao(token);
      req.sessaoToken = token;
      next();
    } catch (erro) { next(erro); }
  };
}
