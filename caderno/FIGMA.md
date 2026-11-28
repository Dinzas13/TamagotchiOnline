# Guia para montar no Figma
Não é possível gerar arquivos .fig automaticamente; use este guia.

1. Crie um arquivo "Tama Online" e importe os SVGs de `prancheta/desenhos/` (3 espécies × 8 humores).
2. Crie Variables/Styles a partir de `prancheta/tokens.json` (cores, tipografia, espaçamento).
3. Frames: Mobile 390×844, Mobile deitado 844×390, Desktop 1366×768.
4. Telas: Menu · Login/Cadastro · Adoção · Jogo (Quarto, Cozinha, Parque) · Configurações · Créditos.
5. Componentes: barra de status (3 estados), botão primário/secundário, chip de perfil, D-pad, cartão de comida, balão de fala.
6. Prototype: Menu → Jogar → Jogo; setas/portas = Smart Animate entre cômodos.
7. Cena: 400×320 lógico; cama deitada em (98,172); mesa com 3 pratos na cozinha.
