# WCA Connect — Arquitetura

## Visão geral

O WCA Connect é um SaaS multi-tenant de comércio exterior. A arquitetura foi desenhada para suportar milhares de empresas simultaneamente, com módulos independentes que evoluem por fases.

```
┌─────────────────────────────────────────────────────────────┐
│                        Usuários                              │
│   Equipe WCA (admin/ops/vendas/financeiro) · Clientes        │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS
┌──────────────────────────▼──────────────────────────────────┐
│  apps/frontend — Next.js 15 (Vercel)                         │
│  App Router · Design System @wca/ui · Dark mode · PWA (F7+)  │
└──────────────────────────┬──────────────────────────────────┘
                           │ REST /api/v1 (JWT a partir da F2)
┌──────────────────────────▼──────────────────────────────────┐
│  apps/backend — NestJS 11 (Railway)                          │
│  Guards → Interceptors → Pipes → Controllers                 │
│  → Services (regras de negócio) → Repositories (Prisma)      │
│  Swagger /docs · Helmet · Throttler · Auditoria              │
└──────────┬──────────────────────────────┬───────────────────┘
           │                              │
┌──────────▼──────────┐        ┌──────────▼──────────┐
│  PostgreSQL 16      │        │  Redis 7             │
│  Prisma migrations  │        │  cache · rate limit  │
│  soft delete · audit│        │  filas (futuro)      │
└─────────────────────┘        └─────────────────────┘
           │
┌──────────▼──────────┐
│  Supabase Storage   │  (documentos — Fase 5+)
└─────────────────────┘
```

## Decisões de arquitetura (ADRs resumidos)

### ADR-001 — Monorepo com pnpm workspaces + Turborepo
**Contexto:** frontend e backend compartilham contratos (tipos, enums de domínio como Incoterms) e precisam evoluir em sincronia.
**Decisão:** monorepo com `apps/*` e `packages/*`; Turborepo orquestra builds com cache e ordem de dependência.
**Consequência:** um único PR altera contrato + consumidores; CI único garante consistência.

### ADR-002 — Contratos compartilhados em `@wca/types`
**Contexto:** duplicar tipos entre Nest e Next gera drift.
**Decisão:** `@wca/types` é a fonte única de enums de domínio (Incoterm, TransportMode, UserRole) e envelopes de API (`ApiResponse`, `PaginatedResponse`). Backend e frontend importam do mesmo lugar.
**Consequência:** o schema Prisma referencia estes valores; mudanças de contrato quebram o typecheck dos dois lados — de propósito.

### ADR-003 — Packages frontend como fonte TS; packages universais compilados
**Decisão:** `@wca/ui` e `@wca/hooks` (só frontend) são consumidos como fonte via `transpilePackages` do Next — zero build step, DX melhor. `@wca/types` e `@wca/utils` (usados também pelo Nest) são compilados com `tsc` para `dist/`.
**Consequência:** Turborepo resolve a ordem (`^build`); o backend nunca depende de JSX.

### ADR-004 — Envelope de resposta padronizado
**Decisão:** toda resposta segue `{ success, data }` ou `{ success: false, error: { code, message } }`; listas usam `PaginatedResponse` com `meta`.
**Consequência:** o frontend trata erros de forma uniforme; interceptors do Nest aplicarão o envelope globalmente (Fase 2).

### ADR-005 — Config de ambiente validada com Zod
**Decisão:** a API não inicializa com env inválida (`env.validation.ts` roda no bootstrap).
**Consequência:** erros de configuração aparecem no deploy, nunca em runtime silencioso.

### ADR-006 — Auditoria como infraestrutura, não como feature
**Decisão:** `audit_logs` nasce na Fase 1 (schema Prisma), com ação, ator, entidade, snapshot de mudanças, IP e user agent.
**Consequência:** LGPD/compliance desde o primeiro modelo de negócio; os services das fases seguintes gravam auditoria por interceptor.

## Camadas do backend

```
Controller (HTTP, versionamento, Swagger)
  → DTO + ValidationPipe (entrada validada, whitelist estrita)
  → Service (regras de negócio, transações)
  → Repository (Prisma — único ponto de acesso a dados)
```

Regras:
- Controllers não conhecem Prisma; Services não conhecem HTTP.
- Soft delete: nenhuma entidade de negócio é apagada fisicamente (`deletedAt`).
- Toda listagem tem paginação com limites (`MAX_PAGE_SIZE = 100`), busca e ordenação.

## Segurança (baseline da Fase 1)

| Controle | Implementação |
| --- | --- |
| Headers | Helmet |
| Rate limit | @nestjs/throttler — 100 req/min/IP global |
| CORS | Whitelist por env (`CORS_ORIGINS`) |
| Validação de entrada | ValidationPipe global (`whitelist` + `forbidNonWhitelisted`) |
| SQL Injection | Prisma (queries parametrizadas) |
| Config | Zod valida env no bootstrap; segredos nunca commitados |
| Auditoria | Tabela `audit_logs` |

Fase 2 adiciona: JWT + refresh rotation, RBAC por guards, hash Argon2, preparação 2FA, política LGPD de dados pessoais.

## Riscos e melhorias identificadas ao final da Fase 1

1. **Multi-tenancy** — decidir na Fase 2 entre RLS (row-level security) do Postgres ou scoping por `companyId` nos repositories. Recomendação: scoping por repository + testes de isolamento, migrando para RLS quando houver volume.
2. **Dockerfiles de produção** — o compose atual cobre infraestrutura de dev (Postgres/Redis). Imagens das apps (multi-stage com `pnpm deploy`) entram quando o deploy Railway for configurado.
3. **Observabilidade** — logger estruturado (pino) e correlação de request-id devem entrar na Fase 2 junto com a auditoria ativa.
4. **E2E** — Playwright (frontend) e supertest (backend) entram na Fase 2, quando houver fluxo de login para testar.
5. **ESLint do frontend** — regras específicas do Next (`@next/eslint-plugin-next`) a adicionar quando o app tiver rotas reais.
