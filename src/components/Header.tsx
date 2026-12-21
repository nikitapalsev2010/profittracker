import { useEffect, useState } from 'react'
import { Bell, Search, LogOut } from 'lucide-react'
import type { Page } from './types'
import { useAuth } from '../state/AuthContext'
import YandexLogo from './ui/yandex-logo'

const titles: Record<Page, string> = {
  dashboard: 'Обзор',
  products: 'Товары',
  calculator: 'Калькулятор прибыли',
  users: 'Пользователи',
  profile: 'Личный кабинет',
}

export default function Header({ page }: { page: Page }) {
  const { user, openModal, logout } = useAuth()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const main = document.querySelector('main')
      setScrolled(window.scrollY > 8 || (main?.scrollTop ?? 0) > 8)
    }
    // capture: ловим и скролл окна, и скролл внутренней области main
    window.addEventListener('scroll', onScroll, true)
    onScroll()
    return () => window.removeEventListener('scroll', onScroll, true)
  }, [page])

  return (
    <header className={`sticky top-0 z-20 h-[64px] sm:h-[74px] flex items-center gap-3 px-4 sm:gap-4 sm:px-8 overflow-hidden border-b transition-[background-color,backdrop-filter,box-shadow,border-color] duration-300 ${
      scrolled
        ? 'bg-[var(--cb-glass-2)] backdrop-blur-2xl shadow-[0_10px_30px_-12px_rgba(0,0,0,.85)] border-[var(--cb-line-2)]'
        : 'bg-[var(--cb-glass)] backdrop-blur-md border-[var(--cb-line)]'
    }`}>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-[11px] text-[var(--cb-faint)] font-medium">
          <span>ProfitTracker</span><span>/</span><span className="text-[var(--cb-muted)]">{titles[page]}</span>
        </div>
        <h1 className="heading text-[16px] sm:text-[18px] font-extrabold tracking-tight truncate">{titles[page]}</h1>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <label className="hidden md:flex items-center gap-2 bg-[var(--cb-well)] border border-[var(--cb-line)] rounded-full px-3.5 h-10 w-40 lg:w-56 focus-within:border-[var(--cb-text)] transition-colors">
          <Search size={16} className="text-[var(--cb-faint)]" />
          <input className="bg-transparent outline-none text-[13px] w-full placeholder:text-[var(--cb-faint)]" placeholder="Поиск по товарам..." />
          <kbd className="text-[10px] text-[var(--cb-faint)] border border-[var(--cb-line)] rounded px-1.5 py-0.5">⌘K</kbd>
        </label>

        <button className="relative w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0 rounded-full border border-[var(--cb-line)] grid place-items-center text-[var(--cb-muted)] hover:bg-[var(--cb-well)] transition-colors" title="Уведомления">
          <Bell size={18} />
          <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[var(--cb-down)] border-2 border-white" />
        </button>

        <div className="flex items-center gap-2.5 pl-1 sm:pl-3 sm:border-l border-[var(--cb-line)]">
          {user ? (
            <>
              {user.avatar
                ? <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
                : <div className="avatar w-9 h-9 bg-[var(--cb-primary-soft)] text-[12px]">{user.name.slice(0, 1).toUpperCase()}</div>}
              <div className="hidden sm:block leading-tight max-w-[150px]">
                <p className="text-[12.5px] font-bold truncate">{user.name}</p>
                <p className="text-[10.5px] text-[var(--cb-faint)] truncate">@{user.login}</p>
              </div>
              <button onClick={logout} title="Выйти" className="text-[var(--cb-faint)] hover:text-[var(--cb-down)] transition-colors"><LogOut size={17} /></button>
            </>
          ) : (
            <button onClick={openModal} className="flex items-center gap-2.5 rounded-full border border-[#2a2a2d] bg-[#0f1012] hover:bg-[#1a1b1e] px-2.5 sm:px-3 py-1.5 transition-colors flex-shrink-0"
              style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,.06), 0 6px 16px -10px rgba(0,0,0,.9)' }}>
              <YandexLogo size={28} />
              <span className="hidden sm:block text-[13px] font-extrabold whitespace-nowrap text-white tracking-tight">Войти с Яндексом</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
