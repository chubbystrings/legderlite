import crypto from 'node:crypto'
import type { H3Event } from 'h3'
import { createError, deleteCookie, getCookie, setCookie } from 'h3'
import { prisma } from './prisma'

export const SESSION_COOKIE_NAME = 'll_session'

interface SessionPayload {
  userId: string
  activeOrgId: string
  exp: number
}

function getSecret(): string {
  const config = useRuntimeConfig()
  return config.sessionSecret || 'ledgerlite-dev-secret-change-in-prod'
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>, ttlSeconds = 60 * 60 * 24 * 7): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  }
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url')
  const sig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url')
  return `${encoded}.${sig}`
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encoded, sig] = parts

  const expectedSig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url')
  const a = Buffer.from(sig)
  const b = Buffer.from(expectedSig)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload
    if (!parsed.userId || !parsed.activeOrgId || typeof parsed.exp !== 'number') {
      return null
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function writeSessionCookie(event: H3Event, userId: string, activeOrgId: string) {
  const token = signSessionToken({ userId, activeOrgId })
  setCookie(event, SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })
}

export function clearSessionCookie(event: H3Event) {
  deleteCookie(event, SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  })
}

export async function getOptionalSession(event: H3Event) {
  const token = getCookie(event, SESSION_COOKIE_NAME)
  const payload = verifySessionToken(token)
  if (!payload) return null

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      organizationId: true,
    },
  })

  if (!user) return null

  const activeOrg = await prisma.organization.findUnique({
    where: { id: payload.activeOrgId },
  })

  if (!activeOrg) return null

  return {
    user,
    activeOrg,
  }
}

export async function requireSessionOrg(event: H3Event) {
  const session = await getOptionalSession(event)
  if (!session) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
    })
  }
  return session
}
