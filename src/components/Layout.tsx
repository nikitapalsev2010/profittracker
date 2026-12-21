import type { ReactNode } from 'react'
import Header from './Header'
import BottomNav from './BottomNav'
import type { Page } from './types'

export default function Layout({ page, onNavigate, children }: {
  page: Page
  onNavigate: (p: Page) => void
  children: ReactNode
}) {
  // На десктобе Обзор занимает ровно экран, на телефоне — обычная прокрутка с комфортными отступами
  const fitScreen = page === 'dashboard'
  return (
    <div className={`flex flex-col bg-transparent ${fitScreen ? 'h-[100dvh] overflow-hidden max-xl:h-auto max-xl:overflow-visible' : 'min-h-[100dvh]'}`}>
      <Header page={page} />
      <main className={`mx-auto flex w-full max-w-[1500px] flex-1 flex-col px-3 pt-4 sm:px-8 sm:pt-7 ${fitScreen ? 'min-h-0 overflow-y-auto max-xl:overflow-visible' : ''}`}>{children}</main>
      {/* Отступ под нижнюю навигацию */}
      <div className="h-[100px] shrink-0 sm:h-[112px]" aria-hidden="true" />
      <BottomNav page={page} onNavigate={onNavigate} />
    </div>
  )
}
