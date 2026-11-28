// Desenho dos pets em SVG. Funciona no navegador (window.PetArt) e no Node (scripts/export-svgs.js).
// Cada combinação espécie x humor gera um SVG 200x200. As animações ficam no CSS (classes .pet-body, .eyes, etc.).

  const INK = '#26331F';
  const BLUSH = '#FF8FA3';

  const PALETTE = {
    gotinha: { body: '#5FD0C0', shade: '#38AFA0', belly: '#CFF5EC', label: 'Gotinha' },
    gatinho: { body: '#FFB55E', shade: '#E78C34', belly: '#FFE8C8', label: 'Gatinho' },
    dino:    { body: '#A98BFF', shade: '#7E60E6', belly: '#E6DCFF', label: 'Dino' },
  };

  const MOODS = ['happy', 'neutral', 'hungry', 'sleepy', 'sad', 'sleeping', 'eating', 'playing'];

  const stroke = (d, w = 5) =>
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (cx, cy, r = 7) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${INK}"/><circle cx="${cx - r * 0.35}" cy="${cy - r * 0.38}" r="${r * 0.34}" fill="#fff"/>`;

  function behind(species, c) {
    const feet = `<ellipse cx="72" cy="176" rx="17" ry="9" fill="${c.shade}"/><ellipse cx="128" cy="176" rx="17" ry="9" fill="${c.shade}"/>`;
    if (species === 'gotinha') {
      return `${feet}<path d="M100 34 C94 54 84 62 84 78 L116 78 C116 62 106 54 100 34Z" fill="${c.body}"/>`;
    }
    if (species === 'gatinho') {
      return `${feet}
        <path d="M156 148 C192 146 196 104 172 92" fill="none" stroke="${c.shade}" stroke-width="13" stroke-linecap="round"/>
        <path d="M50 92 L54 40 L92 68Z" fill="${c.body}"/><path d="M150 92 L146 40 L108 68Z" fill="${c.body}"/>
        <path d="M60 78 L61 54 L80 68Z" fill="${BLUSH}" opacity=".6"/><path d="M140 78 L139 54 L120 68Z" fill="${BLUSH}" opacity=".6"/>`;
    }
    // dino
    return `${feet}
      <path d="M150 150 Q196 164 192 128 Q172 144 148 132Z" fill="${c.shade}"/>
      <path d="M66 74 L76 44 L90 68Z" fill="${c.shade}"/><path d="M92 66 L102 34 L114 66Z" fill="${c.shade}"/><path d="M116 68 L128 44 L136 76Z" fill="${c.shade}"/>`;
  }

  function front(species) {
    if (species !== 'gatinho') return '';
    const w = (d) => `<path d="${d}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".55"/>`;
    return w('M52 128 L30 122') + w('M52 136 L30 140') + w('M148 128 L170 122') + w('M148 136 L170 140');
  }

  function eyes(mood) {
    const L = 78, R = 122, Y = 112;
    switch (mood) {
      case 'happy':
      case 'eating':
      case 'playing':
        return stroke(`M${L - 10} ${Y + 3} Q${L} ${Y - 12} ${L + 10} ${Y + 3}`) + stroke(`M${R - 10} ${Y + 3} Q${R} ${Y - 12} ${R + 10} ${Y + 3}`);
      case 'sleeping':
        return stroke(`M${L - 10} ${Y} Q${L} ${Y + 9} ${L + 10} ${Y}`) + stroke(`M${R - 10} ${Y} Q${R} ${Y + 9} ${R + 10} ${Y}`);
      case 'sleepy':
        return `${dot(L, Y)}${dot(R, Y)}
          <rect x="${L - 10}" y="${Y - 10}" width="20" height="11" fill="__BODY__"/><rect x="${R - 10}" y="${Y - 10}" width="20" height="11" fill="__BODY__"/>
          ${stroke(`M${L - 9} ${Y + 1} H${L + 9}`, 4)}${stroke(`M${R - 9} ${Y + 1} H${R + 9}`, 4)}`;
      case 'sad':
        return `${dot(L, Y + 2)}${dot(R, Y + 2)}${stroke(`M${L - 10} ${Y - 8} L${L + 10} ${Y - 16}`, 4)}${stroke(`M${R - 10} ${Y - 16} L${R + 10} ${Y - 8}`, 4)}`;
      case 'hungry':
        return `${dot(L, Y, 8.5)}${dot(R, Y, 8.5)}`;
      default:
        return `${dot(L, Y)}${dot(R, Y)}`;
    }
  }

  function mouth(mood) {
    switch (mood) {
      case 'happy':
      case 'playing':
        return `<path d="M86 126 Q100 150 114 126Z" fill="#7A2E3A"/><ellipse cx="100" cy="138" rx="7" ry="4" fill="${BLUSH}"/>`;
      case 'eating':
        return `<ellipse class="chew" cx="100" cy="134" rx="9" ry="8" fill="#7A2E3A"/>`;
      case 'hungry':
        return `<ellipse cx="100" cy="135" rx="7" ry="9" fill="#7A2E3A"/>`;
      case 'sleepy':
        return `<ellipse cx="100" cy="136" rx="6" ry="8" fill="#7A2E3A" opacity=".85"/>`;
      case 'sad':
        return stroke('M89 140 Q100 128 111 140', 4.5);
      case 'sleeping':
        return stroke('M94 132 Q100 137 106 132', 4);
      default:
        return stroke('M91 131 Q100 140 109 131', 4.5);
    }
  }

  function extras(mood, opts = {}) {
    const t = (cls, x, y, size, txt) =>
      `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" font-family="Silkscreen, monospace" font-weight="700" fill="${INK}">${txt}</text>`;
    switch (mood) {
      case 'sleeping':
        return t('zzz z1', 150, 76, 22, 'Z') + t('zzz z2', 166, 54, 16, 'z') + t('zzz z3', 178, 36, 12, 'z');
      case 'sad':
        return `<path class="tear" d="M70 128 C66 136 66 142 71 142 C76 142 76 136 70 128Z" fill="#8ED0FF"/>`;
      case 'hungry':
        return `<g class="thought"><circle cx="160" cy="62" r="22" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="138" cy="86" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
          <text x="160" y="70" font-size="22" text-anchor="middle">🍙</text></g>`;
      case 'sleepy':
        return t('zzz z1', 150, 76, 18, 'z');
      case 'eating':
        return `<g class="crumbs"><circle class="c1" cx="82" cy="152" r="3" fill="#F2C57C"/><circle class="c2" cx="118" cy="150" r="3" fill="#F2C57C"/><circle class="c3" cx="100" cy="158" r="2.5" fill="#F2C57C"/></g>
          <text class="food" x="100" y="168" font-size="26" text-anchor="middle">${opts.food || '🍙'}</text>`;
      case 'playing':
        return `<g class="ball"><circle cx="164" cy="160" r="14" fill="#F4B21F" stroke="${INK}" stroke-width="2.5"/><path d="M152 156 Q164 166 176 156" stroke="${INK}" stroke-width="2.5" fill="none"/></g>
          <path class="sparkle s1" d="M36 70 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#F4B21F"/>
          <path class="sparkle s2" d="M168 58 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#F4B21F"/>`;
      case 'happy':
        return `<path class="sparkle s2" d="M168 66 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#F4B21F"/>`;
      default:
        return '';
    }
  }

  /**
   * @param {'gotinha'|'gatinho'|'dino'} species
   * @param {string} mood  um de MOODS
   * @param {{standalone?: boolean}} [opts] standalone = adiciona xmlns/width/height (para exportar arquivo .svg)
   */
  function build(species, mood, opts = {}) {
    const c = PALETTE[species] || PALETTE.gotinha;
    const m = MOODS.includes(mood) ? mood : 'neutral';
    const attrs = opts.standalone
      ? ' xmlns="http://www.w3.org/2000/svg" width="200" height="200"'
      : ' role="img" aria-label="' + c.label + ' - ' + m + '"';
    const face = eyes(m).replace(/__BODY__/g, c.body);
    return `<svg viewBox="0 0 200 200"${attrs}>
  <ellipse class="shadow" cx="100" cy="188" rx="62" ry="7" fill="${INK}" opacity=".16"/>
  <g class="pet-body">
    ${behind(species, c)}
    <ellipse cx="100" cy="118" rx="64" ry="56" fill="${c.body}"/>
    <ellipse cx="100" cy="142" rx="36" ry="26" fill="${c.belly}" opacity=".8"/>
    <circle cx="60" cy="130" r="9" fill="${BLUSH}" opacity=".5"/><circle cx="140" cy="130" r="9" fill="${BLUSH}" opacity=".5"/>
    <g class="eyes">${face}</g>
    <g class="mouth">${mouth(m)}</g>
    ${front(species)}
  </g>
  <g class="extras">${extras(m, opts)}</g>
</svg>`;
  }

export const PetArt = { build, MOODS, SPECIES: Object.keys(PALETTE), PALETTE };
