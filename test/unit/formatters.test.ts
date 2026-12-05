import { describe, expect, it } from 'vitest'
import { formatInvoiceDate, formatKobo, formatMonthLabel, formatNaira, summarizeKoboByKey } from '../../utils/formatters'

describe('formatters', () => {
  it('formats ISO invoice dates to DD MMM YYYY', () => {
    expect(formatInvoiceDate('2026-03-12')).toBe('12 Mar 2026')
    expect(formatInvoiceDate('2025-11-05')).toBe('05 Nov 2025')
    expect(formatInvoiceDate('2026-09-15')).toBe('15 Sep 2026')
  })

  it('formats month labels to MMM YYYY', () => {
    expect(formatMonthLabel('2026-03-12')).toBe('Mar 2026')
  })

  it('formats NGN currency amounts in kobo and naira with Naira symbol and two decimals', () => {
    expect(formatNaira(1250000)).toBe('₦1,250,000.00')
    expect(formatKobo(125_000_000)).toBe('₦1,250,000.00')
    expect(formatKobo(0)).toBe('₦0.00')
  })

  it('aggregates and sorts kobo amounts by key using lodash helpers', () => {
    const rows = [
      { city: 'Lagos', totalKobo: 50_000_000 },
      { city: 'Abuja', totalKobo: 80_000_000 },
      { city: 'Lagos', totalKobo: 45_000_000 },
    ]

    const result = summarizeKoboByKey(rows, 'city', 'totalKobo')
    expect(result).toEqual([
      { key: 'Lagos', totalKobo: 95_000_000, count: 2 },
      { key: 'Abuja', totalKobo: 80_000_000, count: 1 },
    ])
  })
})
