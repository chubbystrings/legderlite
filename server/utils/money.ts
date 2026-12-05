export interface LineItemInput {
  quantity: number
  unitPriceKobo: number
}

export interface ComputedInvoiceMoney {
  subtotalKobo: number
  discountKobo: number
  taxableKobo: number
  vatKobo: number
  totalKobo: number
  balanceDueKobo: number
}

export function calculateInvoiceMoney(
  lineItems: LineItemInput[],
  discountKobo = 0,
  amountPaidKobo = 0,
  vatRatePercent = 7.5,
): ComputedInvoiceMoney {
  const subtotalKobo = lineItems.reduce((acc, item) => {
    const qty = Number.isFinite(item.quantity) ? Math.max(0, Math.round(item.quantity)) : 0
    const unit = Number.isFinite(item.unitPriceKobo) ? Math.max(0, Math.round(item.unitPriceKobo)) : 0
    return acc + qty * unit
  }, 0)

  const safeDiscount = Number.isFinite(discountKobo) ? Math.max(0, Math.round(discountKobo)) : 0
  const appliedDiscount = Math.min(safeDiscount, subtotalKobo)
  const taxableKobo = subtotalKobo - appliedDiscount
  const vatKobo = Math.round((taxableKobo * vatRatePercent) / 100)
  const totalKobo = taxableKobo + vatKobo

  const safePaid = Number.isFinite(amountPaidKobo) ? Math.max(0, Math.round(amountPaidKobo)) : 0
  const balanceDueKobo = Math.max(0, totalKobo - safePaid)

  return {
    subtotalKobo,
    discountKobo: appliedDiscount,
    taxableKobo,
    vatKobo,
    totalKobo,
    balanceDueKobo,
  }
}

export function deriveInvoiceStatusAfterPayment(params: {
  totalKobo: number
  amountPaidKobo: number
  dueDate: Date
  currentStatus: string
  now?: Date
}): 'DRAFT' | 'SENT' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' {
  const now = params.now ?? new Date()
  if (params.amountPaidKobo >= params.totalKobo && params.totalKobo > 0) {
    return 'PAID'
  }
  if (params.amountPaidKobo > 0 && params.amountPaidKobo < params.totalKobo) {
    return 'PARTIALLY_PAID'
  }
  if (params.currentStatus === 'DRAFT') {
    return 'DRAFT'
  }
  if (params.dueDate.getTime() < now.getTime()) {
    return 'OVERDUE'
  }
  return 'SENT'
}
