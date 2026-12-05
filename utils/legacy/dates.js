import moment from 'moment'

export function fmtShortDateLegacy(input) {
  if (!input) return ''
  return moment(input).format('DD MMM YYYY')
}

export function fmtMonthKeyLegacy(input) {
  if (!input) return ''
  return moment(input).format('YYYY-MM')
}
