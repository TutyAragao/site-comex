# WCA Connect

Plataforma SaaS de **comércio exterior e logística internacional** da World Cargo Agency — CRM, TMS, Portal do Cliente, Financeiro, Gestão Documental, BI e IA em um único produto.

> Status: **Fase 1 — Infraestrutura** ✅ · Próxima: Fase 2 — Autenticação. Roadmap completo em [`docs/02-roadmap.md`](docs/02-roadmap.md).

## Stack

| Camada | Tecnologias |
| --- | --- |
| Frontend | Next.js 15 · React 19 · TypeScript · TailwindCSS 4 · Design System próprio (`@wca/ui`) |
| Backend | NestJS 11 · Prisma 6 · PostgreSQL 16 · Redis 7 · Swagger · Rate limit · Helmet |
| Infra | pnpm workspaces · Turborepo · Docker Compose · GitHub Actions |

## Estrutura do monorepo

```
apps/
  frontend/    # Next.js (App Router)
  backend/     # NestJS API (REST, /api/v1, Swagger em /docs)
packages/
  ui/          # Design System (componentes React + design tokens)
  hooks/       # React hooks compartilhados
  types/       # Contratos e enums de domínio (fonte única frontend/backend)
  utils/       # Funções puras (formatação, paginação)
  config/      # tsconfig e ESLint compartilhados
prisma/        # schema.prisma + migrations (fonte única do banco)
docs/          # Arquitetura, roadmap, banco de dados
scripts/       # Automação de desenvolvimento
```

## Como rodar

Pré-requisitos: Node 22+, pnpm 10+, Docker.

```bash
# 1. Instalar dependências
pnpm install

# 2. Subir PostgreSQL e Redis
pnpm infra:up

# 3. Configurar ambiente
cp .env.example .env
cp .env.example apps/backend/.env

# 4. Gerar Prisma Client e aplicar migrations
pnpm db:generate
pnpm db:migrate

# 5. Subir tudo em modo dev (frontend :3000, backend :3001)
pnpm dev
```

- Frontend: http://localhost:3000
- API: http://localhost:3001/api/v1/health
- Swagger: http://localhost:3001/docs

## Qualidade

```bash
pnpm lint        # ESLint em todos os workspaces
pnpm typecheck   # TypeScript strict em todos os workspaces
pnpm test        # Testes unitários (Jest no backend, Vitest nos packages)
pnpm build       # Build de produção orquestrado pelo Turborepo
```

O CI (GitHub Actions) executa exatamente esses passos em todo push/PR.

## Documentação

- [`docs/01-architecture.md`](docs/01-architecture.md) — visão de arquitetura e decisões
- [`docs/02-roadmap.md`](docs/02-roadmap.md) — fases do produto
- [`docs/03-database.md`](docs/03-database.md) — convenções de banco e ERD
