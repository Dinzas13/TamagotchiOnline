// Os três cômodos: desenho (SVG) e "mapa" (onde se anda e onde ficam os móveis).
// Coordenadas lógicas: cenário de 400 x 320, escalado para qualquer tela.
export const LARGURA = 400;
export const ALTURA = 320;
export const ORDEM = ['quarto', 'cozinha', 'parque'];

const abrir = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" preserveAspectRatio="none" role="img" aria-label="';

const svgQuarto = `${abrir}Quarto">
  <defs><pattern id="q-listras" width="40" height="10" patternUnits="userSpaceOnUse"><rect width="20" height="10" fill="#E3D7FF"/></pattern></defs>
  <rect width="400" height="160" fill="#EFE7FF"/><rect width="400" height="150" fill="url(#q-listras)" opacity=".7"/>
  <rect y="150" width="400" height="12" fill="#B79DE8"/><rect y="162" width="400" height="158" fill="#E9C99B"/>
  <g stroke="#D4AE78" stroke-width="2"><path d="M0 196H400M0 234H400M0 276H400"/><path d="M90 162V196M250 162V196M330 162V196M50 196V234M170 196V234M310 196V234M120 234V276M280 234V276M60 276V320M200 276V320M340 276V320"/></g>
  <rect x="120" y="38" width="64" height="48" rx="4" fill="#fff" stroke="#B79DE8" stroke-width="4"/><path d="M128 78l16-20 14 14 10-8 12 14z" fill="#8ED1A6"/><circle cx="168" cy="52" r="6" fill="#FFD76A"/>
  <rect x="246" y="26" width="96" height="84" rx="6" fill="#fff"/><rect x="254" y="34" width="80" height="68" rx="3" fill="#BFE3FF"/><circle cx="314" cy="56" r="11" fill="#FFE27A"/>
  <path d="M262 92q10-14 24-6 8-10 22 0v10h-46z" fill="#fff" opacity=".9"/><path d="M294 34v68M254 68h80" stroke="#fff" stroke-width="4"/>
  <path d="M238 22h16v96h-16zM334 22h16v96h-16z" fill="#F7A8C4"/>
  <ellipse cx="270" cy="272" rx="92" ry="22" fill="#F7B2C9"/><ellipse cx="270" cy="272" rx="66" ry="15" fill="#FBD0DF"/>
  <rect x="20" y="130" width="16" height="92" rx="5" fill="#8A5A3C"/><rect x="30" y="188" width="158" height="18" rx="4" fill="#A56C46"/>
  <rect x="36" y="162" width="148" height="30" rx="9" fill="#fff" stroke="#E4DAF7" stroke-width="2"/>
  <rect x="34" y="206" width="10" height="14" fill="#8A5A3C"/><rect x="174" y="206" width="10" height="14" fill="#8A5A3C"/>
  <ellipse cx="62" cy="160" rx="24" ry="11" fill="#FFE3EC" stroke="#F3BFD0" stroke-width="2"/>
  <rect x="202" y="178" width="38" height="40" rx="4" fill="#B9855C"/><rect x="206" y="190" width="30" height="3" fill="#946A46"/>
  <rect x="218" y="160" width="6" height="18" fill="#7A5A3C"/><path d="M205 162L212 140H230L237 162Z" fill="#FFD76A"/>
  <path d="M342 192h28l-4 26h-20z" fill="#C46A4A"/><g fill="#4DB26B"><ellipse cx="353" cy="178" rx="8" ry="16" transform="rotate(-20 353 178)"/><ellipse cx="367" cy="180" rx="8" ry="15" transform="rotate(20 367 180)"/><ellipse cx="360" cy="172" rx="7" ry="16"/></g>
  <rect x="378" y="64" width="22" height="150" fill="#C99A68"/><rect x="382" y="72" width="18" height="136" fill="#B98B58"/><circle cx="386" cy="142" r="3" fill="#FFD76A"/>
</svg>`;

const cobertorQuarto = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" preserveAspectRatio="none" aria-hidden="true">
  <path d="M98 160Q130 150 184 158L186 196L94 196Z" fill="#7C6CF0"/><path d="M98 160Q130 150 184 158" fill="none" stroke="#9A8DF7" stroke-width="4"/>
  <path d="M110 166V194M130 164V194M150 163V194M170 163V194" stroke="#6557DD" stroke-width="3"/>
</svg>`;

const svgCozinha = `${abrir}Cozinha">
  <defs><pattern id="c-piso" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#CFE3F5"/><rect width="20" height="20" fill="#DDECF9"/><rect x="20" y="20" width="20" height="20" fill="#DDECF9"/></pattern></defs>
  <rect width="400" height="170" fill="#FFF1CF"/>
  <path d="M0 40H400M0 80H400M0 120H400M40 0V170M80 0V170M120 0V170M160 0V170M200 0V170M240 0V170M280 0V170M320 0V170M360 0V170" stroke="#F0DAA3" stroke-width="2"/>
  <rect y="170" width="400" height="150" fill="url(#c-piso)"/><rect y="164" width="400" height="8" fill="#A8C4DE"/>
  <path d="M200 0V22" stroke="#7A5A3C" stroke-width="3"/><path d="M178 40L188 22H212L222 40Z" fill="#FF9F6B"/>
  <rect x="160" y="52" width="84" height="64" rx="6" fill="#fff"/><rect x="167" y="59" width="70" height="50" fill="#CFEBFF"/><path d="M202 59v50M167 84h70" stroke="#fff" stroke-width="4"/>
  <rect x="166" y="108" width="14" height="12" fill="#C46A4A"/><rect x="190" y="108" width="14" height="12" fill="#C46A4A"/><g fill="#4DB26B"><circle cx="173" cy="102" r="7"/><circle cx="197" cy="100" r="8"/></g>
  <rect x="30" y="98" width="112" height="76" fill="#6C9BE0"/><rect x="26" y="88" width="120" height="12" rx="3" fill="#EEF3FA"/>
  <path d="M60 104v66M86 104v66M112 104v66" stroke="#4F7FC9" stroke-width="3"/><g fill="#EEF3FA"><circle cx="72" cy="136" r="3"/><circle cx="100" cy="136" r="3"/></g>
  <rect x="40" y="66" width="38" height="24" rx="5" fill="#9AA6B5"/><rect x="36" y="64" width="46" height="5" rx="2" fill="#B8C1CD"/><path d="M52 58q-5-8 0-14M64 58q-5-8 0-14" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>
  <ellipse cx="108" cy="86" rx="11" ry="4" fill="#4A5260"/>
  <rect x="304" y="22" width="62" height="152" rx="8" fill="#EAF1F8" stroke="#C5D3E2" stroke-width="3"/><path d="M304 82H366" stroke="#C5D3E2" stroke-width="3"/>
  <rect x="312" y="44" width="5" height="26" rx="2" fill="#9AB0C6"/><rect x="312" y="96" width="5" height="40" rx="2" fill="#9AB0C6"/>
  <rect x="318" y="34" width="14" height="14" fill="#FFD76A" transform="rotate(8 325 41)"/><rect x="336" y="40" width="14" height="14" fill="#F7A8C4" transform="rotate(-6 343 47)"/>
  <rect x="176" y="148" width="48" height="86" rx="9" fill="#C98B5B"/><g stroke="#A8693F" stroke-width="3"><path d="M188 154V226M200 154V226M212 154V226"/></g>
  <rect x="170" y="226" width="60" height="12" rx="5" fill="#B77744"/><rect x="174" y="238" width="8" height="26" fill="#9B6238"/><rect x="218" y="238" width="8" height="26" fill="#9B6238"/>
</svg>`;

const svgParque = `${abrir}Parque">
  <defs><linearGradient id="p-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9DDFF"/><stop offset="1" stop-color="#E6F6FF"/></linearGradient></defs>
  <rect width="400" height="150" fill="url(#p-ceu)"/><circle cx="52" cy="44" r="22" fill="#FFE27A"/>
  <g fill="#fff"><ellipse cx="170" cy="46" rx="30" ry="12"/><ellipse cx="192" cy="40" rx="22" ry="12"/><ellipse cx="290" cy="70" rx="26" ry="10"/><ellipse cx="308" cy="64" rx="18" ry="10"/></g>
  <path d="M0 128Q70 96 140 124T290 118T400 122V156H0Z" fill="#9ED8A4"/>
  <rect y="140" width="400" height="180" fill="#7BC96F"/>
  <g fill="#6FBE63"><rect y="190" width="400" height="22"/><rect y="250" width="400" height="26"/></g>
  <path d="M120 320Q170 250 250 230T400 214V240Q300 250 250 270T190 320Z" fill="#E8CFA1" opacity=".85"/>
  <g stroke="#6B4A30" stroke-width="6" stroke-linecap="round" fill="none"><path d="M44 170L58 68M126 170L112 68M52 68H118"/><path d="M82 70V132M92 70V132" stroke-width="2.5"/></g>
  <rect x="74" y="130" width="26" height="6" rx="3" fill="#E85D75"/>
  <rect x="320" y="92" width="18" height="84" rx="4" fill="#8A5A3C"/><g fill="#3FA45B"><circle cx="329" cy="70" r="42"/><circle cx="298" cy="90" r="28"/><circle cx="360" cy="90" r="28"/></g><g fill="#4DBB6B"><circle cx="318" cy="58" r="16"/><circle cx="346" cy="76" r="12"/></g><circle cx="312" cy="82" r="5" fill="#E85D75"/><circle cx="344" cy="96" r="5" fill="#E85D75"/>
  <g><circle cx="170" cy="300" r="4" fill="#fff"/><circle cx="176" cy="296" r="4" fill="#FFD76A"/><circle cx="60" cy="290" r="4" fill="#fff"/><circle cx="66" cy="286" r="4" fill="#F7A8C4"/><circle cx="360" cy="296" r="4" fill="#fff"/><circle cx="366" cy="292" r="4" fill="#FFD76A"/></g>
</svg>`;

export const COMODOS = {
  quarto: {
    nome: 'Quarto', icone: '🛏️', svg: svgQuarto, cobertor: cobertorQuarto,
    piso: { x0: 30, x1: 372, y0: 178, y1: 306 },
    esq: null, dir: 'cozinha', inicio: { x: 270, y: 250 },
    zonas: [{ tipo: 'cama', x0: 30, x1: 186, y0: 178, y1: 240 }],
    cama: { deitado: { x: 98, y: 172 }, saida: { x: 214, y: 250 }, alvo: { x: 108, y: 210 } },
  },
  cozinha: {
    nome: 'Cozinha', icone: '🍽️', svg: svgCozinha,
    piso: { x0: 30, x1: 372, y0: 192, y1: 306 },
    esq: 'quarto', dir: 'parque', inicio: { x: 120, y: 260 },
    zonas: [{ tipo: 'cadeira', x0: 184, x1: 216, y0: 216, y1: 246 }],
    cadeira: { sentado: { x: 200, y: 240 }, saida: { x: 200, y: 276 }, alvo: { x: 200, y: 232 } },
  },
  parque: {
    nome: 'Parque', icone: '🌳', svg: svgParque,
    piso: { x0: 28, x1: 372, y0: 165, y1: 306 },
    esq: 'cozinha', dir: null, inicio: { x: 150, y: 250 },
    zonas: [], bola: { x: 250, y: 245 },
  },
};
