export interface DraftLineItem {
  description: string
  quantity: number
  unitPriceNaira: number
}

export function nairaToKobo(naira: number): number {
  const val = Number.isFinite(naira) ? naira : 0
  return Math.round(val * 100)
}

export function koboToNaira(kobo: number): number {
  const val = Number.isFinite(kobo) ? kobo : 0
  return Math.round(val) / 100
}

export function calculateLineItemSubtotalKobo(items: DraftLineItem[]): number {
  return items.reduce((sum, item) => {
    const qty = Number.isFinite(item.quantity) ? Math.max(0, Math.round(item.quantity)) : 0
    const unitKobo = nairaToKobo(item.unitPriceNaira)
    return sum + qty * unitKobo
  }, 0)
}

export function calculateInvoiceBreakdownKobo(params: {
  lineItems: DraftLineItem[]
  discountNaira?: number
  vatRatePercent?: number
}) {
  const subtotalKobo = calculateLineItemSubtotalKobo(params.lineItems)
  const rawDiscountKobo = nairaToKobo(params.discountNaira ?? 0)
  const discountKobo = Math.max(0, Math.min(rawDiscountKobo, subtotalKobo))
  const taxableKobo = subtotalKobo - discountKobo
  const rate = typeof params.vatRatePercent === 'number' ? params.vatRatePercent : 7.5
  const vatKobo = Math.round((taxableKobo * rate) / 100)
  const totalKobo = taxableKobo + vatKobo

  return {
    subtotalKobo,
    discountKobo,
    taxableKobo,
    vatKobo,
    totalKobo,
  }
}
