# Escopo — Tama Online

## Objetivo
Bichinho virtual online: o jogador cria conta (e-mail + senha), adota um bichinho e cuida dele em 3 cômodos. O progresso fica na nuvem e vale em qualquer dispositivo. O tempo passa de verdade: o servidor calcula quanto tempo real se passou desde a última atualização.

## Funcionalidades
1. **Menu inicial**: Jogar, Configurações, Créditos. Chip de perfil no canto com "Sair da conta".
2. **Conta**: cadastro e login por e-mail/senha; sessão guardada no aparelho (só loga uma vez por dispositivo até sair).
3. **Adoção**: escolher espécie (gotinha, gatinho, dino) e nome. Um bichinho por conta.
4. **Cômodos** (setas/WASD, portas, D-pad no celular, toque):
   - Quarto: o bichinho deita na cama e dorme de olhos fechados.
   - Cozinha: senta na cadeira; 3 comidas (maçã, refeição, bolo) aparecem na mesa.
   - Parque: anda e brinca com a bola.
5. **Barras**: fome, sono e humor; 8 humores com animação própria.
6. **Tempo real (back-end)**: ao consultar/agir, calcula minutos desde `atualizadoEm` (simulação por minuto, máx. 3 dias) e grava. `TIME_SCALE` acelera para testes.
7. **Diário** de eventos; Configurações (som, reduzir movimento, controles na tela, sair, apagar bichinho).
8. **Responsivo**: celular (retrato e deitado) e PC, centralizado.

## Arquitetura
Navegador (`vitrine/`) → Express (`src/`) → rotas → controller → service → repository → Drizzle → Neon (Postgres).

## API (JSON em inglês)
| Método | Rota | Descrição |
|---|---|---|
| POST | /api/auth/cadastro | cria conta e sessão |
| POST | /api/auth/login | entra |
| GET | /api/auth/eu | dados da sessão |
| POST | /api/auth/logout | encerra sessão do aparelho |
| POST | /api/pets | adota (name, species) |
| GET | /api/pets/me | estado atualizado |
| POST | /api/pets/me/feed `{food}` / play / sleep / wake | ações |
| GET | /api/pets/me/events | diário |
| DELETE | /api/pets/me | apaga |

## Banco (Drizzle)
`usuarios` (email único, senha scrypt+sal), `sessoes` (hash SHA-256 do token, expira), `bichinhos` (1 por usuário; fome, sono, humor, dormindo, datas em ms), `eventos` (diário, `detalhe`).

## Segurança
Senhas com scrypt, token aleatório (só o hash é salvo), mensagem única para login inválido, rate limit em login/cadastro, transação com trava de linha.

## Fora do escopo
Multiplayer, loja, recuperação de senha por e-mail, arquivo .fig (veja FIGMA.md).

## Testes
`npm test` (30 testes: regras, senhas, autenticação, bichinhos).
