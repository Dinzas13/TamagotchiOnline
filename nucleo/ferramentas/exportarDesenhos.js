// Gera um .svg para cada espécie x humor em prancheta/desenhos/ (para arrastar ao Figma).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PetArt } from '../../vitrine/pecas/desenhos.js';

const saida = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'prancheta', 'desenhos');
fs.mkdirSync(saida, { recursive: true });
let total = 0;
for (const especie of PetArt.SPECIES) {
  for (const humor of PetArt.MOODS) {
    fs.writeFileSync(path.join(saida, `pet-${especie}-${humor}.svg`), PetArt.build(especie, humor, { standalone: true }));
    total++;
  }
}
console.log(`${total} SVGs gerados em prancheta/desenhos/`);
