// Starts the API for Playwright on a throw-away SQLite DB (server/prisma/e2e.db).
// DATABASE_URL is set HERE, not inherited, so this can never reset dev.db.
import { execSync, spawn } from 'node:child_process';

const env = { ...process.env, DATABASE_URL: 'file:./e2e.db', PORT: process.env.PORT || '3100' };
execSync('npx prisma db push --force-reset --skip-generate', { env, stdio: 'ignore' });
const server = spawn('npx', ['tsx', 'src/index.ts'], { env, stdio: 'inherit', shell: true });
server.on('exit', (code) => process.exit(code ?? 0));
