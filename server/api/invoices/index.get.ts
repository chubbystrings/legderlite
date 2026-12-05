import { InvoiceStatus } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { requireSessionOrg } from '../../utils/auth'
import { serializeInvoice } from '../../utils/serialize'

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional().default(''),
  status: z.string().optional().default('ALL'),
})

export default defineEventHandler(async (event) => {
  const { activeOrg } = await requireSessionOrg(event)
  const rawQuery = getQuery(event)
  const parsed = querySchema.safeParse(rawQuery)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid query parameters',
    })
  }

  const { page, pageSize, search, status } = parsed.data
  const trimmedSearch = search.trim()

  const where: any = {
    organizationId: activeOrg.id,
  }

  if (status && status !== 'ALL' && Object.values(InvoiceStatus).includes(status as InvoiceStatus)) {
    where.status = status as InvoiceStatus
  }

  if (trimmedSearch) {
    where.OR = [
      { reference: { contains: trimmedSearch } },
      { customer: { name: { contains: trimmedSearch } } },
      { customer: { city: { contains: trimmedSearch } } },
    ]
  }

  const [totalCount, items] = await Promise.all([
    prisma.invoice.count({ where }),
    prisma.invoice.findMany({
      where,
      include: {
        customer: true,
        lineItems: true,
        payments: { orderBy: { paidAt: 'desc' } },
      },
      orderBy: [{ issuedDate: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ])

  const invoices = items.map((inv) => serializeInvoice(inv))

  return {
    invoices,
    pagination: {
      page,
      pageSize,
      totalCount,
      totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
    },
  }
})
