import { beforeAll, describe, expect, it } from 'vitest'
import { $fetch, fetch, setup, url } from '@nuxt/test-utils/e2e'
import { prepareTestDatabase, TEST_DB_URL } from '../helpers/testDb'

process.env.DATABASE_URL = TEST_DB_URL

beforeAll(() => {
  prepareTestDatabase()
})

await setup({
  server: true,
})

async function loginCookieHeader(): Promise<string> {
  const res = await fetch(url('/api/auth/login'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      email: 'demo@ledgerlite.ng',
      password: 'LedgerLite2026!',
    }),
  })

  expect(res.status).toBe(200)
  const setCookie = res.headers.get('set-cookie') ?? ''
  const sessionCookie = setCookie.split(';')[0]?.trim() ?? ''
  expect(sessionCookie.length).toBeGreaterThan(0)
  return sessionCookie
}

describe('/reports SSR rendering', () => {
  it('renders the revenue summary table and totals in server HTML', async () => {
    const cookie = await loginCookieHeader()
    const html = await $fetch<string>('/reports', {
      headers: { cookie },
    })

    expect(html).toContain('Revenue summary')
    expect(html).toContain('data-testid="revenue-summary-table"')
    expect(html).toContain('data-testid="summary-row"')
    expect(html).toContain('data-testid="total-revenue"')
    expect(html).toContain('₦')
  })
})
