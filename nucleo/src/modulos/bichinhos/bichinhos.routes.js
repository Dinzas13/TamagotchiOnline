import { Router } from 'express';

// Todas as rotas de pets exigem login.
export function criarBichinhosRoutes({ controller, exigirSessao }) {
  const rotas = Router();
  rotas.use(exigirSessao);
  rotas.post('/', controller.adotar);          // POST   /api/pets
  rotas.get('/me', controller.consultar);      // GET    /api/pets/me
  rotas.get('/me/events', controller.diario);  // GET    /api/pets/me/events
  rotas.post('/me/:acao', controller.agir);    // POST   /api/pets/me/feed | play | sleep | wake
  rotas.delete('/me', controller.apagar);      // DELETE /api/pets/me
  return rotas;
}
