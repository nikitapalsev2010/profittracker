import { calculateUnit, type UnitResult } from '../lib/profit'

export type Product = {
  id: number
  sku: string
  name: string
  category: string
  emoji: string
  color: string
  price: number
  cost: number
  commissionPct: number
  delivery: number
  ads: number
  sold: number
  returns: number
  trend: number
  status: 'active' | 'paused'
}

export type Sale = {
  id: number
  product: string
  emoji: string
  amount: number
  time: string
  status: 'Оплачен' | 'В пути' | 'Возврат'
}

export type MonthPoint = { month: string; revenue: number; profit: number; orders: number }
export type CostItem = { name: string; value: number; color: string }

const monthNames = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек']

// При входе в приложение все показатели нулевые — данные появляются,
// когда пользователь добавляет товары и продажи.
export const emptyMonthly: MonthPoint[] = monthNames.map(month => ({ month, revenue: 0, profit: 0, orders: 0 }))

export const emptyCostStructure: CostItem[] = [
  { name: 'Себестоимость', value: 0, color: '#00a340' },
  { name: 'Комиссия Avito', value: 0, color: '#7c6bf5' },
  { name: 'Доставка', value: 0, color: '#ffb547' },
  { name: 'Реклама', value: 0, color: '#f07a9a' },
]

export const periodMultiplier: Record<string, number> = {
  '30 дней': 1,
  '3 месяца': 1,
  'Год': 1,
}

export function productResult(p: Product): UnitResult {
  return calculateUnit({
    price: p.price,
    commissionPct: p.commissionPct,
    cost: p.cost,
    delivery: p.delivery,
    ads: p.ads,
    returnPct: p.sold > 0 ? (p.returns / p.sold) * 100 : 0,
    quantity: p.sold,
  })
}
