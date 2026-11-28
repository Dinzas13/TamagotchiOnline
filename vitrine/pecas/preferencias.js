// Configurações do jogador, guardadas neste aparelho.
const CHAVE = 'tama.preferencias';

const padrao = () => ({
  som: true,
  reduzirAnimacoes: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  controles: 'auto', // auto = só em telas de toque | sempre | nunca
});

export const Preferencias = {
  ler() { try { return { ...padrao(), ...JSON.parse(localStorage.getItem(CHAVE) || '{}') }; } catch { return padrao(); } },
  salvar(prefs) { try { localStorage.setItem(CHAVE, JSON.stringify(prefs)); } catch { /* vale só nesta visita */ } },
};
