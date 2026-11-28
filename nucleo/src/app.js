// Monta o Express: middlewares, rotas da API e (so no PC local) o site da pasta "vitrine".
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { fileURLToPath } from 'node:url';
import { ORIGENS_CORS, CONFIAR_NO_PROXY, ESCALA_TEMPO } from './config/ambiente.js';
import { autenticacaoService, bichinhosService } from './composicao.js';
import { criarExigirSessao } from './middlewares/exigirSessao.js';
import { tratarErros } from './middlewares/tratarErros.js';
import { criarAutenticacaoController } from './modulos/autenticacao/autenticacao.controller.js';
import { criarAutenticacaoRoutes } from './modulos/autenticacao/autenticacao.routes.js';
import { criarBichinhosController } from './modulos/bichinhos/bichinhos.controller.js';
import { criarBichinhosRoutes } from './modulos/bichinhos/bichinhos.routes.js';

export const app = express();

if (CONFIAR_NO_PROXY) app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});
if (ORIGENS_CORS.length) app.use(cors({ origin: ORIGENS_CORS, allowedHeaders: ['Content-Type', 'Authorization'], maxAge: 86400 }));
app.use(express.json({ limit: '10kb' }));

const limiteGeral = rateLimit({
  windowMs: 60_000, limit: 240, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Muitas requisições. Aguarde um instante.' },
});
const limiteDeAcesso = rateLimit({
  windowMs: 15 * 60_000, limit: 20, skipSuccessfulRequests: true, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.' },
});
const exigirSessao = criarExigirSessao(autenticacaoService);

app.use('/api', limiteGeral);
app.get('/api/health', (req, res) => res.json({ ok: true, timeScale: ESCALA_TEMPO }));
app.use('/api/auth', criarAutenticacaoRoutes({
  controller: criarAutenticacaoController(autenticacaoService), exigirSessao, limitador: limiteDeAcesso,
}));
app.use('/api/pets', criarBichinhosRoutes({ controller: criarBichinhosController(bichinhosService), exigirSessao }));
app.use('/api', (req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));

// O site (HTML/CSS/JS). Vem depois da API para nunca "engolir" uma rota /api.
app.use(express.static(fileURLToPath(new URL('../../vitrine', import.meta.url))));

app.use(tratarErros);
