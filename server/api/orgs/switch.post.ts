import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { requireSessionOrg, writeSessionCookie } from '../../utils/auth'

const switchSchema = z.object({
  organizationId: z.string().min(1),
})

export default defineEventHandler(async (event) => {
  const session = await requireSessionOrg(event)
  const body = await readBody(event)
  const parsed = switchSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid organizationId',
    })
  }

  const targetOrg = await prisma.organization.findUnique({
    where: { id: parsed.data.organizationId },
  })

  if (!targetOrg) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Organization not found',
    })
  }

  writeSessionCookie(event, session.user.id, targetOrg.id)

  return {
    activeOrg: {
      id: targetOrg.id,
      name: targetOrg.name,
      rcNumber: targetOrg.rcNumber,
      tinNumber: targetOrg.tinNumber,
      defaultCity: targetOrg.defaultCity,
      vatRatePercent: targetOrg.vatRatePercent,
      paymentTermsDays: targetOrg.paymentTermsDays,
    },
  }
})
