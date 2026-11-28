// Ajustes do site. Edite aqui sem mexer no resto do código.
export const CONFIG = {
  // Rodando local (npm start em nucleo/): deixe ''. O servidor entrega o site e a API juntos.
  // Site e servidor na Vercel (dois projetos): coloque a URL do SERVIDOR, sem barra no fim.
  // Exemplo: 'https://tama-nucleo.vercel.app'
  API_BASE: '',

  // De quanto em quanto tempo o site pergunta o estado do pet ao servidor.
  POLL_MS: 15000,

  // Tela de créditos: troque pelos seus nomes!
  CREDITOS: [
    { papel: 'Ideia e desenvolvimento', nome: 'Você (troque em vitrine/pecas/ajustes.js)' },
    { papel: 'Programação assistida', nome: 'Claude, da Anthropic' },
    { papel: 'Tecnologias', nome: 'Node.js, Express, Drizzle ORM, Neon (PostgreSQL)' },
    { papel: 'Fontes', nome: 'Silkscreen e Nunito (Google Fonts)' },
  ],
};
