# Publicar: GitHub + Vercel + Neon

Um único repositório no GitHub, dois projetos na Vercel (um para cada pasta).

## 1. GitHub
1. Crie uma conta em github.com e clique em **New repository** (nome: `tama-online`, deixe **sem** README). Pode ser privado.
2. Na raiz do projeto (pasta com `nucleo` e `vitrine`), no terminal:
```
git init
git add .
git commit -m "Tama Online"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/tama-online.git
git push -u origin main
```
3. Confira no GitHub que o arquivo `.env` NÃO apareceu (ele está no `.gitignore`).

## 2. Banco (Neon) — já pronto
Rode uma vez `npm run banco:criar` no seu PC. As tabelas ficam no Neon e servem para o site publicado.
Na Vercel use a string **Pooled connection** (host com `-pooler`), que aguenta melhor várias requisições.

## 3. Back-end na Vercel
1. vercel.com → entre com o GitHub → **Add New → Project** → escolha `tama-online`.
2. **Root Directory**: `nucleo`. Framework: Other.
3. **Environment Variables**:
   - `DATABASE_URL` = string do Neon (pooled, `sslmode=verify-full`)
   - `TIME_SCALE` = `1`
   - `CORS_ORIGIN` = (por enquanto vazio; preenche no passo 5)
4. **Deploy**. Teste abrindo `https://SEU-NUCLEO.vercel.app/api/health` → deve mostrar `{"ok":true,...}`.

## 4. Front-end na Vercel
1. Edite `vitrine/pecas/ajustes.js`: `API_BASE: 'https://SEU-NUCLEO.vercel.app'` (sem barra no fim).
2. `git add . && git commit -m "API do site" && git push`
3. Vercel → **Add New → Project** → o mesmo repositório → **Root Directory**: `vitrine` → Deploy.

## 5. Ligar os dois (CORS)
No projeto do back-end: Settings → Environment Variables → `CORS_ORIGIN` = `https://SEU-SITE.vercel.app` (sem barra no fim) → **Redeploy**.
Pronto: abra o endereço do site e jogue de qualquer aparelho.

## Problemas comuns
- "Sem conexão" no site: `API_BASE` errado ou `CORS_ORIGIN` ainda vazio/errado (faça Redeploy depois de mudar variável).
- `/api/health` dá erro: confira `DATABASE_URL` na Vercel.
- Mudou o código? `git push` e a Vercel publica sozinha.
- Limite de tentativas de login é por instância na Vercel (proteção básica).
