import { prisma } from '../../utils/prisma'
import { requireSessionOrg } from '../../utils/auth'
import { serializeInvoice } from '../../utils/serialize'

export default defineEventHandler(async (event) => {
  const { activeOrg } = await requireSessionOrg(event)
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing invoice id' })
  }

  const inv = await prisma.invoice.findFirst({
    where: {
      id,
      organizationId: activeOrg.id,
    },
    include: {
      customer: true,
      lineItems: true,
      payments: { orderBy: { paidAt: 'desc' } },
    },
  })

  if (!inv) {
    throw createError({ statusCode: 404, statusMessage: 'Invoice not found' })
  }

  return {
    invoice: serializeInvoice(inv),
  }
})
