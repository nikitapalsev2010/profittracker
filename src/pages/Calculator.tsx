import { useRef, useState } from 'react'
import { Plus, Trash2, Package, Truck, TrendingUp, Info } from 'lucide-react'
import { money } from '../lib/format'

type Item = { id: number; name: string; buy: number; sell: number; qty: number }

const newItem = (id: number): Item => ({ id, name: '', buy: 0, sell: 0, qty: 1 })

function NumField({ label, value, onChange, suffix }: {
  label: string; value: number; onChange: (v: number) => void; suffix: string
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="relative">
        <input type="number" min={0} className="cb-input pr-12 font-semibold" value={value}
          onChange={e => onChange(Math.max(0, Number(e.target.value)))} />
        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-bold text-[var(--cb-faint)]">{suffix}</span>
      </div>
    </label>
  )
}

export default function Calculator() {
  const [items, setItems] = useState<Item[]>([newItem(1)])
  const [delivery, setDelivery] = useState(0)
  const nextId = useRef(2)

  const rows = items.map(it => ({
    ...it,
    revenue: it.sell * it.qty,
    cost: it.buy * it.qty,
    profit: (it.sell - it.buy) * it.qty,
  }))
  const revenue = rows.reduce((s, r) => s + r.revenue, 0)
  const cost = rows.reduce((s, r) => s + r.cost, 0)
  const profit = revenue - cost - delivery

  const update = (id: number, key: keyof Item, value: number | string) =>
    setItems(prev => prev.map(it => it.id === id ? { ...it, [key]: value } : it))

  return (
    <div className="space-y-5 animate-in">
      <div>
        <h2 className="heading text-[26px] font-extrabold tracking-tight">Калькулятор прибыли</h2>
        <p className="text-[13px] text-[var(--cb-faint)] mt-1">Закупка → цена продажи → доставка. Считаем прибыль по всем товарам.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <div className="cb-pane p-5 xl:col-span-3 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--brand-light)] grid place-items-center text-[var(--brand)]"><Package size={18} /></div>
            <div>
              <h3 className="heading font-extrabold text-[15px]">Ваши товары</h3>
              <p className="text-[11.5px] text-[var(--cb-faint)]">Впишите закупку и цену продажи по каждому</p>
            </div>
          </div>

          {rows.map((r, i) => (
            <div key={r.id} className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-3.5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[12px] font-bold text-[var(--cb-muted)]">Товар {i + 1}</span>
                <button onClick={() => setItems(prev => prev.filter(x => x.id !== r.id))}
                  className="text-[var(--cb-faint)] hover:text-[var(--cb-down)] transition-colors" aria-label="Удалить товар">
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="col-span-2 sm:col-span-4 block">
                  <span className="label">Название товара</span>
                  <input className="cb-input font-medium" placeholder="Например, худи Champion" value={r.name}
                    onChange={e => update(r.id, 'name', e.target.value)} />
                </label>
                <NumField label="Закупка" value={r.buy} onChange={v => update(r.id, 'buy', v)} suffix="₽" />
                <NumField label="Продажа" value={r.sell} onChange={v => update(r.id, 'sell', v)} suffix="₽" />
                <NumField label="Количество" value={r.qty} onChange={v => update(r.id, 'qty', v)} suffix="шт" />
                <div>
                  <span className="label">Прибыль с товара</span>
                  <div className={`cb-input flex items-center font-bold ${r.profit < 0 ? 'text-[var(--cb-down)]' : 'text-[var(--cb-up)]'}`}>
                    {money(r.profit)}
                  </div>
                </div>
              </div>
            </div>
          ))}

          <button onClick={() => setItems(prev => [...prev, newItem(nextId.current++)])}
            className="cb-btn w-full"><Plus size={16} />Добавить товар</button>

          <div className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-well)] p-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <NumField label="Доставка (общая)" value={delivery} onChange={setDelivery} suffix="₽" />
              <div className="flex items-start gap-2 text-[11px] leading-relaxed text-[var(--cb-faint)]">
                <Truck size={15} className="flex-none mt-0.5" />
                <span>Вычтите из общей выручки сумму доставки за все отправления.</span>
              </div>
            </div>
          </div>
        </div>

        <div className="xl:col-span-2 space-y-4">
          <div className="relative overflow-hidden rounded-2xl p-6 text-white bg-gradient-to-br from-[#0c2a1b] via-[#0f3a25] to-[#0d2b1c]">
            <div className="absolute -right-12 -top-14 w-44 h-44 rounded-full bg-[var(--brand)]/20 blur-2xl" />
            <div className="relative">
              <div className="flex items-center gap-2 text-[12px] text-white/60 font-semibold">
                <TrendingUp size={15} className="text-[#7ee2a8]" /> Итоговая прибыль
              </div>
              <p className={`heading text-[38px] font-extrabold tracking-tight mt-2 ${profit < 0 ? 'text-[#ff9b9b]' : ''}`}>
                {money(profit)}
              </p>
              <p className="text-[12px] text-white/55 mt-1">выручка − закупка − доставка</p>
              <div className="grid grid-cols-2 gap-3 mt-5">
                <div className="rounded-xl bg-white/10 p-3">
                  <div className="text-[10.5px] text-white/55">Выручка со всех товаров</div>
                  <p className="text-[18px] font-extrabold mt-1">{money(revenue)}</p>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <div className="text-[10.5px] text-white/55">Прибыль с товара</div>
                  <p className="text-[18px] font-extrabold mt-1">{money(items.reduce((s, i) => s + i.qty, 0) > 0 ? profit / items.reduce((s, i) => s + i.qty, 0) : 0)}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="cb-pane p-5">
            <h3 className="heading font-extrabold text-[14px] mb-4">Из чего сложился итог</h3>
            <div className="space-y-3 text-[13px]">
              <div className="flex justify-between"><span className="text-[var(--cb-muted)]">Выручка (продажа × количество)</span><b>{money(revenue)}</b></div>
              <div className="flex justify-between"><span className="text-[var(--cb-muted)]">Закупка товаров</span><b className="text-[var(--cb-down)]">− {money(cost)}</b></div>
              <div className="flex justify-between"><span className="text-[var(--cb-muted)]">Доставка</span><b className="text-[var(--cb-down)]">− {money(delivery)}</b></div>
              <div className="divider my-2" />
              <div className="flex justify-between"><span className="font-bold">Прибыль</span><b className="text-[17px]">{money(profit)}</b></div>
            </div>
            <div className="flex gap-2.5 mt-5 p-3.5 rounded-xl bg-[var(--cb-well)] border border-[var(--cb-line)]">
              <Info size={15} className="text-[var(--cb-faint)] flex-none mt-0.5" />
              <p className="text-[11px] leading-relaxed text-[var(--cb-faint)]">
                Прибыль с одного товара = (цена продажи − закупка) × количество. Затем из суммы по всем товарам вычитается доставка.
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="text-center text-[11px] text-[var(--cb-faint)]">Данные носят справочный характер и не учитывают налоги</p>
    </div>
  )
}
