import moment from 'moment'
import _ from 'lodash'
import { fmtMonthKeyLegacy } from '~/utils/legacy/dates.js'
import type { InvoiceDTO, MonthlyRevenuePoint, ReportSummary } from '~/types/invoice'

export function buildReportSummary(invoices: InvoiceDTO[], limitRows = 50): ReportSummary {
  const sortedInvoices = _.orderBy(invoices, ['issuedDate', 'id'], ['desc', 'asc'])
  const rows = sortedInvoices.slice(0, limitRows)

  const byMonth = _.groupBy(sortedInvoices, (inv: InvoiceDTO) =>
    fmtMonthKeyLegacy(inv.issuedDate),
  )

  const monthKeys = _.orderBy(Object.keys(byMonth), [(k: string) => k], ['asc'])

  const monthlySeries: MonthlyRevenuePoint[] = monthKeys.map((monthKey) => {
    const monthInvoices = byMonth[monthKey]
    const totalKobo = _.sumBy(monthInvoices, 'totalKobo')
    const paidKobo = _.sumBy(monthInvoices, 'amountPaidKobo')
    const pendingKobo = _.sumBy(
      monthInvoices.filter((item: InvoiceDTO) => item.status === 'SENT' || item.status === 'PARTIALLY_PAID' || item.status === 'OVERDUE'),
      (item: InvoiceDTO) => Math.max(0, item.totalKobo - item.amountPaidKobo),
    )

    return {
      monthKey,
      monthLabel: moment(`${monthKey}-01`, 'YYYY-MM-DD').format('MMM YYYY'),
      totalKobo,
      paidKobo,
      pendingKobo,
      invoiceCount: monthInvoices.length,
    }
  })

  const totalRevenueKobo = _.sumBy(sortedInvoices, 'totalKobo')
  const paidRevenueKobo = _.sumBy(sortedInvoices, 'amountPaidKobo')
  const pendingRevenueKobo = _.sumBy(
    sortedInvoices.filter((item: InvoiceDTO) => item.status === 'SENT' || item.status === 'PARTIALLY_PAID'),
    (item: InvoiceDTO) => Math.max(0, item.totalKobo - item.amountPaidKobo),
  )
  const overdueRevenueKobo = _.sumBy(
    sortedInvoices.filter((item: InvoiceDTO) => item.status === 'OVERDUE'),
    (item: InvoiceDTO) => Math.max(0, item.totalKobo - item.amountPaidKobo),
  )

  return {
    rows,
    monthlySeries,
    totalRevenueKobo,
    paidRevenueKobo,
    pendingRevenueKobo,
    overdueRevenueKobo,
    invoiceCount: sortedInvoices.length,
  }
}

export async function useReportData(limitRows = 50) {
  const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
  const workspace = useWorkspaceStore()
  const orgKey = computed(() => workspace.activeOrg?.id ?? 'default')

  const { data, pending, error, refresh } = await useAsyncData<{
    invoices: InvoiceDTO[]
    monthlySeries?: MonthlyRevenuePoint[]
    totals?: {
      totalRevenueKobo: number
      paidRevenueKobo: number
      pendingRevenueKobo: number
      overdueRevenueKobo: number
      invoiceCount: number
    }
  }>(
    () => `ledgerlite-report-${orgKey.value}`,
    () =>
      $fetch('/api/reports/revenue', {
        headers,
      }),
    {
      watch: [orgKey],
    },
  )

  const summary = computed<ReportSummary>(() => {
    const list = data.value?.invoices ?? []
    const built = buildReportSummary(list, limitRows)
    if (data.value?.totals) {
      return {
        ...built,
        totalRevenueKobo: data.value.totals.totalRevenueKobo,
        paidRevenueKobo: data.value.totals.paidRevenueKobo,
        pendingRevenueKobo: data.value.totals.pendingRevenueKobo,
        overdueRevenueKobo: data.value.totals.overdueRevenueKobo,
        invoiceCount: data.value.totals.invoiceCount,
        monthlySeries: data.value.monthlySeries ?? built.monthlySeries,
      }
    }
    return built
  })

  return {
    summary,
    invoices: computed(() => data.value?.invoices ?? []),
    pending,
    error,
    refresh,
  }
}
