// Efeitos sonoros gerados no navegador (sem arquivos de áudio).
let contexto = null;
const SONS = {
  clique: [[660, 0.05]],
  comer: [[523, 0.08], [659, 0.08], [784, 0.14]],
  brincar: [[440, 0.07], [554, 0.07], [659, 0.07], [880, 0.14]],
  chute: [[320, 0.05]],
  dormir: [[392, 0.2], [330, 0.2], [262, 0.34]],
  acordar: [[262, 0.08], [330, 0.08], [392, 0.14]],
  erro: [[220, 0.12], [170, 0.2]],
};

export const Som = {
  ativo: true,
  tocar(nome) {
    if (!this.ativo || !SONS[nome]) return;
    try {
      contexto ??= new (window.AudioContext || window.webkitAudioContext)();
      if (contexto.state === 'suspended') contexto.resume();
      let t = contexto.currentTime;
      for (const [frequencia, duracao] of SONS[nome]) {
        const osc = contexto.createOscillator();
        const ganho = contexto.createGain();
        osc.type = 'square';
        osc.frequency.value = frequencia;
        ganho.gain.setValueAtTime(0.05, t);
        ganho.gain.exponentialRampToValueAtTime(0.0001, t + duracao);
        osc.connect(ganho).connect(contexto.destination);
        osc.start(t); osc.stop(t + duracao);
        t += duracao * 0.9;
      }
    } catch { /* sem áudio: o jogo segue */ }
  },
};
