import { execSync } from 'node:child_process';

/** Recreates the test SQLite database (server/prisma/test.db) from schema.prisma before the test run. */
export default function setup() {
  execSync('npx prisma db push --force-reset --skip-generate', {
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'ignore',
  });
}
