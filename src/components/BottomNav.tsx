import { useRef, useState } from 'react'
import LiquidGlassTabBar, { type LiquidGlassTabItem } from './ui/liquid-glass-tab-bar'
import type { Page } from './types'
import { HomeIcon } from './ui/home-icon'
import { BoxesIcon, type BoxesIconHandle } from './ui/boxes-icon'
import { CalculatorIcon, type CalculatorIconHandle } from './ui/calculator-icon'
import { UserIcon } from './ui/user-icon'

export default function BottomNav({ page, onNavigate }: {
  page: Page
  onNavigate: (p: Page) => void
}) {
  const boxesRef = useRef<BoxesIconHandle>(null)
  const calcRef = useRef<CalculatorIconHandle>(null)
  const [homeKey, setHomeKey] = useState(0)
  const [profileKey, setProfileKey] = useState(0)

  const handlePress = (id: string) => {
    if (id === 'dashboard') setHomeKey(k => k + 1)
    if (id === 'profile') setProfileKey(k => k + 1)
    if (id === 'products') boxesRef.current?.startAnimation()
    if (id === 'calculator') calcRef.current?.startAnimation()
  }

  const items: LiquidGlassTabItem[] = [
    { id: 'dashboard', label: 'Обзор', icon: <HomeIcon key={homeKey} size={22} /> },
    { id: 'products', label: 'Товары', icon: <BoxesIcon ref={boxesRef} size={22} /> },
    { id: 'calculator', label: 'Калькулятор', icon: <CalculatorIcon ref={calcRef} size={22} /> },
    { id: 'profile', label: 'Кабинет', icon: <UserIcon key={profileKey} size={22} /> },
  ]

  return (
    <div className="fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 mx-auto flex justify-center px-3">
      <LiquidGlassTabBar
        value={page}
        onChange={(id) => onNavigate(id as Page)}
        onTabPress={handlePress}
        items={items}
        className="max-w-[480px]"
      />
    </div>
  )
}
