// O "mundo" do jogo: cômodos, o bichinho andando com as setas, móveis (cama e cadeira) e a bola do parque.
// Cuida só da cena. Quem fala com o servidor é o palco.js.
import { PetArt } from './desenhos.js';
import { Som } from './som.js';
import { COMODOS, ORDEM, LARGURA, ALTURA } from './cenas.js';

const VELOCIDADE = 118; // pixels lógicos por segundo
const MAPA_TECLAS = {
  ArrowLeft: 'e', a: 'e', A: 'e', ArrowRight: 'd', d: 'd', D: 'd',
  ArrowUp: 'c', w: 'c', W: 'c', ArrowDown: 'b', s: 'b', S: 'b',
};

const limitar = (n, min, max) => Math.min(max, Math.max(min, n));
const dentro = (x, y, z) => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1;
const pct = (n) => `${(n * 100).toFixed(2)}%`;

export class Mundo {
  constructor(raiz, { aoMudar = () => {}, aoEscolherComida = () => {}, aoAcaoPrincipal = () => {} } = {}) {
    this.raiz = raiz;
    this.aoMudar = aoMudar;
    this.aoEscolherComida = aoEscolherComida;
    this.aoAcaoPrincipal = aoAcaoPrincipal;

    this.especie = 'gotinha';
    this.humor = 'neutral';
    this.dormindo = false;

    this.comodo = 'quarto';
    this.x = COMODOS.quarto.inicio.x;
    this.y = COMODOS.quarto.inicio.y;
    this.dir = 1;
    this.pose = 'em-pe'; // em-pe | sentado | deitado
    this.andando = false;
    this.alvo = null;      // destino de um toque na tela
    this.roteiro = null;   // movimento automático (ir até a cama, brincar...)
    this.flash = null;     // humor temporário (comendo, brincando)
    this.bloqueioAte = 0;  // evita sentar/deitar de novo logo depois de levantar
    this.teclas = new Set();
    this.dpad = { x: 0, y: 0 };
    this.bola = { x: COMODOS.parque.bola.x, y: COMODOS.parque.bola.y, vx: 0, vy: 0, giro: 0, livreEm: 0 };
    this.rodando = false;
    this._chavePet = '';

    this._montar();
    this._montarCenario();
    this._pintarPet();
  }

  get ocupado() { return Boolean(this.roteiro); }

  estado() {
    return { comodo: this.comodo, pose: this.pose, dormindo: this.dormindo, ocupado: this.ocupado, comendo: Boolean(this.flash) };
  }

  // ---------- montagem ----------
  _montar() {
    this.raiz.innerHTML = `
      <div class="cenario"></div>
      <div class="bola" aria-hidden="true">⚽</div>
      <div class="ator"><div class="pet"></div></div>
      <div class="cobertor" aria-hidden="true"></div>
      <button class="porta porta-esq" type="button" hidden></button>
      <button class="porta porta-dir" type="button" hidden></button>
      <div class="mesa" hidden><p class="mesa-titulo">O que o seu pet vai comer?</p><div class="mesa-pratos"></div></div>
      <div class="noite" aria-hidden="true"></div>`;
    const q = (s) => this.raiz.querySelector(s);
    this.el = {
      cenario: q('.cenario'), bola: q('.bola'), ator: q('.ator'), pet: q('.pet'), cobertor: q('.cobertor'),
      portaEsq: q('.porta-esq'), portaDir: q('.porta-dir'), mesa: q('.mesa'), pratos: q('.mesa-pratos'), noite: q('.noite'),
    };

    this.el.portaEsq.addEventListener('click', () => this._usarPorta('esq'));
    this.el.portaDir.addEventListener('click', () => this._usarPorta('dir'));
    this.el.pratos.addEventListener('click', (e) => {
      const prato = e.target.closest('.prato');
      if (prato && !this.flash) this.aoEscolherComida(prato.dataset.id);
    });
    this.raiz.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.mesa, .porta')) return;
      if (this.ocupado || this.dormindo) return;
      const r = this.raiz.getBoundingClientRect();
      const piso = COMODOS[this.comodo].piso;
      this.alvo = {
        x: limitar(((e.clientX - r.left) / r.width) * LARGURA, piso.x0, piso.x1),
        y: limitar(((e.clientY - r.top) / r.height) * ALTURA, piso.y0, piso.y1),
      };
    });
  }

  _montarCenario() {
    const sala = COMODOS[this.comodo];
    this.raiz.dataset.comodo = this.comodo;
    this.el.cenario.innerHTML = sala.svg;
    this.el.cobertor.innerHTML = sala.cobertor ?? '';
    this.el.bola.hidden = this.comodo !== 'parque';
    for (const [lado, botao] of [['esq', this.el.portaEsq], ['dir', this.el.portaDir]]) {
      const destino = sala[lado];
      botao.hidden = !destino;
      if (destino) {
        botao.textContent = lado === 'esq' ? '‹' : '›';
        botao.setAttribute('aria-label', `Ir para ${COMODOS[destino].nome}`);
      }
    }
    this._atualizarMesa();
  }

  definirComidas(lista) {
    this.el.pratos.innerHTML = lista
      .map((c) => `<button type="button" class="prato" data-id="${c.id}">
          <span class="prato-emoji" aria-hidden="true">${c.emoji}</span>
          <span class="prato-nome">${c.name}</span><span class="prato-info">+${c.hunger} fome</span></button>`)
      .join('');
  }

  // ---------- laço do jogo ----------
  iniciar() {
    if (this.rodando) return;
    this.rodando = true;
    this._ouvir(true);
    this.ultimo = performance.now();
    const quadro = (t) => {
      if (!this.rodando) return;
      const dt = Math.min(0.05, (t - this.ultimo) / 1000);
      this.ultimo = t;
      this._atualizar(dt, t);
      this._pintar();
      this.raf = requestAnimationFrame(quadro);
    };
    this.raf = requestAnimationFrame(quadro);
  }

  parar() {
    this.rodando = false;
    cancelAnimationFrame(this.raf);
    this._ouvir(false);
    this.teclas.clear();
    this.dpad = { x: 0, y: 0 };
  }

  _ouvir(ligar) {
    const acao = ligar ? 'addEventListener' : 'removeEventListener';
    this._aoApertar ??= (e) => {
      if (e.target.closest?.('input, textarea, select')) return;
      const direcao = MAPA_TECLAS[e.key];
      if (direcao) {
        e.preventDefault();
        this.teclas.add(direcao);
      } else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !e.target.closest?.('button, a, [role="tab"]')) {
        e.preventDefault();
        this.aoAcaoPrincipal();
      }
    };
    this._aoSoltar ??= (e) => { const d = MAPA_TECLAS[e.key]; if (d) this.teclas.delete(d); };
    this._aoPerderFoco ??= () => { this.teclas.clear(); this.dpad = { x: 0, y: 0 }; };
    window[acao]('keydown', this._aoApertar);
    window[acao]('keyup', this._aoSoltar);
    window[acao]('blur', this._aoPerderFoco);
  }

  // ---------- atualização ----------
  _atualizar(dt, agora) {
    const sala = COMODOS[this.comodo];

    if (this.flash && agora > this.flash.ate) {
      this.flash = null;
      this._atualizarMesa();
      this.aoMudar();
    }

    if (this.roteiro) {
      this._rodarRoteiro(dt, agora, sala);
    } else if (!this.dormindo) {
      let vx = (this.teclas.has('d') ? 1 : 0) - (this.teclas.has('e') ? 1 : 0) + this.dpad.x;
      let vy = (this.teclas.has('b') ? 1 : 0) - (this.teclas.has('c') ? 1 : 0) + this.dpad.y;
      if (vx || vy) {
        this.alvo = null;
      } else if (this.alvo) {
        const dx = this.alvo.x - this.x;
        const dy = this.alvo.y - this.y;
        const d = Math.hypot(dx, dy);
        if (d < VELOCIDADE * dt * 1.5) this.alvo = null;
        else { vx = dx / d; vy = dy / d; }
      }
      const m = Math.hypot(vx, vy);
      if (m > 1) { vx /= m; vy /= m; }

      if (vx || vy) {
        if (this.pose !== 'em-pe') this._levantar(agora);
        const proximoX = this.x + vx * VELOCIDADE * dt;
        if (proximoX < sala.piso.x0 && vx < 0 && sala.esq) return void this._trocarComodo(sala.esq, 'dir');
        if (proximoX > sala.piso.x1 && vx > 0 && sala.dir) return void this._trocarComodo(sala.dir, 'esq');
        this._passo(vx, vy, dt, sala);
        if (this.pose === 'em-pe' && agora > this.bloqueioAte) {
          const zona = sala.zonas.find((z) => dentro(this.x, this.y, z));
          if (zona) this._encaixar(zona.tipo);
        }
      } else {
        this.andando = false;
      }
    } else {
      this.andando = false;
    }
    this._atualizarBola(dt, agora);
  }

  _passo(vx, vy, dt, sala) {
    this.x = limitar(this.x + vx * VELOCIDADE * dt, sala.piso.x0, sala.piso.x1);
    this.y = limitar(this.y + vy * VELOCIDADE * dt, sala.piso.y0, sala.piso.y1);
    if (Math.abs(vx) > 0.1) this.dir = vx > 0 ? 1 : -1;
    this.andando = true;
  }

  _rodarRoteiro(dt, agora, sala) {
    const r = this.roteiro;
    if (r.tipo === 'ir') {
      const dx = r.x - this.x;
      const dy = r.y - this.y;
      const d = Math.hypot(dx, dy);
      if (d <= VELOCIDADE * 1.2 * dt + 0.5) {
        this.x = r.x; this.y = r.y; this.andando = false;
        this.roteiro = null;
        r.resolver();
      } else {
        this._passo(dx / d, dy / d, dt * 1.2, sala);
      }
    } else if (r.tipo === 'brincar') {
      if (agora > r.fim) {
        this.andando = false;
        this.roteiro = null;
        r.resolver();
        return;
      }
      const dx = this.bola.x - this.x;
      const dy = this.bola.y - this.y;
      const d = Math.hypot(dx, dy);
      if (d > 22) this._passo(dx / d, dy / d, dt * 1.35, sala);
      else this.andando = false;
    }
    if (!this.roteiro) this.aoMudar();
  }

  _atualizarBola(dt, agora) {
    if (this.comodo !== 'parque') return;
    const b = this.bola;
    const piso = COMODOS.parque.piso;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    const atrito = Math.pow(0.2, dt);
    b.vx *= atrito; b.vy *= atrito;
    b.giro += b.vx * dt * 3;
    if (b.x < piso.x0) { b.x = piso.x0; b.vx = Math.abs(b.vx); }
    if (b.x > piso.x1) { b.x = piso.x1; b.vx = -Math.abs(b.vx); }
    if (b.y < piso.y0 + 8) { b.y = piso.y0 + 8; b.vy = Math.abs(b.vy); }
    if (b.y > piso.y1) { b.y = piso.y1; b.vy = -Math.abs(b.vy); }

    const dx = b.x - this.x;
    const dy = b.y - this.y;
    const d = Math.hypot(dx, dy);
    if (d < 24 && agora > b.livreEm && this.pose === 'em-pe' && !this.dormindo) {
      const brincando = this.roteiro?.tipo === 'brincar';
      const forca = brincando ? 190 + Math.random() * 90 : this.andando ? 170 : 0;
      if (forca) {
        const angulo = Math.atan2(dy, dx) + (brincando ? (Math.random() - 0.5) * 1.8 : 0);
        b.vx = Math.cos(angulo) * forca;
        b.vy = Math.sin(angulo) * forca * 0.8;
        b.livreEm = agora + 260;
        Som.tocar('chute');
      }
    }
  }

  // ---------- desenho ----------
  _humorExibido() {
    if (this.flash) return this.flash.humor;
    if (this.dormindo) return this.pose === 'deitado' ? 'sleeping' : 'sleepy';
    return this.humor;
  }

  _pintarPet() {
    const humor = this._humorExibido();
    const chave = `${this.especie}|${humor}|${this.flash?.comida ?? ''}`;
    if (chave === this._chavePet) return;
    this._chavePet = chave;
    this.el.pet.innerHTML = PetArt.build(this.especie, humor, { food: this.flash?.comida });
    this.el.pet.className = `pet mood-${humor}`;
  }

  _pintar() {
    const { ator, bola, cobertor, noite } = this.el;
    const deitado = this.pose === 'deitado';
    ator.style.left = pct(this.x / LARGURA);
    ator.style.top = pct(this.y / ALTURA);
    ator.style.zIndex = deitado ? 160 : Math.round(this.y);
    ator.dataset.dir = String(this.dir);
    ator.classList.toggle('deitado', deitado);
    ator.classList.toggle('sentado', this.pose === 'sentado');
    ator.classList.toggle('andando', this.andando && this.pose === 'em-pe');
    cobertor.classList.toggle('visivel', deitado);
    noite.classList.toggle('ativa', this.dormindo);

    if (this.comodo === 'parque') {
      bola.style.left = pct(this.bola.x / LARGURA);
      bola.style.top = pct(this.bola.y / ALTURA);
      bola.style.zIndex = Math.round(this.bola.y);
      bola.style.transform = `translate(-50%, -70%) rotate(${this.bola.giro}deg)`;
    }
    this._pintarPet();
  }

  _animarEncaixe() {
    const { ator } = this.el;
    ator.classList.add('encaixando');
    clearTimeout(this._tEncaixe);
    this._tEncaixe = setTimeout(() => ator.classList.remove('encaixando'), 480);
  }

  _atualizarMesa() {
    const visivel = this.comodo === 'cozinha' && this.pose === 'sentado' && !this.dormindo;
    this.el.mesa.hidden = !visivel;
    this.el.mesa.classList.toggle('comendo', Boolean(this.flash));
  }

  // ---------- poses e cômodos ----------
  _encaixar(tipo) {
    if (tipo === 'cama') {
      const p = COMODOS.quarto.cama.deitado;
      this.pose = 'deitado'; this.x = p.x; this.y = p.y;
    } else {
      const p = COMODOS.cozinha.cadeira.sentado;
      this.pose = 'sentado'; this.x = p.x; this.y = p.y;
    }
    this.dir = 1;
    this.alvo = null;
    this.andando = false;
    this._animarEncaixe();
    this._atualizarMesa();
    this.aoMudar();
  }

  _levantar(agora = performance.now()) {
    const sala = COMODOS[this.comodo];
    const saida = this.pose === 'deitado' ? sala.cama?.saida : sala.cadeira?.saida;
    if (saida) { this.x = saida.x; this.y = saida.y; }
    this.pose = 'em-pe';
    this.bloqueioAte = agora + 700;
    this._animarEncaixe();
    this._atualizarMesa();
    this.aoMudar();
  }

  _trocarComodo(nome, entrada) {
    const sala = COMODOS[nome];
    this.comodo = nome;
    this.pose = 'em-pe';
    this.x = entrada === 'esq' ? sala.piso.x0 + 14 : entrada === 'dir' ? sala.piso.x1 - 14 : sala.inicio.x;
    this.y = limitar(this.y, sala.piso.y0, sala.piso.y1);
    this.alvo = null;
    this.bloqueioAte = performance.now() + 500;
    this._montarCenario();
    this.aoMudar();
  }

  _usarPorta(lado) {
    if (this.ocupado || this.dormindo) return;
    const destino = COMODOS[this.comodo][lado];
    if (destino) this._trocarComodo(destino, lado === 'dir' ? 'esq' : 'dir');
  }

  /** Vai para outro cômodo (abas e portas). O pet levanta antes, se estiver sentado/deitado. */
  irParaComodo(nome) {
    if (this.ocupado || this.dormindo || nome === this.comodo || !COMODOS[nome]) return;
    const entrada = ORDEM.indexOf(nome) > ORDEM.indexOf(this.comodo) ? 'esq' : 'dir';
    this._trocarComodo(nome, entrada);
  }

  _ir(x, y) {
    return new Promise((resolver) => { this.alvo = null; this.roteiro = { tipo: 'ir', x, y, resolver }; this.aoMudar(); });
  }

  async irParaCama() {
    if (this.ocupado) return;
    this.irParaComodo('quarto');
    if (this.pose === 'deitado') return;
    const alvo = COMODOS.quarto.cama.alvo;
    await this._ir(alvo.x, alvo.y);
    this._encaixar('cama');
  }

  async irParaCadeira() {
    if (this.ocupado) return;
    this.irParaComodo('cozinha');
    if (this.pose === 'sentado') return;
    const alvo = COMODOS.cozinha.cadeira.alvo;
    await this._ir(alvo.x, alvo.y);
    this._encaixar('cadeira');
  }

  levantar() {
    if (!this.ocupado && !this.dormindo && this.pose !== 'em-pe') this._levantar();
  }

  /** Corre atrás da bola chutando-a, por alguns segundos. */
  async brincar(duracaoMs = 4200) {
    if (this.ocupado || this.dormindo) return;
    this.irParaComodo('parque');
    if (this.pose !== 'em-pe') this._levantar();
    this.flash = { humor: 'playing', ate: performance.now() + duracaoMs + 300 };
    await new Promise((resolver) => {
      this.alvo = null;
      this.roteiro = { tipo: 'brincar', fim: performance.now() + duracaoMs, resolver };
      this.aoMudar();
    });
  }

  /** O pet come (humor "eating" com a comida na boca) por alguns segundos. */
  servirComida(emoji, duracaoMs = 1900) {
    this.flash = { humor: 'eating', comida: emoji, ate: performance.now() + duracaoMs };
    this._atualizarMesa();
    this.aoMudar();
  }

  // ---------- sincronização com o servidor ----------
  definirPet({ especie, humor, dormindo }) {
    this.especie = especie;
    this.humor = humor;
    if (!this.ocupado) {
      if (dormindo && !this.dormindo) this._dormirAgora();
      else if (!dormindo && this.dormindo) this._acordarAgora();
    }
    this._pintarPet();
  }

  _dormirAgora() {
    if (this.comodo !== 'quarto') this._trocarComodo('quarto', 'esq');
    if (this.pose !== 'deitado') this._encaixar('cama');
    this.dormindo = true;
    this._atualizarMesa();
    this.aoMudar();
  }

  _acordarAgora() {
    this.dormindo = false;
    if (this.pose === 'deitado') this._levantar();
    this.aoMudar();
  }
}
