import 'dotenv/config';
import path from 'node:path';
import { defineConfig } from 'prisma/config';

// O schema vive na raiz do monorepo (/prisma) — fonte única do modelo de dados.
export default defineConfig({
  schema: path.join(__dirname, '..', '..', 'prisma', 'schema.prisma'),
  migrations: {
    path: path.join(__dirname, '..', '..', 'prisma', 'migrations'),
  },
});
