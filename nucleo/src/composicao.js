// Liga cada service ao seu repository real (Drizzle + Neon). Nos testes usamos repositories falsos.
import { ESCALA_TEMPO, DIAS_DE_SESSAO } from './config/ambiente.js';
import { criarAutenticacaoService } from './modulos/autenticacao/autenticacao.service.js';
import { autenticacaoRepository } from './modulos/autenticacao/autenticacao.repository.js';
import { criarBichinhosService } from './modulos/bichinhos/bichinhos.service.js';
import { bichinhosRepository } from './modulos/bichinhos/bichinhos.repository.js';

export const autenticacaoService = criarAutenticacaoService({ repo: autenticacaoRepository, diasDeSessao: DIAS_DE_SESSAO });
export const bichinhosService = criarBichinhosService({ repo: bichinhosRepository, escalaTempo: ESCALA_TEMPO });
