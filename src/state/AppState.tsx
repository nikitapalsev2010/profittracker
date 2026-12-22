import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Product, Sale } from '../data/mockData'
import { useAuth } from './AuthContext'

export type NewProduct = Pick<
  Product,
  'name' | 'category' | 'price' | 'cost' | 'commissionPct' | 'delivery' | 'ads' | 'sold'
>

type Data = { products: Product[]; sales: Sale[] }

type AppContextValue = {
  products: Product[]
  sales: Sale[]
  addProduct: (input: NewProduct) => void
  removeProduct: (id: number) => void
  addSales: (items: Sale[]) => void
}

const AppContext = createContext<AppContextValue | null>(null)

const storageKey = (identity: string) => `pt_data_${identity || 'guest'}`

const load = (key: string): Data => {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Data>
      return { products: Array.isArray(parsed.products) ? parsed.products : [], sales: Array.isArray(parsed.sales) ? parsed.sales : [] }
    }
  } catch { /* повреждённые данные не ломают приложение */ }
  return { products: [], sales: [] }
}

const save = (key: string, data: Data) => {
  try { localStorage.setItem(key, JSON.stringify(data)) } catch { /* квота/приватный режим */ }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const identity = user ? (user.id || user.login) : ''
  const key = storageKey(identity)
  const [data, setData] = useState<Data>(() => load(key))

  // При смене аккаунта подгружаем данные именно этого пользователя
  useEffect(() => { setData(load(key)) }, [key])

  const commit = (update: (prev: Data) => Data) => {
    setData(prev => {
      const next = update(prev)
      save(key, next)
      return next
    })
  }

  const addProduct = (input: NewProduct) => commit(prev => ({
    ...prev,
    products: [{
      ...input,
      id: Date.now(),
      sku: `AV-${Math.floor(1000 + Math.random() * 9000)}`,
      emoji: '📦',
      color: '#1f2023',
      returns: 0,
      trend: 0,
      status: 'active',
    }, ...prev.products],
  }))

  const removeProduct = (id: number) => commit(prev => ({
    ...prev,
    products: prev.products.filter(p => p.id !== id),
  }))

  const addSales = (items: Sale[]) => commit(prev => ({ ...prev, sales: [...items, ...prev.sales] }))

  return (
    <AppContext.Provider value={{ products: data.products, sales: data.sales, addProduct, removeProduct, addSales }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
