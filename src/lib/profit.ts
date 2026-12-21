export type UnitInput = {
  price: number
  commissionPct: number
  cost: number
  delivery: number
  ads: number
  returnPct: number
  quantity: number
}

export type UnitResult = {
  revenue: number
  commission: number
  cogs: number
  delivery: number
  ads: number
  returns: number
  totalCosts: number
  profit: number
  margin: number
  roi: number
  perUnitProfit: number
  perUnitMargin: number
}

/**
 * Unit-economics for an Avito listing.
 * Commission is charged on the sale price. Return reserve is applied to
 * cost + delivery since those are usually non-recoverable on a return.
 */
export function calculateUnit(i: UnitInput): UnitResult {
  const q = Math.max(0, i.quantity || 0)
  const revenue = i.price * q
  const commission = (i.price * i.commissionPct) / 100 * q
  const cogs = i.cost * q
  const delivery = i.delivery * q
  const ads = i.ads * q
  const returns = ((i.cost + i.delivery) * i.returnPct) / 100 * q

  const totalCosts = commission + cogs + delivery + ads + returns
  const profit = revenue - totalCosts
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0
  const roi = totalCosts > 0 ? (profit / totalCosts) * 100 : 0
  const perUnitProfit = q > 0 ? profit / q : profit
  const perUnitMargin = i.price > 0 ? (perUnitProfit / i.price) * 100 : 0

  return { revenue, commission, cogs, delivery, ads, returns, totalCosts, profit, margin, roi, perUnitProfit, perUnitMargin }
}
