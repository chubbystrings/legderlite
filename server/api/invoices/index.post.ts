import { InvoiceStatus } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { requireSessionOrg } from '../../utils/auth'
import { calculateInvoiceMoney } from '../../utils/money'
import { serializeInvoice } from '../../utils/serialize'

const createInvoiceSchema = z.object({
  customerId: z.string().min(1).optional(),
  custId: z.string().min(1).optional(),
  issuedDate: z.string().min(4),
  dueDate: z.string().min(4),
  status: z.nativeEnum(InvoiceStatus).optional().default(InvoiceStatus.SENT),
  discountKobo: z.number().int().min(0).optional().default(0),
  notes: z.string().max(1000).nullable().optional(),
  lineItems: z
    .array(
      z.object({
        description: z.string().min(1).max(240),
        quantity: z.number().int().min(1).max(100000),
        unitPriceKobo: z.number().int().min(0),
      }),
    )
    .min(1),
})

export default defineEventHandler(async (event) => {
  const { activeOrg } = await requireSessionOrg(event)
  const body = await readBody(event)
  const parsed = createInvoiceSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid invoice payload',
      data: parsed.error.flatten(),
    })
  }

  const targetCustomerId = parsed.data.customerId || parsed.data.custId
  if (!targetCustomerId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Customer is required',
    })
  }

  const customer = await prisma.customer.findFirst({
    where: {
      id: targetCustomerId,
      organizationId: activeOrg.id,
    },
  })

  if (!customer) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Customer not found in active organization',
    })
  }

  const money = calculateInvoiceMoney(
    parsed.data.lineItems,
    parsed.data.discountKobo,
    0,
    activeOrg.vatRatePercent,
  )

  const reference = `INV-${activeOrg.defaultCity.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-7)}`

  const created = await prisma.invoice.create({
    data: {
      organizationId: activeOrg.id,
      customerId: customer.id,
      reference,
      issuedDate: new Date(parsed.data.issuedDate),
      dueDate: new Date(parsed.data.dueDate),
      status: parsed.data.status,
      subtotalKobo: money.subtotalKobo,
      discountKobo: money.discountKobo,
      vatKobo: money.vatKobo,
      totalKobo: money.totalKobo,
      amountPaidKobo: 0,
      notes: parsed.data.notes ?? null,
      lineItems: {
        create: parsed.data.lineItems.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPriceKobo: item.unitPriceKobo,
          lineTotalKobo: item.quantity * item.unitPriceKobo,
        })),
      },
    },
    include: {
      customer: true,
      lineItems: true,
      payments: true,
    },
  })

  setResponseStatus(event, 201)
  return {
    invoice: serializeInvoice(created),
  }
})
