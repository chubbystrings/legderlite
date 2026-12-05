import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '../../utils/prisma'
import { writeSessionCookie } from '../../utils/auth'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid email or password format',
    })
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.trim().toLowerCase() },
    include: { organization: true },
  })

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid credentials',
    })
  }

  const valid = await bcrypt.compare(parsed.data.password, user.passwordHash)
  if (!valid) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid credentials',
    })
  }

  writeSessionCookie(event, user.id, user.organizationId)

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      organizationId: user.organizationId,
    },
    activeOrg: {
      id: user.organization.id,
      name: user.organization.name,
      rcNumber: user.organization.rcNumber,
      tinNumber: user.organization.tinNumber,
      defaultCity: user.organization.defaultCity,
      vatRatePercent: user.organization.vatRatePercent,
      paymentTermsDays: user.organization.paymentTermsDays,
    },
  }
})
