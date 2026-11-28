import { Router } from 'express';

export function criarAutenticacaoRoutes({ controller, exigirSessao, limitador }) {
  const rotas = Router();
  rotas.post('/cadastro', limitador, controller.cadastrar); // POST /api/auth/cadastro
  rotas.post('/login', limitador, controller.entrar);       // POST /api/auth/login
  rotas.get('/eu', exigirSessao, controller.eu);            // GET  /api/auth/eu
  rotas.post('/logout', exigirSessao, controller.sair);     // POST /api/auth/logout
  return rotas;
}
