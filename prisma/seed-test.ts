import { PrismaClient } from '@prisma/client'
import { runSeed } from './seed'

const prisma = new PrismaClient()

export async function seedTestDatabase() {
  await runSeed({
    orgCount: 2,
    customersPerOrg: 6,
    invoicesCount: 80,
    seedValue: 2026,
  })
}

const isDirectRun = process.argv[1]?.includes('seed-test.ts') || process.argv[1]?.endsWith('seed-test.js')
if (isDirectRun) {
  seedTestDatabase()
    .then(async () => {
      await prisma.$disconnect()
    })
    .catch(async (err) => {
      console.error('Test seed failed:', err)
      await prisma.$disconnect()
      process.exit(1)
    })
}
