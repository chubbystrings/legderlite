type Kobo = bigint | number

interface LineItemRow {
  id: string
  invoiceId: string
  description: string
  quantity: number
  unitPriceKobo: Kobo
  lineTotalKobo: Kobo
}

interface PaymentRow {
  id: string
  invoiceId: string
  customerId: string
  amountKobo: Kobo
  method: string
  paidAt: Date
  reference: string
}

interface InvoiceRow {
  id: string
  organizationId: string
  customerId: string
  customer: { name: string; city: string }
  reference: string
  issuedDate: Date
  dueDate: Date
  status: string
  subtotalKobo: Kobo
  discountKobo: Kobo
  vatKobo: Kobo
  totalKobo: Kobo
  amountPaidKobo: Kobo
  notes: string | null
  lineItems: LineItemRow[]
  payments: PaymentRow[]
}

function koboToNumber(value: Kobo): number {
  return Number(value)
}

export function serializePayment<T extends { amountKobo: Kobo; paidAt: Date }>(payment: T) {
  return {
    ...payment,
    amountKobo: koboToNumber(payment.amountKobo),
    paidAt: payment.paidAt.toISOString(),
  }
}

export function serializeInvoice(inv: InvoiceRow) {
  const totalKobo = koboToNumber(inv.totalKobo)
  const amountPaidKobo = koboToNumber(inv.amountPaidKobo)

  return {
    id: inv.id,
    organizationId: inv.organizationId,
    customerId: inv.customerId,
    custId: inv.customerId,
    customerName: inv.customer.name,
    customerCity: inv.customer.city,
    reference: inv.reference,
    issuedDate: inv.issuedDate.toISOString(),
    dueDate: inv.dueDate.toISOString(),
    status: inv.status,
    subtotalKobo: koboToNumber(inv.subtotalKobo),
    discountKobo: koboToNumber(inv.discountKobo),
    vatKobo: koboToNumber(inv.vatKobo),
    totalKobo,
    amountPaidKobo,
    balanceDueKobo: Math.max(0, totalKobo - amountPaidKobo),
    notes: inv.notes,
    lineItems: inv.lineItems.map((item) => ({
      id: item.id,
      invoiceId: item.invoiceId,
      description: item.description,
      quantity: item.quantity,
      unitPriceKobo: koboToNumber(item.unitPriceKobo),
      lineTotalKobo: koboToNumber(item.lineTotalKobo),
    })),
    payments: inv.payments.map((payment) => ({
      id: payment.id,
      invoiceId: payment.invoiceId,
      customerId: payment.customerId,
      amountKobo: koboToNumber(payment.amountKobo),
      method: payment.method,
      paidAt: payment.paidAt.toISOString(),
      reference: payment.reference,
    })),
  }
}
