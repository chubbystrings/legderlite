import { execSync } from 'node:child_process'
import path from 'node:path'

const testDbPath = path.resolve(process.cwd(), 'prisma/test.db')
export const TEST_DB_URL = `file:${testDbPath}`

process.env.DATABASE_URL = TEST_DB_URL

export function prepareTestDatabase() {
  process.env.DATABASE_URL = TEST_DB_URL
  const cwd = process.cwd()
  execSync('npx prisma db push --force-reset --skip-generate', {
    cwd,
    env: { ...process.env, DATABASE_URL: TEST_DB_URL },
    stdio: 'pipe',
  })
  execSync('npx tsx prisma/seed-test.ts', {
    cwd,
    env: { ...process.env, DATABASE_URL: TEST_DB_URL },
    stdio: 'pipe',
  })
}

export function getTestDbPath(): string {
  return testDbPath
}