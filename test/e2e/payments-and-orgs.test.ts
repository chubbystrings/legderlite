import { beforeAll, describe, expect, it } from 'vitest'
import { fetch, setup, url } from '@nuxt/test-utils/e2e'
import { prepareTestDatabase, TEST_DB_URL } from '../helpers/testDb'

process.env.DATABASE_URL = TEST_DB_URL

beforeAll(() => {
  prepareTestDatabase()
})

await setup({
  server: true,
})

describe('Payments status transition and org-scoped API access', () => {
  it('transitions an invoice to PARTIALLY_PAID after a partial payment and enforces org scoping', async () => {
    const loginRes = await fetch(url('/api/auth/login'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: 'demo@ledgerlite.ng',
        password: 'LedgerLite2026!',
      }),
    })
    expect(loginRes.status).toBe(200)
    const setCookie = loginRes.headers.get('set-cookie') || ''
    const cookie = setCookie.split(';')[0]

    const listRes = await fetch(url('/api/invoices?pageSize=20'), {
      headers: { cookie },
    })
    expect(listRes.status).toBe(200)
    const listJson = await listRes.json()
    const org1Invoices = listJson.invoices as Array<{
      id: string
      organizationId: string
      totalKobo: number
      status: string
    }>
    expect(org1Invoices.length).toBeGreaterThan(0)

    const target = org1Invoices.find((inv) => inv.totalKobo > 20_000_00) ?? org1Invoices[0]
    const partialPaymentKobo = Math.max(100_00, Math.round(target.totalKobo * 0.25))

    const payRes = await fetch(url(`/api/invoices/${target.id}/payments`), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie,
      },
      body: JSON.stringify({
        amountKobo: partialPaymentKobo,
        method: 'BANK_TRANSFER',
        reference: 'TEST-PARTIAL-001',
      }),
    })
    expect(payRes.status).toBe(201)
    const payJson = await payRes.json()
    expect(payJson.invoice.status).toBe('PARTIALLY_PAID')

    const orgsRes = await fetch(url('/api/orgs'), { headers: { cookie } })
    const orgsJson = await orgsRes.json()
    const secondOrg = (orgsJson.organizations as Array<{ id: string }>).find(
      (o) => o.id !== target.organizationId,
    )
    expect(secondOrg).toBeTruthy()

    const switchRes = await fetch(url('/api/orgs/switch'), {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        cookie,
      },
      body: JSON.stringify({ organizationId: secondOrg!.id }),
    })
    expect(switchRes.status).toBe(200)
    const nextCookie = (switchRes.headers.get('set-cookie') || setCookie).split(';')[0]

    const foreignInvoiceRes = await fetch(url(`/api/invoices/${target.id}`), {
      headers: { cookie: nextCookie },
    })
    expect(foreignInvoiceRes.status).toBe(404)
  })
})