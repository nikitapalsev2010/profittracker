import { useMemo } from 'react'
import { CorbelDashboardContent, emptyCorbelData, type CorbelData } from '@/components/ui/corbel-sales-dashboard'
import { useApp } from '../state/AppState'
import { productResult } from '../data/mockData'

export default function Dashboard() {
  const { products } = useApp()

  const data = useMemo<CorbelData>(() => {
    if (products.length === 0) return emptyCorbelData

    const rows = products.map(p => ({ p, r: productResult(p) }))
    const revenue = rows.reduce((s, x) => s + x.r.revenue, 0)
    const profit = rows.reduce((s, x) => s + x.r.profit, 0)
    const costs = rows.reduce((s, x) => s + x.r.totalCosts, 0)
    const sold = products.reduce((s, p) => s + p.sold, 0)
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0

    const monthlyRevenue = Array.from({ length: 12 }, () => 0)
    monthlyRevenue[11] = revenue

    return {
      activeSales: rows.filter(x => x.p.status === 'active').reduce((s, x) => s + x.r.revenue, 0),
      activeDelta: 0,
      revenue,
      revenueDelta: 0,
      profit,
      costs,
      margin,
      units: sold,
      unitsDelta: 0,
      conversion: 0,
      conversionDelta: 0,
      score: Math.min(100, Math.max(0, Math.round(margin * 4))),
      scoreDelta: 0,
      note: ['Данные по вашим товарам', 'Прибыль рассчитана по добавленным объявлениям Avito'],
      monthlyRevenue,
      monthlyPrev: Array.from({ length: 12 }, () => 0),
      unitsTarget: 5000,
      visitsTotal: 0,
      visitsParts: [{ label: 'Данных пока нет', value: 0 }],
      heatmap: Array.from({ length: 4 }, () => Array.from({ length: 7 }, () => 0)),
    }
  }, [products])

  return <CorbelDashboardContent className="flex-1" data={data} />
}
