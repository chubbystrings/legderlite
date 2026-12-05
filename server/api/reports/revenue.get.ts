import { prisma } from '../../utils/prisma'
import { requireSessionOrg } from '../../utils/auth'
import { serializeInvoice } from '../../utils/serialize'

export default defineEventHandler(async (event) => {
  const { activeOrg } = await requireSessionOrg(event)

  const dbInvoices = await prisma.invoice.findMany({
    where: {
      organizationId: activeOrg.id,
      status: { not: 'DRAFT' },
    },
    include: {
      customer: true,
      lineItems: true,
      payments: { orderBy: { paidAt: 'desc' } },
    },
    orderBy: { issuedDate: 'desc' },
  })

  const invoices = dbInvoices.map((inv) => serializeInvoice(inv))

  const totalRevenueKobo = invoices.reduce((s, i) => s + i.totalKobo, 0)
  const paidRevenueKobo = invoices.reduce((s, i) => s + i.amountPaidKobo, 0)
  const pendingRevenueKobo = invoices
    .filter((i) => i.status === 'SENT' || i.status === 'PARTIALLY_PAID')
    .reduce((s, i) => s + i.balanceDueKobo, 0)
  const overdueRevenueKobo = invoices
    .filter((i) => i.status === 'OVERDUE')
    .reduce((s, i) => s + i.balanceDueKobo, 0)

  return {
    organizationId: activeOrg.id,
    invoices,
    totals: {
      totalRevenueKobo,
      paidRevenueKobo,
      pendingRevenueKobo,
      overdueRevenueKobo,
      invoiceCount: invoices.length,
    },
  }
})
