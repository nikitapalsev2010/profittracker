import { useMemo, useState } from 'react'
import {
  Search, Plus, X, ArrowUpDown, Package, CircleCheck, PauseCircle, TrendingUp,
  AlertTriangle, Filter, Trash2, PackageOpen, Download, Bell,
  FileText, Store,
} from 'lucide-react'
import { productResult } from '../data/mockData'
import { useApp } from '../state/AppState'
import { money, num, pct } from '../lib/format'
import { supabase, SUPABASE_ANON_KEY } from '../lib/supabase'
import {
  loadMargin, loadMetrics, saveMetrics,
  DEFAULT_METRICS, type MarginSettings,
} from '../lib/preferences'

type SortKey = 'name' | 'price' | 'sold' | 'revenue' | 'profit' | 'margin'
type FilterMode = 'all' | 'active' | 'paused' | 'low'

const METRIC_LABELS: Record<string, string> = {
  sku: 'Артикул', name: 'Название', category: 'Категория', price: 'Цена',
  cost: 'Себестоимость', sold: 'Продано', revenue: 'Выручка', profit: 'Прибыль', margin: 'Маржа',
}

type Competitor = { image: string; title: string; url: string }

const PHOTO_FALLBACK = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360"><rect width="480" height="360" fill="#1b1d21"/><g fill="none" stroke="#5b5f66" stroke-width="6"><rect x="150" y="95" width="180" height="150" rx="14"/><circle cx="240" cy="165" r="30"/><path d="M160 230l55-55 40 40 30-25 35 40"/></g></svg>',
)}`

/** Реальные фото и объявления с Авито.
 *  Сначала идём через same-origin рерайт Vercel (обходит блокировку supabase.co браузером),
 *  затем — напрямую через supabase-js (для локальной разработки). */
async function findCompetitors(query: string): Promise<Competitor[]> {
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'apikey': SUPABASE_ANON_KEY,
  }
  try {
    const res = await fetch('/api/avito-competitors', {
      method: 'POST', headers, body: JSON.stringify({ query }),
    })
    const type = res.headers.get('content-type') || ''
    if (res.ok && type.includes('application/json')) {
      const payload = await res.json() as { items?: Competitor[]; error?: string }
      if (payload.error) throw new Error(payload.error)
      return payload.items ?? []
    }
  } catch (e) {
    // Рерайт недоступен (например, локальный dev) — пробуем прямой вызов ниже
    if (e instanceof Error && e.message && !e.message.includes('fetch')) throw e
  }

  if (!supabase) return []
  const { data, error } = await supabase.functions.invoke('avito-competitors', { body: { query } })
  if (error) throw error
  const payload = data as { items?: Competitor[]; error?: string } | null
  if (payload?.error) throw new Error(payload.error)
  return payload?.items ?? []
}

export default function Products() {
  const { products, addProduct, removeProduct } = useApp()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<FilterMode>('all')
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'revenue', dir: -1 })
  const [modal, setModal] = useState(false)
  const [reportModal, setReportModal] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [marginSettings] = useState<MarginSettings>(loadMargin)
  const [metrics, setMetrics] = useState<string[]>(loadMetrics)
  const [competitorQuery, setCompetitorQuery] = useState('')
  const [competitors, setCompetitors] = useState<Competitor[]>([])
  const [competitorSearched, setCompetitorSearched] = useState(false)
  const [competitorLoading, setCompetitorLoading] = useState(false)
  const [competitorError, setCompetitorError] = useState('')
  const [form, setForm] = useState({ name: '', category: '', price: '', cost: '', commissionPct: '0', delivery: '', ads: '0', sold: '' })

  const enriched = useMemo(() => products.map(p => ({ p, r: productResult(p) })), [products])
  const lowCount = enriched.filter(x => x.r.margin < marginSettings.threshold).length
  const activeCount = products.filter(p => p.status === 'active').length

  const visible = useMemo(() => {
    let rows = enriched
    if (query.trim()) {
      const q = query.toLowerCase()
      rows = rows.filter(({ p }) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    }
    if (filter === 'active') rows = rows.filter(({ p }) => p.status === 'active')
    if (filter === 'paused') rows = rows.filter(({ p }) => p.status === 'paused')
    if (filter === 'low') rows = rows.filter(({ r }) => r.margin < marginSettings.threshold)
    const key = sort.key
    return [...rows].sort((a, b) => {
      const av = key === 'name' ? a.p.name : key === 'price' ? a.p.price : key === 'sold' ? a.p.sold : a.r[key]
      const bv = key === 'name' ? b.p.name : key === 'price' ? b.p.price : key === 'sold' ? b.p.sold : b.r[key]
      if (typeof av === 'string' && typeof bv === 'string') return av.localeCompare(bv, 'ru') * sort.dir
      return ((av as number) - (bv as number)) * sort.dir
    })
  }, [enriched, query, filter, sort, marginSettings.threshold])

  const doSort = (key: SortKey) => setSort(prev => prev.key === key ? { key, dir: (prev.dir * -1) as 1 | -1 } : { key, dir: -1 })

  const submit = () => {
    addProduct({
      name: form.name || 'Новый товар', category: form.category || 'Без категории',
      price: Number(form.price) || 0, cost: Number(form.cost) || 0,
      commissionPct: Number(form.commissionPct) || 0, delivery: Number(form.delivery) || 0,
      ads: Number(form.ads) || 0, sold: Number(form.sold) || 0,
    })
    setModal(false)
    setForm({ name: '', category: '', price: '', cost: '', commissionPct: '0', delivery: '', ads: '0', sold: '' })
  }

  const downloadCsv = (cols: string[]) => {
    const rows = [
      cols.map(k => METRIC_LABELS[k] || k),
      ...enriched.map(({ p, r }) => cols.map(k => {
        const value = k === 'revenue' ? r.revenue : k === 'profit' ? r.profit : k === 'margin' ? pct(r.margin) : (p as unknown as Record<string, unknown>)[k]
        return String(value ?? '')
      })),
    ]
    const csv = '\ufeff' + rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(';')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'profit-tracker-report.csv'
    a.click()
    URL.revokeObjectURL(url)
    setReportModal(false)
    setNotice('Отчёт CSV выгружен')
  }

  const searchCompetitors = async () => {
    const q = competitorQuery.trim()
    if (!q) return
    setCompetitorSearched(true)
    setCompetitorLoading(true)
    setCompetitorError('')
    try {
      const items = await findCompetitors(q)
      setCompetitors(items)
      if (!items.length) setCompetitorError('Объявления не найдены. Попробуйте другой запрос.')
    } catch (e) {
      setCompetitors([])
      setCompetitorError(`Не удалось загрузить объявления с Авито: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setCompetitorLoading(false)
    }
  }

  const headers: { key: SortKey; label: string; align?: string }[] = [
    { key: 'name', label: 'Товар' }, { key: 'price', label: 'Цена', align: 'right' },
    { key: 'sold', label: 'Продано', align: 'right' }, { key: 'revenue', label: 'Выручка', align: 'right' },
    { key: 'profit', label: 'Прибыль', align: 'right' }, { key: 'margin', label: 'Маржа', align: 'right' },
  ]

  return (
    <div className="space-y-5 animate-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="heading text-[24px] font-extrabold tracking-tight sm:text-[26px]">Товары и объявления</h2>
          <p className="text-[12.5px] text-[var(--cb-faint)] mt-1 sm:text-[13.5px]">Купили, продали, заработали — по каждому товару</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => downloadCsv(DEFAULT_METRICS)} className="cb-btn"><Download size={16} />CSV</button>
          <button onClick={() => setReportModal(true)} className="cb-btn"><FileText size={16} />Отчёт</button>
          <button onClick={() => setModal(true)} className="cb-btn cb-btn-ink"><Plus size={17} />Добавить товар</button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-[var(--cb-well)] px-4 py-3 text-[12.5px]">
          <Bell size={15} /><span className="flex-1">{notice}</span>
          <button onClick={() => setNotice(null)} className="text-[var(--cb-faint)]"><X size={15} /></button>
        </div>
      )}

      {marginSettings.enabled && lowCount > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--cb-down)]/30 bg-[var(--cb-down-soft)] px-4 py-3 text-[12.5px] text-[var(--cb-down)]">
          <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-[var(--cb-down)]/15"><Bell size={16} /></span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">Падение маржи: {lowCount} товаров ниже {marginSettings.threshold}%</p>
            <p className="mt-0.5 text-[11.5px] opacity-80">Проверьте цену, себестоимость, комиссию и расходы на доставку и рекламу.</p>
          </div>
          <button onClick={() => setFilter('low')} className="cb-btn !h-8 !px-3 !text-[11.5px]"><AlertTriangle size={13} /> Показать товары</button>
        </div>
      )}

      {/* Конкуренты на Авито */}
      <div className="cb-pane p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Store size={16} />
          <h3 className="text-[14px] font-bold">Конкуренты на Авито</h3>
          <span className="chip chip-gray">поиск по названию товара</span>
        </div>
        <form className="flex flex-wrap gap-2" onSubmit={e => {
          e.preventDefault()
          void searchCompetitors()
        }}>
          <label className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)] px-3.5 focus-within:border-[var(--brand)]">
            <Search size={16} className="text-[var(--cb-faint)]" />
            <input className="h-10 w-full bg-transparent text-[13px] outline-none placeholder:text-[var(--cb-faint)]"
              placeholder="Например, Champion худи" value={competitorQuery}
              onChange={e => setCompetitorQuery(e.target.value)} />
            {competitorQuery && <button type="button" onClick={() => setCompetitorQuery('')} className="text-[var(--cb-faint)]"><X size={14} /></button>}
          </label>
          <button type="submit" disabled={competitorLoading} className="cb-btn cb-btn-ink disabled:opacity-60">
            <Search size={16} />{competitorLoading ? 'Ищем…' : 'Найти конкурентов'}
          </button>
        </form>

        {competitorSearched && (
          <>
            {competitorLoading && <p className="mt-4 text-[12px] text-[var(--cb-faint)]">Загружаем объявления с Авито…</p>}
            {competitorError && (
              <div className="mt-4 rounded-xl bg-[var(--cb-down-soft)] px-4 py-3 text-[12px] text-[var(--cb-down)]">
                {competitorError}{' '}
                <a className="font-semibold underline" target="_blank" rel="noreferrer"
                  href={`https://www.avito.ru/all?q=${encodeURIComponent(competitorQuery)}`}>Открыть поиск на Авито →</a>
              </div>
            )}
            {!competitorLoading && competitors.length > 0 && (
              <>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {competitors.map((c, i) => (
                    <a key={i} href={c.url} target="_blank" rel="noreferrer"
                      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-glass)] transition-colors hover:border-white/40">
                      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--cb-well)]">
                        <img src={c.image} alt={c.title} loading="lazy"
                          onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = PHOTO_FALLBACK }}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        <span className="absolute left-2 top-2 rounded-md bg-black/70 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur">Фото с Авито</span>
                      </div>
                      <div className="flex flex-1 flex-col p-3.5">
                        <p className="line-clamp-2 text-[13px] font-semibold leading-snug">{c.title}</p>
                        <p className="mt-1 text-[11px] text-[var(--cb-faint)]">Цена и продавец — на Авито</p>
                        <span className="mt-auto pt-3 text-[12px] font-semibold text-white">Открыть объявление на Авито →</span>
                      </div>
                    </a>
                  ))}
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-[var(--cb-faint)]">
                  Фото и названия взяты с Авито. Цены и продавцы не подставляются — откройте объявление, чтобы увидеть актуальные данные.
                </p>
              </>
            )}
          </>
        )}
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {[
          { icon: Package, label: 'Всего товаров', value: num(products.length), color: '#a1a1aa' },
          { icon: CircleCheck, label: 'Активных', value: num(activeCount), color: '#86efac' },
          { icon: TrendingUp, label: 'Средняя маржа', value: pct(enriched.length ? enriched.reduce((s, x) => s + x.r.margin, 0) / enriched.length : 0), color: '#a1a1aa' },
          { icon: AlertTriangle, label: `Маржа < ${marginSettings.threshold}%`, value: num(lowCount), color: '#fca5a5' },
        ].map(s => {
          const Icon = s.icon
          return (
            <div key={s.label} className="cb-pane p-3.5 sm:p-4 flex items-center gap-3">
              <div className="grid h-9 w-9 sm:h-11 sm:w-11 flex-none place-items-center rounded-xl" style={{ background: '#1c1d1f', color: s.color }}><Icon size={17} className="sm:w-[19px] sm:h-[19px]" /></div>
              <div className="min-w-0"><p className="text-[10.5px] sm:text-[11.5px] text-[var(--cb-faint)] font-medium">{s.label}</p><p className="heading text-[18px] sm:text-[21px] font-extrabold">{s.value}</p></div>
            </div>
          )
        })}
      </div>

      <div className="cb-pane overflow-hidden">
        <div className="p-3 sm:p-4 flex flex-wrap items-center gap-3 border-b border-[var(--cb-line)]">
          <label className="flex items-center gap-2 bg-[var(--cb-well)] border border-[var(--cb-line)] rounded-xl px-3.5 h-10 w-full sm:w-72 focus-within:border-[var(--brand)] transition-colors">
            <Search size={16} className="text-[var(--cb-faint)]" />
            <input className="bg-transparent outline-none text-[13px] w-full placeholder:text-[var(--cb-faint)]"
              placeholder="Название, артикул, категория..." value={query} onChange={e => setQuery(e.target.value)} />
            {query && <button onClick={() => setQuery('')} className="text-[var(--cb-faint)]"><X size={14} /></button>}
          </label>
          <div className="flex items-center gap-2 ml-auto">
            <Filter size={15} className="text-[var(--cb-faint)]" />
            {([['all', 'Все'], ['active', 'Активные'], ['paused', 'Пауза'], ['low', 'Низкая маржа']] as [FilterMode, string][]).map(([id, label]) => (
              <button key={id} onClick={() => setFilter(id)}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${filter === id ? 'bg-[var(--cb-pill)] text-[var(--cb-on-pill)]' : 'bg-[var(--cb-well)] text-[var(--cb-faint)] hover:text-white'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {products.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[var(--cb-well)] grid place-items-center mx-auto mb-3 text-[var(--cb-faint)]"><PackageOpen size={22} /></div>
            <p className="text-[14px] font-bold">Товаров пока нет</p>
            <p className="text-[12px] text-[var(--cb-faint)] mt-1.5">Добавьте первый товар — здесь появится расчёт прибыли</p>
            <button onClick={() => setModal(true)} className="cb-btn mt-5"><Plus size={16} />Добавить товар</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px] min-w-[820px]">
              <thead>
                <tr className="text-[10.5px] uppercase tracking-wide text-[var(--cb-faint)] border-b border-[var(--cb-line)] bg-[var(--cb-well)]">
                  {headers.map(h => (
                    <th key={h.key} onClick={() => doSort(h.key)}
                      className={`font-bold px-4 py-3 cursor-pointer hover:text-white select-none ${h.align === 'right' ? 'text-right' : 'text-left'} ${h.key === 'name' ? 'pl-5' : ''}`}>
                      <span className={`inline-flex items-center gap-1 ${h.align === 'right' ? 'justify-end' : ''}`}>{h.label}<ArrowUpDown size={11} className={sort.key === h.key ? 'text-white' : 'opacity-40'} /></span>
                    </th>
                  ))}
                  <th className="text-right font-bold px-4 py-3">Статус</th><th className="w-10" />
                </tr>
              </thead>
              <tbody>
                {visible.map(({ p, r }) => (
                  <tr key={p.id} className="border-b border-[var(--cb-line)] last:border-0 hover:bg-[var(--cb-surface)]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl grid place-items-center text-[18px] flex-none" style={{ background: p.color }}>{p.emoji}</div>
                        <div className="min-w-0"><p className="font-semibold truncate max-w-[230px]">{p.name}</p><p className="text-[10.5px] text-[var(--cb-faint)]">{p.sku} · {p.category}</p></div>
                      </div>
                    </td>
                    <td className="text-right px-4 py-3 font-semibold">{money(p.price)}</td>
                    <td className="text-right px-4 py-3 text-[var(--cb-muted)]">{p.sold} шт</td>
                    <td className="text-right px-4 py-3 font-semibold">{money(r.revenue)}</td>
                    <td className={`text-right px-4 py-3 font-bold ${r.profit < 0 ? 'trend-down' : 'trend-up'}`}>{money(r.profit)}</td>
                    <td className="text-right px-4 py-3"><span className={`chip ${r.margin >= 20 ? 'chip-green' : r.margin >= marginSettings.threshold ? 'chip-gray' : 'chip-red'}`}>{pct(r.margin)}</span></td>
                    <td className="text-right px-4 py-3"><span className={`chip ${p.status === 'active' ? 'chip-green' : 'chip-gray'}`}>{p.status === 'active' ? <CircleCheck size={12} /> : <PauseCircle size={12} />}{p.status === 'active' ? 'Активен' : 'Пауза'}</span></td>
                    <td className="px-2 py-3"><button onClick={() => removeProduct(p.id)} className="text-[var(--cb-faint)] hover:text-[var(--cb-down)]"><Trash2 size={15} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visible.length === 0 && <div className="py-12 text-center text-[13px] text-[var(--cb-faint)]">Ничего не найдено</div>}
          </div>
        )}
        <div className="px-5 py-3 border-t border-[var(--cb-line)] flex items-center justify-between text-[11.5px] text-[var(--cb-faint)]">
          <span>Показано {visible.length} из {products.length} товаров</span>
        </div>
      </div>

      {/* Добавление товара */}
      {modal && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => setModal(false)}>
          <div className="cb-pane w-full max-w-lg p-5 sm:p-6 animate-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="heading text-[17px] font-extrabold">Новый товар</h3>
              <button onClick={() => setModal(false)} className="text-[var(--cb-faint)]"><X size={20} /></button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="cb-input sm:col-span-2" placeholder="Название товара" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              <label className="cb-input flex items-center gap-2 text-[var(--cb-faint)]">
                <span className="shrink-0 text-[12.5px]">Купил за</span>
                <input className="min-w-0 flex-1 bg-transparent outline-none text-white" type="number" placeholder="0" value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} />
                <span className="shrink-0">₽</span>
              </label>
              <label className="cb-input flex items-center gap-2 text-[var(--cb-faint)]">
                <span className="shrink-0 text-[12.5px]">Продал за</span>
                <input className="min-w-0 flex-1 bg-transparent outline-none text-white" type="number" placeholder="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
                <span className="shrink-0">₽</span>
              </label>
              <label className="cb-input flex items-center gap-2 text-[var(--cb-faint)]">
                <span className="shrink-0 text-[12.5px]">Продано</span>
                <input className="min-w-0 flex-1 bg-transparent outline-none text-white" type="number" placeholder="0" value={form.sold} onChange={e => setForm({ ...form, sold: e.target.value })} />
                <span className="shrink-0">шт</span>
              </label>
              <label className="cb-input flex items-center gap-2 text-[var(--cb-faint)]">
                <span className="shrink-0 text-[12.5px]">Доставка</span>
                <input className="min-w-0 flex-1 bg-transparent outline-none text-white" type="number" placeholder="0" value={form.delivery} onChange={e => setForm({ ...form, delivery: e.target.value })} />
                <span className="shrink-0">₽</span>
              </label>
            </div>
            <p className="mt-3 text-[11px] text-[var(--cb-faint)]">Заполните только эти поля — остальное посчитаем сами.</p>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setModal(false)} className="cb-btn">Отмена</button>
              <button onClick={submit} className="cb-btn cb-btn-ink"><Plus size={16} />Добавить</button>
            </div>
          </div>
        </div>
      )}

      {/* Кастомный отчёт */}
      {reportModal && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => setReportModal(false)}>
          <div className="cb-pane w-full max-w-md p-5 sm:p-6 animate-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="heading text-[17px] font-extrabold">Кастомный отчёт</h3>
              <button onClick={() => setReportModal(false)} className="text-[var(--cb-faint)]"><X size={20} /></button>
            </div>
            <p className="text-[12px] text-[var(--cb-faint)] mb-4">Выберите метрики для CSV</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {Object.entries(METRIC_LABELS).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 rounded-xl bg-[var(--cb-well)] px-3 py-2.5 text-[12.5px] cursor-pointer">
                  <input type="checkbox" checked={metrics.includes(key)} onChange={() => {
                    const next = metrics.includes(key) ? metrics.filter(m => m !== key) : [...metrics, key]
                    setMetrics(next); saveMetrics(next)
                  }} className="accent-white" />
                  {label}
                </label>
              ))}
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => downloadCsv(metrics.length ? metrics : DEFAULT_METRICS)} className="cb-btn cb-btn-ink"><Download size={16} />Скачать CSV</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
