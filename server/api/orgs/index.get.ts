import { prisma } from '../../utils/prisma'
import { requireSessionOrg } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  await requireSessionOrg(event)
  const organizations = await prisma.organization.findMany({
    orderBy: { createdAt: 'asc' },
  })
  return { organizations }
})
