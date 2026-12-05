import { z } from 'zod'
import { prisma } from '../../../utils/prisma'
import { requireSessionOrg } from '../../../utils/auth'
import { deriveInvoiceStatusAfterPayment } from '../../../utils/money'
import { serializeInvoice, serializePayment } from '../../../utils/serialize'

const recordPaymentSchema = z.object({
  amountKobo: z.number().int().min(1),
  method: z.string().min(1).max(60).optional().default('BANK_TRANSFER'),
  reference: z.string().min(1).max(120).optional(),
  paidAt: z.string().optional(),
})

export default defineEventHandler(async (event) => {
  const { activeOrg } = await requireSessionOrg(event)
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing invoice id' })
  }

  const body = await readBody(event)
  const parsed = recordPaymentSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid payment payload',
      data: parsed.error.flatten(),
    })
  }

  const invoice = await prisma.invoice.findFirst({
    where: { id, organizationId: activeOrg.id },
    include: { payments: true },
  })

  if (!invoice) {
    throw createError({ statusCode: 404, statusMessage: 'Invoice not found' })
  }

  const paymentRef = parsed.data.reference || `PAY-${Date.now().toString().slice(-7)}`
  const paidDate = parsed.data.paidAt ? new Date(parsed.data.paidAt) : new Date()

  const result = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        organizationId: activeOrg.id,
        invoiceId: invoice.id,
        customerId: invoice.customerId,
        amountKobo: parsed.data.amountKobo,
        method: parsed.data.method,
        reference: paymentRef,
        paidAt: paidDate,
      },
    })

    const allPayments = await tx.payment.findMany({
      where: { invoiceId: invoice.id },
    })
    const newPaidTotalKobo = allPayments.reduce((sum, p) => sum + Number(p.amountKobo), 0)
    const nextStatus = deriveInvoiceStatusAfterPayment({
      totalKobo: Number(invoice.totalKobo),
      amountPaidKobo: newPaidTotalKobo,
      dueDate: invoice.dueDate,
      currentStatus: invoice.status,
    })

    const updatedInvoice = await tx.invoice.update({
      where: { id: invoice.id },
      data: {
        amountPaidKobo: newPaidTotalKobo,
        status: nextStatus,
      },
      include: {
        customer: true,
        lineItems: true,
        payments: { orderBy: { paidAt: 'desc' } },
      },
    })

    return { payment, updatedInvoice }
  })

  setResponseStatus(event, 201)
  return {
    payment: serializePayment(result.payment),
    invoice: serializeInvoice(result.updatedInvoice),
  }
})
