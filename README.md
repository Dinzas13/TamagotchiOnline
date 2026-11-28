# Tama Online 🐾

Bichinho virtual online: login com e-mail e senha, progresso salvo na nuvem (Neon), 3 cômodos e tempo real calculado pelo servidor.

## Duas partes
| Pasta | O que é | Tecnologias |
|---|---|---|
| `vitrine/` | **Front-end** (o jogo no navegador) | HTML, CSS, JavaScript puro |
| `nucleo/`  | **Back-end** (API + banco) | Node, Express, Drizzle ORM, Neon |

Elas conversam por HTTP (`/api/...`). Outras pastas: `caderno/` (escopo e guia do Figma), `prancheta/` (desenhos SVG e tokens).

## Rodar no seu PC
```
cd nucleo
npm install
copy .env.example .env      (edite o .env e cole a DATABASE_URL do Neon)
npm run banco:criar
npm start
```
Abra http://localhost:3000. Aqui o servidor entrega o site e a API juntos, nada para configurar.
Testes: `npm test` dentro de `nucleo/`.

## Publicar (GitHub + Vercel + Neon)
Veja o passo a passo em `caderno/PUBLICAR.md`.

## Controles
PC: setas/WASD, Espaço = ação do cômodo. Celular: direcional na tela ou toque no cenário.
Créditos: `vitrine/pecas/ajustes.js`. Testar a API: `requests.http` (extensão REST Client).
