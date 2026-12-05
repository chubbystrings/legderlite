export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE'

export interface InvoiceLineItemDTO {
  id: string
  invoiceId: string
  description: string
  quantity: number
  unitPriceKobo: number
  lineTotalKobo: number
}

export interface PaymentDTO {
  id: string
  invoiceId: string
  customerId: string
  amountKobo: number
  method: string
  paidAt: string
  reference: string
}

export interface InvoiceDTO {
  id: string
  organizationId: string
  customerId: string
  custId?: string
  customerName: string
  customerCity: string
  reference: string
  issuedDate: string
  dueDate: string
  status: InvoiceStatus
  subtotalKobo: number
  discountKobo: number
  vatKobo: number
  totalKobo: number
  amountPaidKobo: number
  balanceDueKobo: number
  notes: string | null
  lineItems: InvoiceLineItemDTO[]
  payments: PaymentDTO[]
}

export interface MonthlyRevenuePoint {
  monthKey: string
  monthLabel: string
  totalKobo: number
  paidKobo: number
  pendingKobo: number
  invoiceCount: number
}

export interface ReportSummary {
  rows: InvoiceDTO[]
  monthlySeries: MonthlyRevenuePoint[]
  totalRevenueKobo: number
  paidRevenueKobo: number
  pendingRevenueKobo: number
  overdueRevenueKobo: number
  invoiceCount: number
}

export interface OrganizationDTO {
  id: string
  name: string
  rcNumber: string
  tinNumber: string
  defaultCity: string
  vatRatePercent: number
  paymentTermsDays: number
}

export interface SessionUserDTO {
  id: string
  email: string
  fullName: string
  role: string
  organizationId: string
}
