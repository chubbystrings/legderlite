import { describe, expect, it } from 'vitest'
import { calculateInvoiceBreakdownKobo, koboToNaira, nairaToKobo } from '../../utils/invoiceMath'

describe('invoiceMath', () => {
  it('converts accurately between NGN and integer kobo', () => {
    expect(nairaToKobo(1250000)).toBe(125_000_000)
    expect(nairaToKobo(19.99)).toBe(1999)
    expect(koboToNaira(125_000_000)).toBe(1250000)
  })

  it('calculates subtotal, discount, 7.5% VAT, and total in kobo', () => {
    const breakdown = calculateInvoiceBreakdownKobo({
      lineItems: [
        { description: 'Cold chain logistics', quantity: 2, unitPriceNaira: 500000 },
        { description: 'Packaging cartons', quantity: 1, unitPriceNaira: 250000 },
      ],
      discountNaira: 50000,
      vatRatePercent: 7.5,
    })

    expect(breakdown.subtotalKobo).toBe(125_000_000)
    expect(breakdown.discountKobo).toBe(5_000_000)
    expect(breakdown.taxableKobo).toBe(120_000_000)
    expect(breakdown.vatKobo).toBe(9_000_000)
    expect(breakdown.totalKobo).toBe(129_000_000)
  })
})
