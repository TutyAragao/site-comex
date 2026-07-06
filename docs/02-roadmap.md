# WCA Connect — Roadmap por fases

Cada fase termina com: validação de arquitetura, lista de riscos, propostas de otimização e documentação atualizada. Nunca se avança com pendências críticas.

## ✅ Fase 1 — Infraestrutura (concluída)

- [x] Monorepo pnpm workspaces + Turborepo
- [x] Backend NestJS: config validada (Zod), Prisma, Redis, health check, Swagger, Helmet, rate limit, versionamento `/api/v1`
- [x] Frontend Next.js 15: Tailwind v4, design tokens próprios, dark mode, página de status
- [x] Design System inicial (`@wca/ui`): Button, Card, Badge, Skeleton + tokens OKLCH
- [x] Contratos compartilhados (`@wca/types`) e utilitários testados (`@wca/utils`)
- [x] Prisma schema com trilha de auditoria (`audit_logs`)
- [x] Docker Compose (PostgreSQL 16 + Redis 7 com healthchecks)
- [x] CI GitHub Actions (lint, typecheck, test, build)
- [x] Documentação de arquitetura, banco e roadmap

## 🔜 Fase 2 — Autenticação e Empresas

- Modelos: `User`, `Company`, `Branch`, `Address`, `Role`, `Permission`, `RefreshToken`
- Login, registro, recuperação de senha, refresh token rotation, preparação 2FA (TOTP)
- RBAC com guards e decorators; multi-tenancy (scoping por `companyId`)
- Hash Argon2; políticas LGPD (consentimento, exportação de dados)
- Logger estruturado + auditoria ativa por interceptor
- Testes E2E (supertest) do fluxo de auth

## Fase 3 — CRM
Leads, pipeline Kanban, follow-ups, tarefas, agenda, origem/conversão de leads.

## Fase 4 — Comercial (Cotações)
Solicitação, resposta, negociação, versões, PDF, status, comentários, anexos.

## Fase 5 — Operacional
Embarques, booking, BL, containers, tracking, timeline, Incoterms, armadores, cias aéreas. Gestão documental (Supabase Storage).

## Fase 6 — Financeiro
Receitas, despesas, fluxo de caixa, margens, comissões, boletos, PIX, notas, relatórios.

## Fase 7 — Portal do Cliente
Dashboard do cliente, cotações self-service, meus embarques, documentos, chat, notificações. PWA.

## Fase 8 — BI
KPIs, dashboards, rankings, mapas, gráficos (receita, lucro, conversão, operações).

## Fase 9 — IA (WCA AI)
Assistente: dúvidas de comex, Incoterms, NCM, resumo de documentos, status de operações, checklists.

## Fase 10 — Integrações
APIs de armadores/tracking, Siscomex/DUIMP, ERPs, e-mail/WhatsApp, webhooks públicos.
