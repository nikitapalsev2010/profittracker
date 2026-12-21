/** Настройки пользователя, хранящиеся в браузере (денные не передаются на сервер). */

export type MarginSettings = { enabled: boolean; threshold: number }
const MARGIN_KEY = 'pt_margin_settings'
const API_KEY = 'pt_api_key'
const METRICS_KEY = 'pt_custom_metrics'

export const DEFAULT_METRICS = ['sku', 'name', 'price', 'sold', 'revenue', 'profit', 'margin']

const read = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const write = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value))

export const loadMargin = () => read<MarginSettings>(MARGIN_KEY, { enabled: false, threshold: 12 })
export const saveMargin = (v: MarginSettings) => write(MARGIN_KEY, v)

export const loadApiKey = () => {
  const raw = localStorage.getItem(API_KEY)
  if (raw) return raw
  const key = 'pt_live_' + crypto.randomUUID().replace(/-/g, '').slice(0, 24)
  localStorage.setItem(API_KEY, key)
  return key
}

export const loadMetrics = () => read<string[]>(METRICS_KEY, DEFAULT_METRICS)
export const saveMetrics = (v: string[]) => write(METRICS_KEY, v)
