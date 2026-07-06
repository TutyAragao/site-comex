#!/usr/bin/env bash
# Bootstrap do ambiente de desenvolvimento do WCA Connect.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "==> Instalando dependências"
pnpm install

echo "==> Subindo PostgreSQL e Redis"
docker compose up -d postgres redis

if [ ! -f .env ]; then
  echo "==> Criando .env a partir do .env.example"
  cp .env.example .env
fi

if [ ! -f apps/backend/.env ]; then
  cp .env.example apps/backend/.env
fi

echo "==> Gerando Prisma Client e aplicando migrations"
pnpm db:generate
pnpm --filter @wca/backend exec prisma migrate dev --name init

echo ""
echo "Pronto! Rode 'pnpm dev' para subir frontend (:3000) e backend (:3001)."
