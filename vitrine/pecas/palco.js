// Palco: controla as telas (menu, login, adoção, jogo, configurações, créditos),
// conversa com a API (ponte.js) e comanda o mundo (mundo.js).
import { Api } from './ponte.js';
import { CONFIG } from './ajustes.js';
import { PetArt } from './desenhos.js';
import { Mundo } from './mundo.js';
import { Som } from './som.js';
import { Preferencias } from './preferencias.js';
import { COMODOS } from './cenas.js';

const $ = (id) => document.getElementById(id);
const TELAS = ['carregando', 'menu', 'login', 'adocao', 'jogo', 'config', 'creditos'];

const FALA = {
  happy: 'Estou muito feliz!', neutral: 'Tudo tranquilo por aqui.', hungry: 'Minha barriga está vazia…',
  sleepy: 'Que soninho…', sad: 'Estou meio tristinho.', sleeping: 'Zzz…', eating: 'Nham nham!', playing: 'Vamos brincar!',
};
const EVENTO = {
  created: 'Nasceu', feed: 'Comeu', play: 'Brincou no parque', sleep: 'Foi dormir',
  wake: 'Acordou', auto_wake: 'Acordou sozinho, descansado',
};
const DIRECOES = { c: { x: 0, y: -1 }, b: { x: 0, y: 1 }, e: { x: -1, y: 0 }, d: { x: 1, y: 0 } };

const estado = { tela: 'carregando', anterior: 'menu', pet: null, ocupado: false, modoLogin: 'entrar', relogio: 0, mundo: null, prefs: Preferencias.ler() };
let tAviso;
let ultimoErroDeRede = false;

// ---------- utilidades ----------
function aviso(texto, erro = false) {
  const el = $('aviso');
  el.textContent = texto;
  el.classList.toggle('erro', erro);
  el.classList.add('visivel');
  clearTimeout(tAviso);
  tAviso = setTimeout(() => el.classList.remove('visivel'), 3400);
  if (erro) Som.tocar('erro');
}

function mostrar(tela) {
  if (!['config', 'creditos'].includes(tela)) estado.anterior = tela;
  estado.tela = tela;
  for (const t of TELAS) $(`tela-${t}`).hidden = t !== tela;
  document.body.dataset.tela = tela;
  fecharPerfil();
  atualizarPerfil();
  if (tela === 'jogo') { estado.mundo?.iniciar(); } else { estado.mundo?.parar(); }
  window.scrollTo(0, 0);
}

function conexao(ok) {
  const el = $('conexao');
  el.hidden = ok && !ultimoErroDeRede;
  if (ok) { ultimoErroDeRede = false; el.hidden = true; return; }
  ultimoErroDeRede = true;
  el.hidden = false;
  $('led').className = 'led erro';
  $('led-texto').textContent = 'Sem conexão';
}

function formatarDuracao(minutos) {
  const m = Math.max(0, Math.floor(minutos));
  if (m < 1) return 'menos de 1 min';
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ${String(m % 60).padStart(2, '0')} min`;
  return `${Math.floor(h / 24)} d ${h % 24} h`;
}

function setarOcupado(valor) { estado.ocupado = valor; atualizarControles(); }

// ---------- preferências ----------
function aplicarPreferencias() {
  const p = estado.prefs;
  Som.ativo = p.som;
  document.body.classList.toggle('sem-animacao', p.reduzirAnimacoes);
  const toque = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  document.body.dataset.controles = p.controles === 'sempre' || (p.controles === 'auto' && toque) ? 'sim' : 'nao';
}

function montarConfig() {
  $('c-som').checked = estado.prefs.som;
  $('c-reduzir').checked = estado.prefs.reduzirAnimacoes;
  $('c-controles').value = estado.prefs.controles;
  $('c-conta').hidden = !Api.temSessao();
}
function salvarPreferencias() {
  estado.prefs = {
    som: $('c-som').checked,
    reduzirAnimacoes: $('c-reduzir').checked,
    controles: $('c-controles').value,
  };
  Preferencias.salvar(estado.prefs);
  aplicarPreferencias();
  Som.tocar('clique');
}

// ---------- perfil (canto da tela) ----------
function atualizarPerfil() {
  const email = Api.emailSalvo();
  const logado = Api.temSessao() && ['menu', 'jogo', 'config', 'creditos', 'adocao'].includes(estado.tela);
  $('perfil-area').hidden = !logado;
  if (!logado) return;
  const nome = email || 'Minha conta';
  $('perfil-inicial').textContent = nome.charAt(0).toUpperCase();
  $('perfil-email').textContent = nome;
  $('perfil-menu-email').textContent = nome;
}
function fecharPerfil() { $('perfil-menu').hidden = true; $('perfil').setAttribute('aria-expanded', 'false'); }
function alternarPerfil() {
  const abrir = $('perfil-menu').hidden;
  $('perfil-menu').hidden = !abrir;
  $('perfil').setAttribute('aria-expanded', String(abrir));
}

async function sairDaConta() {
  fecharPerfil();
  estado.mundo?.parar();
  await Api.sair();
  estado.pet = null;
  mostrar('menu');
  aviso('Você saiu da conta.');
}

function sessaoExpirou() {
  Api.limparSessao();
  estado.pet = null;
  irParaLogin('Sua sessão expirou. Entre de novo.');
}

// ---------- menu ----------
async function jogar() {
  Som.tocar('clique');
  if (!Api.temSessao()) return irParaLogin();
  await entrarNoJogo();
}

async function entrarNoJogo() {
  $('carregando-texto').textContent = 'Procurando seu pet…';
  mostrar('carregando');
  try {
    const pet = await Api.getPet();
    conexao(true);
    iniciarJogo(pet);
  } catch (erro) {
    if (erro.status === 404) { conexao(true); $('a-erro').textContent = ''; return mostrar('adocao'); }
    if (erro.status === 401) return sessaoExpirou();
    conexao(erro.status !== 0);
    mostrar('menu');
    aviso(erro.status === 0 ? 'Sem conexão com o servidor. Tente de novo.' : erro.message, true);
  }
}

// ---------- login ----------
function irParaLogin(mensagem = '') {
  definirModoLogin('entrar');
  $('l-erro').textContent = mensagem;
  $('l-senha').value = '';
  $('l-email').value = Api.emailSalvo() || '';
  mostrar('login');
}

function definirModoLogin(modo) {
  estado.modoLogin = modo;
  const criar = modo === 'criar';
  $('aba-entrar').classList.toggle('ativa', !criar);
  $('aba-criar').classList.toggle('ativa', criar);
  $('aba-entrar').setAttribute('aria-selected', String(!criar));
  $('aba-criar').setAttribute('aria-selected', String(criar));
  $('l-enviar').textContent = criar ? 'Criar conta e jogar' : 'Entrar';
  $('l-senha').autocomplete = criar ? 'new-password' : 'current-password';
  $('l-senha').placeholder = criar ? 'Crie uma senha' : 'Sua senha';
  $('l-dica').hidden = !criar;
  $('l-erro').textContent = '';
}

async function enviarLogin(e) {
  e.preventDefault();
  if (estado.ocupado) return;
  const email = $('l-email').value.trim();
  const senha = $('l-senha').value;
  const erro = $('l-erro');
  erro.textContent = '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { erro.textContent = 'Digite um e-mail válido.'; $('l-email').focus(); return; }
  if (estado.modoLogin === 'criar' && senha.length < 8) { erro.textContent = 'A senha precisa ter pelo menos 8 caracteres.'; $('l-senha').focus(); return; }
  if (!senha) { erro.textContent = 'Digite sua senha.'; $('l-senha').focus(); return; }

  setarOcupado(true);
  $('l-enviar').disabled = true;
  try {
    if (estado.modoLogin === 'criar') await Api.cadastrar(email, senha);
    else await Api.entrar(email, senha);
    $('l-senha').value = '';
    conexao(true);
    setarOcupado(false);
    await entrarNoJogo();
  } catch (err) {
    erro.textContent = err.status === 0 ? 'Sem conexão com o servidor. Verifique a internet.' : err.message;
    conexao(err.status !== 0);
  } finally {
    setarOcupado(false);
    $('l-enviar').disabled = false;
  }
}

// ---------- adoção ----------
function montarEspecies() {
  $('especies-grade').innerHTML = PetArt.SPECIES.map((s, i) => `
    <label class="especie">
      <input type="radio" name="species" value="${s}" ${i === 0 ? 'checked' : ''} />
      <span class="especie-cartao">${PetArt.build(s, 'happy').replace('<svg ', '<svg aria-hidden="true" ')}<span>${PetArt.PALETTE[s].label}</span></span>
    </label>`).join('');
}

async function adotar(e) {
  e.preventDefault();
  if (estado.ocupado) return;
  const nome = $('a-nome').value.trim();
  const especie = new FormData($('form-adocao')).get('species');
  $('a-erro').textContent = '';
  if (!nome) { $('a-erro').textContent = 'Dê um nome ao seu pet.'; $('a-nome').focus(); return; }
  setarOcupado(true);
  $('a-enviar').disabled = true;
  try {
    const pet = await Api.criarPet(nome, especie);
    conexao(true);
    iniciarJogo(pet);
    aviso(`${pet.name} chocou!`);
  } catch (err) {
    if (err.status === 401) return sessaoExpirou();
    $('a-erro').textContent = err.message;
    conexao(err.status !== 0);
  } finally {
    setarOcupado(false);
    $('a-enviar').disabled = false;
  }
}

// ---------- jogo ----------
function criarMundo() {
  estado.mundo = new Mundo($('mundo'), {
    aoMudar: () => atualizarControles(),
    aoEscolherComida: comer,
    aoAcaoPrincipal: acaoDoLugar,
  });
}

function iniciarJogo(pet) {
  if (!estado.mundo) criarMundo();
  definirPet(pet);
  estado.mundo.definirComidas(pet.foods);
  mostrar('jogo');
  atualizarControles();
  carregarDiario();
}

function definirPet(pet) {
  estado.pet = pet;
  estado.relogio = pet.serverTime - Date.now();
  estado.mundo.definirPet({ especie: pet.species, humor: pet.mood, dormindo: pet.isSleeping });
  desenharPainel();
}

function desenharPainel() {
  const pet = estado.pet;
  if (!pet) return;
  $('pet-nome').textContent = pet.name;
  $('pet-idade').textContent = `Dia ${pet.ageDays + 1}`;
  $('diario-titulo').textContent = `Diário de ${pet.name}`;
  for (const chave of ['hunger', 'sleep', 'happiness']) {
    const barra = document.querySelector(`.barra[data-stat="${chave}"]`);
    const valor = Math.round(pet.stats[chave]);
    barra.querySelector('.enchimento').style.width = `${valor}%`;
    barra.querySelector('.barra-valor').textContent = valor;
    barra.querySelector('.trilho').setAttribute('aria-valuenow', valor);
    barra.classList.toggle('baixa', valor < 25);
  }
  desenharRefeicao();
  atualizarControles();
}

function desenharRefeicao() {
  if (!estado.pet) return;
  const minutos = (Date.now() + estado.relogio - estado.pet.lastFedAt) / 60000;
  const el = $('refeicao');
  el.textContent = `Última refeição: há ${formatarDuracao(minutos)}`;
  el.classList.toggle('urgente', estado.pet.mood === 'hungry');
}

function atualizarControles() {
  const pet = estado.pet;
  const mundo = estado.mundo;
  if (!pet || !mundo) return;
  const m = mundo.estado();
  const parado = estado.ocupado || m.ocupado || m.comendo;
  const dormindo = pet.isSleeping;

  $('b-alimentar').disabled = parado || dormindo;
  $('b-brincar').disabled = parado || dormindo;
  $('b-dormir').disabled = parado;
  $('b-dormir').querySelector('.acao-icone').textContent = dormindo ? '☀️' : '🛏️';
  $('b-dormir').querySelector('.acao-texto').textContent = dormindo ? 'Acordar' : 'Dormir';
  $('dpad').classList.toggle('desligado', dormindo || m.ocupado);

  $('comodo-nome').textContent = `${COMODOS[m.comodo].icone} ${COMODOS[m.comodo].nome}`;
  const humor = m.comendo ? 'eating' : pet.mood;
  $('fala').textContent = FALA[m.ocupado && m.comodo === 'parque' ? 'playing' : humor] || '';

  let dica = '';
  if (dormindo) dica = 'Shhh… seu pet está dormindo. Toque em Acordar quando quiser.';
  else if (m.comodo === 'quarto') dica = m.pose === 'deitado' ? 'Deitado na cama.' : 'Ande até a cama para deitar e dormir.';
  else if (m.comodo === 'cozinha') dica = m.pose === 'sentado' ? 'Escolha uma comida na mesa 👇' : 'Sente na cadeira para escolher a comida.';
  else dica = 'Empurre a bola andando até ela, ou toque em Brincar!';
  $('dica').textContent = dica;
}

// ---------- ações ----------
async function acaoDoLugar() {
  if (estado.tela !== 'jogo' || estado.ocupado || estado.mundo.estado().ocupado) return;
  const comodo = estado.mundo.estado().comodo;
  if (comodo === 'parque') brincar();
  else if (comodo === 'quarto') dormirOuAcordar();
  else alimentar();
}

async function alimentar() {
  const pet = estado.pet;
  if (estado.ocupado || !pet) return;
  Som.tocar('clique');
  if (pet.isSleeping) return aviso('Shhh... seu pet está dormindo.', true);
  if (pet.stats.hunger >= 95) return aviso('Seu pet não está com fome agora.', true);
  const m = estado.mundo.estado();
  if (m.comodo === 'cozinha' && m.pose === 'sentado') return aviso('Escolha uma comida na mesa 🍎🍲🍰');
  setarOcupado(true);
  await estado.mundo.irParaCadeira();
  setarOcupado(false);
}

async function comer(id) {
  if (estado.ocupado || !estado.pet) return;
  const comida = estado.pet.foods.find((f) => f.id === id);
  setarOcupado(true);
  try {
    const pet = await Api.agir('feed', { food: id });
    conexao(true);
    Som.comer();
    estado.mundo.servirComida(comida?.emoji ?? '🍲');
    definirPet(pet);
    carregarDiario();
  } catch (err) {
    tratarErroDeAcao(err);
  } finally {
    setarOcupado(false);
  }
}

async function brincar() {
  const pet = estado.pet;
  if (estado.ocupado || !pet) return;
  Som.tocar('clique');
  if (pet.isSleeping) return aviso('Shhh... seu pet está dormindo.', true);
  if (pet.stats.sleep < 15) return aviso('Seu pet está cansado demais para brincar.', true);
  if (pet.stats.hunger < 10) return aviso('Seu pet está com muita fome para brincar.', true);
  setarOcupado(true);
  try {
    const novo = await Api.agir('play');
    conexao(true);
    Som.tocar('brincar');
    definirPet(novo);
    carregarDiario();
    await estado.mundo.brincar();
  } catch (err) {
    tratarErroDeAcao(err);
  } finally {
    setarOcupado(false);
    if (estado.pet) estado.mundo.definirPet({ especie: estado.pet.species, humor: estado.pet.mood, dormindo: estado.pet.isSleeping });
  }
}

async function dormirOuAcordar() {
  const pet = estado.pet;
  if (estado.ocupado || !pet) return;
  Som.tocar('clique');
  setarOcupado(true);
  try {
    if (pet.isSleeping) {
      const novo = await Api.agir('wake');
      conexao(true);
      Som.tocar('acordar');
      definirPet(novo);
    } else {
      if (pet.stats.sleep > 90) return aviso('Seu pet ainda não está com sono.', true);
      await estado.mundo.irParaCama();
      try {
        const novo = await Api.agir('sleep');
        conexao(true);
        Som.tocar('dormir');
        definirPet(novo);
      } catch (err) {
        estado.mundo.levantar();
        throw err;
      }
    }
    carregarDiario();
  } catch (err) {
    tratarErroDeAcao(err);
  } finally {
    setarOcupado(false);
  }
}

function tratarErroDeAcao(err) {
  if (err.status === 401) return sessaoExpirou();
  conexao(err.status !== 0);
  aviso(err.message, true);
  if (err.status === 409) atualizarDoServidor(true);
}

async function atualizarDoServidor(forcar = false) {
  if (estado.tela !== 'jogo' || !estado.pet) return;
  if (!forcar && (estado.ocupado || estado.mundo.estado().ocupado)) return;
  try {
    const pet = await Api.getPet();
    const acordou = estado.pet.isSleeping && !pet.isSleeping;
    conexao(true);
    definirPet(pet);
    if (acordou) { aviso(`${pet.name} acordou descansado!`); Som.tocar('acordar'); carregarDiario(); }
  } catch (err) {
    if (err.status === 401) return sessaoExpirou();
    if (err.status === 404) { estado.pet = null; return mostrar('adocao'); }
    conexao(err.status !== 0);
  }
}

async function carregarDiario() {
  try {
    const eventos = await Api.diario();
    const agora = Date.now() + estado.relogio;
    const nomes = Object.fromEntries((estado.pet?.foods ?? []).map((f) => [f.id, f.name.toLowerCase()]));
    $('diario-lista').innerHTML = eventos.map((ev) => {
      const extra = ev.detail && nomes[ev.detail] ? ` (${nomes[ev.detail]})` : '';
      return `<li><span>${EVENTO[ev.type] || ev.type}${extra}</span><time>há ${formatarDuracao((agora - ev.at) / 60000)}</time></li>`;
    }).join('');
  } catch { /* diário é opcional */ }
}

async function apagarPet() {
  if (!confirm('Tem certeza? Seu pet atual será apagado para sempre.')) return;
  try {
    await Api.apagarPet();
    estado.pet = null;
    $('a-nome').value = '';
    mostrar('adocao');
  } catch (err) {
    if (err.status === 401) return sessaoExpirou();
    if (err.status === 404) return mostrar('adocao');
    aviso(err.message, true);
  }
}

// ---------- ligações ----------
function ligar() {
  $('m-jogar').addEventListener('click', jogar);
  $('m-config').addEventListener('click', () => { Som.tocar('clique'); montarConfig(); mostrar('config'); });
  $('m-creditos').addEventListener('click', () => { Som.tocar('clique'); mostrar('creditos'); });
  $('c-voltar').addEventListener('click', () => mostrar(estado.anterior));
  $('cr-voltar').addEventListener('click', () => mostrar(estado.anterior));
  $('j-config').addEventListener('click', () => { montarConfig(); mostrar('config'); });
  $('j-menu').addEventListener('click', () => mostrar('menu'));

  for (const id of ['c-som', 'c-reduzir', 'c-controles']) $(id).addEventListener('change', salvarPreferencias);
  $('c-sair').addEventListener('click', sairDaConta);
  $('c-apagar').addEventListener('click', apagarPet);

  $('perfil').addEventListener('click', (e) => { e.stopPropagation(); alternarPerfil(); });
  $('btn-sair').addEventListener('click', sairDaConta);
  document.addEventListener('click', (e) => { if (!e.target.closest('#perfil-area')) fecharPerfil(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharPerfil(); });

  $('aba-entrar').addEventListener('click', () => definirModoLogin('entrar'));
  $('aba-criar').addEventListener('click', () => definirModoLogin('criar'));
  $('form-login').addEventListener('submit', enviarLogin);
  $('l-voltar').addEventListener('click', () => mostrar('menu'));
  $('l-olho').addEventListener('click', () => {
    const mostrarSenha = $('l-senha').type === 'password';
    $('l-senha').type = mostrarSenha ? 'text' : 'password';
    $('l-olho').setAttribute('aria-pressed', String(mostrarSenha));
    $('l-olho').setAttribute('aria-label', mostrarSenha ? 'Esconder senha' : 'Mostrar senha');
  });

  $('form-adocao').addEventListener('submit', adotar);
  $('b-alimentar').addEventListener('click', alimentar);
  $('b-brincar').addEventListener('click', brincar);
  $('b-dormir').addEventListener('click', dormirOuAcordar);

  // Botões de direção (celular): enquanto o dedo estiver apertando, o pet anda.
  for (const botao of $('dpad').querySelectorAll('button')) {
    const dir = DIRECOES[botao.dataset.d];
    const soltar = () => { if (estado.mundo) estado.mundo.dpad = { x: 0, y: 0 }; botao.classList.remove('apertado'); };
    botao.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!estado.mundo || estado.mundo.dormindo) return;
      estado.mundo.dpad = { ...dir };
      botao.classList.add('apertado');
    });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) botao.addEventListener(ev, soltar);
    botao.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  setInterval(() => atualizarDoServidor(), CONFIG.POLL_MS);
  setInterval(desenharRefeicao, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizarDoServidor(); });
}

function desenharMenu() {
  $('mascote').innerHTML = PetArt.build('gatinho', 'happy');
  $('mascote').className = 'mascote mood-happy';
  $('creditos-lista').innerHTML = CONFIG.CREDITOS.map((c) => `<div><dt>${c.papel}</dt><dd>${c.nome}</dd></div>`).join('');
}

// Som "comer" usa o conjunto de notas já existente
Som.comer = () => Som.tocar('comer');

aplicarPreferencias();
desenharMenu();
montarEspecies();
ligar();
mostrar('menu');
