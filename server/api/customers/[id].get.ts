import { prisma } from '../../utils/prisma'
import { requireSessionOrg } from '../../utils/auth'
import { serializeInvoice, serializePayment } from '../../utils/serialize'

export default defineEventHandler(async (event) => {
  const { activeOrg } = await requireSessionOrg(event)
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing customer id' })
  }

  const customer = await prisma.customer.findFirst({
    where: {
      id,
      organizationId: activeOrg.id,
    },
    include: {
      invoices: {
        orderBy: { issuedDate: 'desc' },
        include: { lineItems: true },
      },
      payments: {
        orderBy: { paidAt: 'desc' },
      },
    },
  })

  if (!customer) {
    throw createError({ statusCode: 404, statusMessage: 'Customer not found' })
  }

  const totalBilledKobo = customer.invoices.reduce((s, i) => s + Number(i.totalKobo), 0)
  const totalPaidKobo = customer.payments.reduce((s, p) => s + Number(p.amountKobo), 0)

  return {
    customer: {
      ...customer,
      totalBilledKobo,
      totalPaidKobo,
      outstandingKobo: Math.max(0, totalBilledKobo - totalPaidKobo),
      invoices: customer.invoices.map((inv) =>
        serializeInvoice({
          ...inv,
          customer: { name: customer.name, city: customer.city },
          payments: [],
        }),
      ),
      payments: customer.payments.map((payment) => serializePayment(payment)),
    },
  }
})
