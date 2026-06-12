# VendeZap

Aplicativo para pequenos empreendedores criarem uma loja online simples e receberem pedidos pelo WhatsApp.

## Estrutura

```
vendezap/
├── backend/   # API Node.js + Express + PostgreSQL
└── frontend/  # React + Vite + Tailwind CSS
```

## Pré-requisitos

- Node.js 18+
- PostgreSQL instalado e em execução (ou um banco gerenciado, ex: Railway/Supabase)

## 1. Configurar o banco de dados

Crie um banco PostgreSQL (ex: `vendezap`) e execute o script de schema:

```bash
psql -U seu_usuario -d vendezap -f backend/schema.sql
```

## 2. Backend

```bash
cd backend
cp .env.example .env
# edite o .env com sua DATABASE_URL e um JWT_SECRET próprio
npm install
npm run dev
```

O servidor sobe em `http://localhost:5000`.

### Scripts disponíveis (backend)

| Comando       | Descrição                          |
|---------------|-------------------------------------|
| `npm run dev` | Inicia com nodemon (recarrega ao salvar) |
| `npm start`   | Inicia em modo produção             |

## 3. Frontend

Em outro terminal:

```bash
cd frontend
cp .env.example .env
# por padrão VITE_API_URL=http://localhost:5000
npm install
npm run dev
```

O frontend sobe em `http://localhost:5173`.

### Scripts disponíveis (frontend)

| Comando         | Descrição                  |
|-----------------|------------------------------|
| `npm run dev`   | Servidor de desenvolvimento  |
| `npm run build` | Build de produção (`dist/`)  |
| `npm run preview` | Pré-visualiza o build       |

## 4. Uso

1. Acesse `http://localhost:5173/register` e crie uma conta.
2. Configure sua loja (nome, slug, WhatsApp, cor, logo).
3. Cadastre produtos com foto e preço.
4. Acesse `http://localhost:5173/loja/SEU-SLUG` para ver a página pública da loja.
5. Clique em "Pedir pelo WhatsApp" para testar o redirecionamento.

## Variáveis de ambiente

**backend/.env**
```
DATABASE_URL=postgres://usuario:senha@localhost:5432/vendezap
JWT_SECRET=uma_chave_secreta_forte
PORT=5000
```

**frontend/.env**
```
VITE_API_URL=http://localhost:5000
```

## Deploy sugerido

- **Backend**: Railway ou Render (Node + PostgreSQL)
- **Frontend**: Vercel ou Netlify (build com `npm run build`, publicar pasta `dist/`)

Lembre-se de ajustar `VITE_API_URL` no frontend para a URL pública do backend em produção, e configurar CORS no backend se necessário.
