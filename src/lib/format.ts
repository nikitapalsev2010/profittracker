export const money = (value: number, compact = false): string => {
  if (compact) {
    const abs = Math.abs(value)
    if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace('.0', '')} млн ₽`
    if (abs >= 1_000) return `${Math.round(value / 1_000)} тыс ₽`
  }
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(Math.round(value)) + ' ₽'
}

export const num = (value: number): string =>
  new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(value)

export const pct = (value: number, digits = 1): string =>
  `${value.toFixed(digits).replace('.', ',')}%`

export const signedPct = (value: number, digits = 1): string =>
  `${value >= 0 ? '+' : ''}${value.toFixed(digits).replace('.', ',')}%`

export const monthShort = (value: string): string => value
