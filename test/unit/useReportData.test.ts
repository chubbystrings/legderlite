import { describe, expect, it } from 'vitest'
import { buildReportSummary } from '../../composables/useReportData'
import type { InvoiceDTO } from '../../types/invoice'

function makeSampleInvoices(n = 80): InvoiceDTO[] {
  return Array.from({ length: n }, (_, i) => {
    const monthIndex = i % 6
    const monthStr = String(monthIndex + 1).padStart(2, '0')
    const dayStr = String((i % 27) + 1).padStart(2, '0')
    const totalKobo = (i + 1) * 1_000_000
    const status = i % 3 === 0 ? 'PAID' : i % 3 === 1 ? 'PARTIALLY_PAID' : 'SENT'
    const amountPaidKobo = status === 'PAID' ? totalKobo : status === 'PARTIALLY_PAID' ? Math.round(totalKobo / 2) : 0

    return {
      id: `inv-${i + 1}`,
      organizationId: 'org-1',
      customerId: `cust-${(i % 5) + 1}`,
      customerName: `Client ${(i % 5) + 1}`,
      customerCity: 'Lagos',
      reference: `INV-LAG-2026-${1000 + i}`,
      issuedDate: `2026-${monthStr}-${dayStr}T00:00:00.000Z`,
      dueDate: `2026-${monthStr}-${dayStr}T00:00:00.000Z`,
      status,
      subtotalKobo: totalKobo,
      discountKobo: 0,
      vatKobo: Math.round(totalKobo * 0.075),
      totalKobo,
      amountPaidKobo,
      balanceDueKobo: Math.max(0, totalKobo - amountPaidKobo),
      notes: null,
      lineItems: [],
      payments: [],
    }
  })
}

describe('useReportData / buildReportSummary', () => {
  const sampleInvoices = makeSampleInvoices(80)

  it('limits displayed rows while retaining full dataset totals', () => {
    const summary = buildReportSummary(sampleInvoices, 50)

    expect(summary.rows).toHaveLength(50)
    expect(summary.invoiceCount).toBe(80)

    const expectedTotal = sampleInvoices.reduce((acc, item) => acc + item.totalKobo, 0)
    expect(summary.totalRevenueKobo).toBe(expectedTotal)
  })

  it('groups invoices chronologically by month', () => {
    const summary = buildReportSummary(sampleInvoices, 50)
    const monthKeys = summary.monthlySeries.map((m) => m.monthKey)
    const sortedMonthKeys = [...monthKeys].sort()

    expect(monthKeys.length).toBeGreaterThan(0)
    expect(monthKeys).toEqual(sortedMonthKeys)
  })

  it('sorts summary table rows descending by issuedDate', () => {
    const summary = buildReportSummary(sampleInvoices, 50)
    for (let i = 1; i < summary.rows.length; i++) {
      expect(summary.rows[i - 1].issuedDate >= summary.rows[i].issuedDate).toBe(true)
    }
  })
})
