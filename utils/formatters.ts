import moment from 'moment'
import _ from 'lodash'
import { formatKoboLegacy } from './legacy/formatNaira.js'
import { fmtShortDateLegacy } from './legacy/dates.js'

export function formatInvoiceDate(isoDate: string): string {
  if (isoDate.length === 10) {
    const parsed = moment(isoDate, 'YYYY-MM-DD', true)
    if (parsed.isValid()) {
      return parsed.format('DD MMM YYYY')
    }
  }
  return fmtShortDateLegacy(isoDate)
}

export function formatMonthLabel(isoDate: string): string {
  const parsed = moment(isoDate, 'YYYY-MM-DD', true)
  if (!parsed.isValid()) {
    return moment(isoDate).format('MMM YYYY')
  }
  return parsed.format('MMM YYYY')
}

export function formatKobo(kobo: number): string {
  return formatKoboLegacy(kobo)
}

export function formatNaira(amount: number): string {
  const safeValue = Number.isFinite(amount) ? amount : 0
  const formatted = new Intl.NumberFormat('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeValue)
  return `₦${formatted}`
}

export function summarizeKoboByKey(
  items: any[],
  groupKey: string,
  valueKey: string,
): Array<{ key: string; totalKobo: number; count: number }> {
  const grouped = _.groupBy(items, groupKey)
  const entries = Object.keys(grouped).map((key) => {
    const groupItems = grouped[key]
    const totalKobo = _.sumBy(groupItems, (row: any) => Number(row[valueKey] ?? 0))
    return {
      key,
      totalKobo,
      count: groupItems.length,
    }
  })

  return _.orderBy(entries, ['totalKobo'], ['desc'])
}
