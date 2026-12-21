import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Users as UsersIcon, RefreshCw, Search, Database, ExternalLink,
  Mail, CalendarDays, LogIn, ShieldCheck,
} from 'lucide-react'
import { fetchUsers, isSupabaseConfigured, type DbUser } from '../lib/supabase'

const dateFmt = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
})

export default function Users() {
  const configured = isSupabaseConfigured()
  const [rows, setRows] = useState<DbUser[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const load = useCallback(async () => {
    if (!configured) return
    setLoading(true)
    setError(null)
    try {
      setRows(await fetchUsers())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось загрузить пользователей')
    } finally {
      setLoading(false)
    }
  }, [configured])

  useEffect(() => { void load() }, [load])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(u => [u.name, u.login, u.email].some(v => v?.toLowerCase().includes(q)))
  }, [rows, query])

  const weekCount = rows.filter(u => Date.now() - new Date(u.last_sign_in_at).getTime() < 7 * 86400000).length
  const emailCount = rows.filter(u => u.email).length

  return (
    <div className="space-y-6 animate-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="heading text-[26px] font-extrabold tracking-tight">Пользователи</h2>
          <p className="text-[13.5px] text-[var(--cb-faint)] mt-1">Все, кто вошёл через Яндекс ID</p>
        </div>
        {configured && <button onClick={load} className="cb-btn"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} />Обновить</button>}
      </div>

      {!configured ? (
        <div className="cb-pane p-7 max-w-3xl">
          <div className="w-12 h-12 rounded-2xl bg-[#1a2b23] grid place-items-center text-[var(--brand)] mb-4"><Database size={22} /></div>
          <h3 className="heading text-[18px] font-extrabold">Подключите Supabase</h3>
          <p className="text-[12.5px] text-[var(--cb-faint)] mt-1.5 leading-relaxed">
            После входа профиль пользователя сохраняется в базу, и вы видите список здесь и в таблице Supabase.
          </p>
          <ol className="mt-5 space-y-3 text-[12.5px] text-[#4d5666] list-decimal pl-5 leading-relaxed">
            <li>Создайте проект на <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-[var(--brand)] font-bold inline-flex items-center gap-1">supabase.com <ExternalLink size={12} /></a></li>
            <li>В разделе <b>SQL Editor</b> выполните файл <code className="bg-[#1a1b1e] px-1.5 py-0.5 rounded text-[11.5px]">supabase/migrations/001_yandex_users.sql</code></li>
            <li>В <b>Project Settings → API</b> скопируйте Project URL и anon key</li>
            <li>Запишите их в <code className="bg-[#1a1b1e] px-1.5 py-0.5 rounded text-[11.5px]">.env</code> как <b>VITE_SUPABASE_URL</b> и <b>VITE_SUPABASE_ANON_KEY</b>, пересоберите проект</li>
          </ol>
          <div className="flex items-center gap-2 mt-5 p-3 rounded-xl bg-[#2b2519] border border-[#4a3d1f] text-[11.5px] text-[#e8c46a]">
            <ShieldCheck size={15} /> Список users виден по anon-ключу. Для публичного сервиса защитите чтение через сервер с service_role.
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: UsersIcon, label: 'Всего пользователей', value: String(rows.length), tone: '#1a2b23', color: '#00a340' },
              { icon: LogIn, label: 'Входили за 7 дней', value: String(weekCount), tone: '#22202e', color: '#7c6bf5' },
              { icon: Mail, label: 'С email', value: String(emailCount), tone: '#e6f4ff', color: '#2d8fe8' },
            ].map(s => {
              const Icon = s.icon
              return (
                <div key={s.label} className="cb-pane p-4 flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl grid place-items-center flex-shrink-0" style={{ background: s.tone, color: s.color }}><Icon size={19} /></div>
                  <div><p className="text-[11.5px] text-[var(--cb-faint)] font-medium">{s.label}</p><p className="heading text-[21px] font-extrabold">{s.value}</p></div>
                </div>
              )
            })}
          </div>

          <div className="cb-pane overflow-hidden">
            <div className="p-4 border-b border-[var(--line)] flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 bg-[#161719] border border-[var(--line)] rounded-xl px-3.5 h-10 w-full sm:w-72 focus-within:border-[var(--brand)] focus-within:bg-[#141518] transition-colors">
                <Search size={16} className="text-[var(--cb-faint)]" />
                <input className="bg-transparent outline-none text-[13px] w-full placeholder:text-[var(--cb-faint)]"
                  placeholder="Имя, логин или email..." value={query} onChange={e => setQuery(e.target.value)} />
              </label>
              <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="cb-btn ml-auto">
                <Database size={16} /> Открыть Supabase <ExternalLink size={13} />
              </a>
            </div>

            {error && <div className="m-4 rounded-xl bg-[#2b1c1c] border border-[#4a2a2a] p-3 text-[12px] text-[var(--cb-down)]">{error}</div>}

            {rows.length === 0 && !loading ? (
              <div className="px-5 py-16 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#161719] grid place-items-center mx-auto mb-3 text-[var(--cb-faint)]"><UsersIcon size={22} /></div>
                <p className="text-[14px] font-bold">Пользователей пока нет</p>
                <p className="text-[12px] text-[var(--cb-faint)] mt-1.5">Они появятся здесь после первого входа через Яндекс</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-[12.5px] min-w-[720px]">
                  <thead>
                    <tr className="text-[10.5px] uppercase tracking-wide text-[var(--cb-faint)] border-b border-[var(--line)] bg-[#111215]">
                      <th className="text-left font-bold px-5 py-3">Пользователь</th>
                      <th className="text-left font-bold px-4 py-3">Email</th>
                      <th className="text-left font-bold px-4 py-3">Последний вход</th>
                      <th className="text-right font-bold px-5 py-3">Входов</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map(u => (
                      <tr key={u.id} className="border-b border-[#242528] last:border-0 hover:bg-[#141518] transition-colors">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            {u.avatar
                              ? <img src={u.avatar} alt="" className="w-9 h-9 rounded-xl object-cover flex-shrink-0" />
                              : <div className="avatar w-9 h-9 bg-gradient-to-br from-[#7c6bf5] to-[#4b8cf7] text-[12px]">{u.name.slice(0, 1).toUpperCase()}</div>}
                            <div className="min-w-0">
                              <p className="font-semibold truncate max-w-[220px]">{u.name}</p>
                              <p className="text-[10.5px] text-[var(--cb-faint)]">@{u.login}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[var(--cb-muted)]">{u.email || '—'}</td>
                        <td className="px-4 py-3 text-[var(--cb-muted)] flex items-center gap-1.5"><CalendarDays size={13} className="text-[var(--cb-faint)]" />{dateFmt.format(new Date(u.last_sign_in_at))}</td>
                        <td className="text-right px-5 py-3"><span className="chip chip-green">{u.sign_in_count}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {visible.length === 0 && <div className="py-12 text-center text-[13px] text-[var(--cb-faint)]">Ничего не найдено</div>}
              </div>
            )}
            <div className="px-5 py-3 border-t border-[var(--line)] text-[11.5px] text-[var(--cb-faint)]">Показано {visible.length} из {rows.length} · данные таблицы yandex_users в Supabase</div>
          </div>
        </>
      )}
    </div>
  )
}
