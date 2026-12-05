import { prisma } from '../../utils/prisma'
import { requireSessionOrg } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const { activeOrg } = await requireSessionOrg(event)
  const customers = await prisma.customer.findMany({
    where: { organizationId: activeOrg.id },
    orderBy: { name: 'asc' },
  })
  return { customers }
})
