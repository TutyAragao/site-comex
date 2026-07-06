# WCA Connect — Banco de dados

Fonte única: [`prisma/schema.prisma`](../prisma/schema.prisma). Toda alteração passa por migration versionada (`pnpm db:migrate`).

## Convenções

| Convenção | Regra |
| --- | --- |
| Nomes | Tabelas `snake_case` plural (`@@map`); colunas `snake_case` (`@map`); models/campos Prisma em PascalCase/camelCase |
| Chaves | `id` UUID v4 em todas as tabelas |
| Timestamps | `created_at` e `updated_at` obrigatórios em entidades de negócio |
| Soft delete | `deleted_at` nullable — nunca apagar fisicamente registros de negócio; toda query filtra `deleted_at IS NULL` no repository |
| Auditoria | Mutações relevantes geram registro em `audit_logs` |
| Índices | Todo FK indexado; índices compostos para os filtros mais comuns de cada listagem |
| Multi-tenancy | A partir da Fase 2, entidades de negócio carregam `company_id` com scoping obrigatório no repository |

## ERD — Fase 1

```
┌──────────────────────────────┐
│ audit_logs                   │
├──────────────────────────────┤
│ id            uuid PK        │
│ actor_id      uuid?          │  → FK para users a partir da Fase 2
│ action        AuditAction    │  CREATE/UPDATE/DELETE/LOGIN/LOGOUT/EXPORT
│ entity_type   text           │
│ entity_id     text?          │
│ changes       jsonb?         │  { before, after }
│ ip_address    text?          │
│ user_agent    text?          │
│ created_at    timestamptz    │
├──────────────────────────────┤
│ idx (entity_type, entity_id) │
│ idx (actor_id)               │
│ idx (created_at)             │
└──────────────────────────────┘
```

## ERD planejado — Fase 2 (prévia)

```
companies 1──N branches
companies 1──N users N──M roles N──M permissions
users     1──N refresh_tokens
companies 1──N addresses
audit_logs.actor_id → users.id
```

O detalhamento (campos, constraints e índices) será feito na abertura da Fase 2, seguindo o fluxo: requisitos → entidades → modelagem → migration → repositories.
