import { useState } from 'react'
import { LogOut, Mail, ShieldCheck, Check, FileText, Download, Loader2 } from 'lucide-react'
import { useAuth } from '../state/AuthContext'
import YandexLogo from '../components/ui/yandex-logo'
import { useApp } from '../state/AppState'
import { loadMetrics, saveMetrics } from '../lib/preferences'

export default function Profile() {
  const { user, logout } = useAuth()
  const { products } = useApp()
  const [loggingOut, setLoggingOut] = useState(false)
  const [metrics, setMetrics] = useState<string[]>(loadMetrics)

  if (!user) return null

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-1 sm:space-y-5">
      {/* Шапка профиля */}
      <div className="cb-pane relative overflow-hidden p-4 sm:p-8">
        <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-white/5 blur-2xl" />
        <div className="relative flex flex-wrap items-center gap-4 sm:gap-5">
          {user.avatar
            ? <img src={user.avatar} alt={user.name} className="h-16 w-16 flex-none rounded-2xl border border-white/10 object-cover sm:h-20 sm:w-20" />
            : <span className="grid h-16 w-16 flex-none place-items-center rounded-2xl bg-white/10 text-xl font-extrabold sm:h-20 sm:w-20 sm:text-2xl">{user.name.slice(0, 1).toUpperCase()}</span>}

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--cb-faint)] sm:text-[11px]">Личный кабинет</p>
            <h2 className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl">{user.name}</h2>
            <p className="mt-1 truncate text-[12px] text-[var(--cb-muted)] sm:text-[13px]">@{user.login}</p>
          </div>
          <YandexLogo size={36} />
        </div>

        <div className="mt-5 flex flex-wrap gap-2 sm:mt-6">
          <span className="chip chip-green"><Check size={12} /> Вход через Яндекс ID</span>
          <span className="chip chip-gray">{products.length} товаров</span>
        </div>
      </div>

      {/* Данные аккаунта */}
      <div className="cb-pane p-4 sm:p-6">
        <h3 className="mb-4 text-[15px] font-bold sm:mb-5 sm:text-[16px]">Данные аккаунта</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="cb-well rounded-xl p-3.5 sm:p-4">
            <p className="text-[11px] text-[var(--cb-faint)] sm:text-[11.5px]">Логин Яндекса</p>
            <p className="mt-1.5 truncate text-[13px] font-semibold sm:text-[14px]">{user.login}</p>
          </div>
          <div className="cb-well rounded-xl p-3.5 sm:p-4">
            <p className="flex items-center gap-1.5 text-[11px] text-[var(--cb-faint)] sm:text-[11.5px]"><Mail size={13} /> Email</p>
            <p className="mt-1.5 truncate text-[13px] font-semibold sm:text-[14px]">{user.email || 'Не указан'}</p>
          </div>
          <div className="cb-well rounded-xl p-3.5 sm:p-4">
            <p className="flex items-center gap-1.5 text-[11px] text-[var(--cb-faint)] sm:text-[11.5px]"><ShieldCheck size={13} /> ID пользователя</p>
            <p className="mt-1.5 truncate text-[13px] font-semibold sm:text-[14px]">{user.id || '—'}</p>
          </div>
          <div className="cb-well rounded-xl p-3.5 sm:p-4">
            <p className="text-[11px] text-[var(--cb-faint)] sm:text-[11.5px]">Товаров в каталоге</p>
            <p className="mt-1.5 text-[13px] font-semibold sm:text-[14px]">{products.length}</p>
          </div>
        </div>
      </div>

      {/* Установка на телефон */}
      <div className="cb-pane p-4 sm:p-6">
        <div className="flex items-center gap-2"><Download size={16} /><h3 className="text-[15px] font-bold sm:text-[16px]">Установить на телефон</h3></div>
        <div className="mt-3 space-y-2 text-[12px] leading-relaxed text-[var(--cb-muted)]">
          <p><b className="text-white">Android:</b> откройте сайт в Chrome → меню → «Установить приложение». Иконка появится на главном экране, адресная строка исчезнет.</p>
          <p><b className="text-white">iPhone:</b> откройте сайт в Safari → «Поделиться» → «На главный экран».</p>
          <p className="text-[var(--cb-faint)]">Если открываете через Яндекс.Браузер, нижняя панель с адресом может оставаться — для установки используйте Chrome или Safari.</p>
        </div>
      </div>

      {/* Колонки CSV */}
      <div className="cb-pane p-4 sm:p-6">
        <div className="flex items-center gap-2"><FileText size={16} /><h3 className="text-[15px] font-bold sm:text-[16px]">Колонки для выгрузки CSV</h3></div>
        <p className="mt-2 text-[12px] text-[var(--cb-faint)]">Выберите, какие данные попадут в отчёт на странице «Товары».</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {['sku', 'name', 'category', 'price', 'cost', 'sold', 'revenue', 'profit'].map(k => (
            <label key={k} className="flex items-center gap-1.5 rounded-full bg-[var(--cb-well)] px-3 py-1.5 text-[12px] cursor-pointer">
              <input type="checkbox" checked={metrics.includes(k)} onChange={() => {
                const next = metrics.includes(k) ? metrics.filter(m => m !== k) : [...metrics, k]
                setMetrics(next); saveMetrics(next)
              }} className="accent-white" />
              {k}
            </label>
          ))}
        </div>
      </div>

      <button onClick={() => { setLoggingOut(true); logout(); setLoggingOut(false) }} className="cb-btn w-full">
        {loggingOut ? <Loader2 size={16} className="animate-spin" /> : <LogOut size={16} />}
        Выйти из аккаунта
      </button>

    </div>
  )
}
