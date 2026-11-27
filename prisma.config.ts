import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

// O Prisma Migrate precisa de conexão direta com o Neon (sem o "-pooler" no host).
// A aplicação em si continua usando a URL do .env normalmente.
const urlDireta = env('DATABASE_URL').replace(/-pooler(?=\.)/, '');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: urlDireta },
});
