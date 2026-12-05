import { InvoiceStatus } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { requireSessionOrg } from '../../utils/auth'
import { calculateInvoiceMoney } from '../../utils/money'
import { serializeInvoice } from '../../utils/serialize'

const patchInvoiceSchema = z.object({
  customerId: z.string().min(1).optional(),
  issuedDate: z.string().min(4).optional(),
  dueDate: z.string().min(4).optional(),
  status: z.nativeEnum(InvoiceStatus).optional(),
  discountKobo: z.number().int().min(0).optional(),
  notes: z.string().max(1000).nullable().optional(),
  lineItems: z
    .array(
      z.object({
        description: z.string().min(1).max(240),
        quantity: z.number().int().min(1).max(100000),
        unitPriceKobo: z.number().int().min(0),
      }),
    )
    .min(1)
    .optional(),
})

export default defineEventHandler(async (event) => {
  const { activeOrg } = await requireSessionOrg(event)
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing invoice id' })
  }

  const existing = await prisma.invoice.findFirst({
    where: { id, organizationId: activeOrg.id },
    include: { lineItems: true, customer: true, payments: true },
  })

  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'Invoice not found' })
  }

  const body = await readBody(event)
  const parsed = patchInvoiceSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid update payload',
      data: parsed.error.flatten(),
    })
  }

  const itemsForCalc = parsed.data.lineItems ?? existing.lineItems
  const discountToUse = parsed.data.discountKobo ?? existing.discountKobo
  const money = calculateInvoiceMoney(
    itemsForCalc,
    discountToUse,
    existing.amountPaidKobo,
    activeOrg.vatRatePercent,
  )

  const updated = await prisma.$transaction(async (tx) => {
    if (parsed.data.lineItems) {
      await tx.invoiceLineItem.deleteMany({ where: { invoiceId: existing.id } })
      await tx.invoiceLineItem.createMany({
        data: parsed.data.lineItems.map((item) => ({
          invoiceId: existing.id,
          description: item.description,
          quantity: item.quantity,
          unitPriceKobo: item.unitPriceKobo,
          lineTotalKobo: item.quantity * item.unitPriceKobo,
        })),
      })
    }

    return tx.invoice.update({
      where: { id: existing.id },
      data: {
        customerId: parsed.data.customerId ?? existing.customerId,
        issuedDate: parsed.data.issuedDate ? new Date(parsed.data.issuedDate) : existing.issuedDate,
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : existing.dueDate,
        status: parsed.data.status ?? existing.status,
        subtotalKobo: money.subtotalKobo,
        discountKobo: money.discountKobo,
        vatKobo: money.vatKobo,
        totalKobo: money.totalKobo,
        notes: parsed.data.notes !== undefined ? parsed.data.notes : existing.notes,
      },
      include: {
        customer: true,
        lineItems: true,
        payments: { orderBy: { paidAt: 'desc' } },
      },
    })
  })

  return {
    invoice: serializeInvoice(updated),
  }
})
