import { useRef, useState } from 'react'
import { LogOut, Mail, ShieldCheck, Check, Camera, Loader2, Bell, FileText, Download } from 'lucide-react'
import { useAuth } from '../state/AuthContext'
import { uploadAvatar, updateAvatarUrl, isSupabaseConfigured } from '../lib/supabase'
import YandexLogo from '../components/ui/yandex-logo'
import { useApp } from '../state/AppState'
import { loadMargin, saveMargin, loadMetrics, saveMetrics } from '../lib/preferences'

export default function Profile() {
  const { user, logout, updateAvatar } = useAuth()
  const { products } = useApp()
  const identity = user ? (user.id || user.login) : undefined
  const [loggingOut, setLoggingOut] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [margin, setMargin] = useState(loadMargin)
  const [metrics, setMetrics] = useState<string[]>(loadMetrics)
  const fileRef = useRef<HTMLInputElement>(null)

  if (!user) return null

  const avatarUrl = preview || user.avatar

  const handleFile = async (file: File | undefined) => {
    if (!file || !identity) return
    if (!file.type.startsWith('image/')) { setError('Выберите изображение'); return }
    if (file.size > 5 * 1024 * 1024) { setError('Файл больше 5 МБ'); return }

    setError(null)
    const local = URL.createObjectURL(file)
    setPreview(local)

    if (!isSupabaseConfigured()) {
      updateAvatar(local)
      setPreview(null)
      return
    }

    setUploading(true)
    try {
      const url = await uploadAvatar(identity, file)
      await updateAvatarUrl(identity, url)
      updateAvatar(url)
      setPreview(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось загрузить аватарку')
    } finally {
      setUploading(false)
      URL.revokeObjectURL(local)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-1 sm:space-y-5">
      {/* Шапка профиля */}
      <div className="cb-pane relative overflow-hidden p-4 sm:p-8">
        <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-white/5 blur-2xl" />
        <div className="relative flex flex-wrap items-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="group relative h-16 w-16 flex-none sm:h-20 sm:w-20"
            title="Загрузить аватарку"
          >
            {avatarUrl
              ? <img src={avatarUrl} alt={user.name} className="h-full w-full rounded-2xl border border-white/10 object-cover" />
              : <span className="grid h-full w-full place-items-center rounded-2xl bg-white/10 text-xl font-extrabold sm:text-2xl">{user.name.slice(0, 1).toUpperCase()}</span>}
            <span className="absolute inset-0 grid place-items-center rounded-2xl bg-black/55 opacity-0 transition group-hover:opacity-100">
              {uploading ? <Loader2 size={20} className="animate-spin" /> : <Camera size={20} />}
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => { void handleFile(e.target.files?.[0]); e.target.value = '' }}
          />

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--cb-faint)] sm:text-[11px]">Личный кабинет</p>
            <h2 className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl">{user.name}</h2>
            <p className="mt-1 truncate text-[12px] text-[var(--cb-muted)] sm:text-[13px]">@{user.login}</p>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--cb-muted)] hover:text-white sm:text-[12px]"
            >
              {uploading ? <Loader2 size={13} className="animate-spin" /> : <Camera size={13} />}
              {uploading ? 'Загружаем...' : 'Сменить аватарку'}
            </button>
          </div>
          <YandexLogo size={36} />
        </div>

        {error && <p className="mt-3 rounded-xl bg-[var(--cb-down-soft)] px-3 py-2 text-[12px] text-[var(--cb-down)]">{error}</p>}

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

      {/* Уведомления о марже */}
      <div className="cb-pane p-4 sm:p-6">
        <div className="flex items-center gap-2">
          <Bell size={16} />
          <h3 className="text-[15px] font-bold sm:text-[16px]">Уведомления о падении маржи</h3>
        </div>
        <>
            <p className="mt-2 text-[12px] text-[var(--cb-faint)]">Предупреждаем, если маржа товара станет ниже порога.</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-[12.5px]">
                <input type="checkbox" checked={margin.enabled} onChange={e => {
                  const next = { ...margin, enabled: e.target.checked }
                  setMargin(next); saveMargin(next)
                }} className="accent-white" />
                Включить уведомления
              </label>
              <label className="flex items-center gap-2 text-[12.5px]">
                Порог, %
                <input type="number" min={1} max={100} value={margin.threshold} onChange={e => {
                  const next = { ...margin, threshold: Math.max(1, Math.min(100, Number(e.target.value) || 12)) }
                  setMargin(next); saveMargin(next)
                }} className="cb-input !h-9 !w-20 !px-2" />
              </label>
            </div>
        </>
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
          {['sku', 'name', 'category', 'price', 'cost', 'sold', 'revenue', 'profit', 'margin'].map(k => (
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
