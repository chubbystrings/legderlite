export function formatKoboLegacy(kobo) {
  const num = Number(kobo || 0) / 100
  if (!Number.isFinite(num)) return '₦0.00'
  const parts = num.toFixed(2).split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `₦${parts.join('.')}`
}

export function formatNairaFromMajorLegacy(naira) {
  const num = Number(naira || 0)
  if (!Number.isFinite(num)) return '₦0.00'
  return `₦${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
