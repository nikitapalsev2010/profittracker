import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Product, Sale } from '../data/mockData'

export type NewProduct = Pick<
  Product,
  'name' | 'category' | 'price' | 'cost' | 'commissionPct' | 'delivery' | 'ads' | 'sold'
>

type AppContextValue = {
  products: Product[]
  sales: Sale[]
  addProduct: (input: NewProduct) => void
  removeProduct: (id: number) => void
  addSales: (items: Sale[]) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [sales, setSales] = useState<Sale[]>([])

  const addProduct = (input: NewProduct) => {
    setProducts(prev => [{
      ...input,
      id: Date.now(),
      sku: `AV-${Math.floor(1000 + Math.random() * 9000)}`,
      emoji: '📦',
      color: '#1f2023',
      returns: 0,
      trend: 0,
      status: 'active',
    }, ...prev])
  }

  const removeProduct = (id: number) => setProducts(prev => prev.filter(p => p.id !== id))
  const addSales = (items: Sale[]) => setSales(prev => [...items, ...prev])

  return (
    <AppContext.Provider value={{ products, sales, addProduct, removeProduct, addSales }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
