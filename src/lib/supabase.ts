import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { YandexUser } from './yandexAuth'

const URL = import.meta.env.VITE_SUPABASE_URL?.trim() || 'https://fisdzhogcbabryldeo.supabase.co'
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || 'sb_publishable_yjkzZKvaCjTEcBz6A4LdnA_pWL1A9zu'
const ANON_KEY = SUPABASE_ANON_KEY

export const supabase: SupabaseClient | null = URL && ANON_KEY ? createClient(URL, ANON_KEY) : null

export const isSupabaseConfigured = () => supabase !== null

export type DbUser = {
  id: string
  yandex_id: string | null
  login: string
  name: string
  email: string | null
  avatar: string | null
  sign_in_count: number
  last_sign_in_at: string
  created_at: string
}

/** Фиксирует вход пользователя в Supabase (upsert по yandex_id). */
export async function recordSignIn(user: YandexUser): Promise<void> {
  if (!supabase) return

  const row = {
    yandex_id: user.id || user.login,
    login: user.login,
    name: user.name,
    email: user.email || null,
    avatar: user.avatar || null,
  }

  // Основной путь: SQL-функция из migration 001 (увеличивает счётчик входов).
  const { error: rpcError } = await supabase.rpc('upsert_yandex_user', {
    p_yandex_id: row.yandex_id,
    p_login: row.login,
    p_name: row.name,
    p_email: row.email,
    p_avatar: row.avatar,
  })

  if (!rpcError) return

  // Запасной путь: прямой upsert, если функция не создана/недоступна.
  const { error } = await supabase.from('yandex_users').upsert(row, { onConflict: 'yandex_id' })
  if (error) {
    console.warn('Не удалось сохранить пользователя в Supabase:', rpcError.message, error.message)
    throw new Error(error.message)
  }
}

/** Загружает файл аватарки в Supabase Storage и возвращает публичный URL. */
export async function uploadAvatar(userId: string, file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase не настроен')

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
  const path = `${userId}-${Date.now()}.${ext}`

  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, file, { contentType: file.type, cacheControl: '3600', upsert: true })
  if (error) throw new Error(error.message)

  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  return data.publicUrl
}

/** Сохраняет URL аватарки в профиле пользователя. */
export async function updateAvatarUrl(userId: string, url: string): Promise<void> {
  if (!supabase) return
  const { error } = await supabase
    .from('yandex_users')
    .update({ avatar: url })
    .eq('yandex_id', userId)
  if (error) throw new Error(error.message)
}

export async function fetchUsers(): Promise<DbUser[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('yandex_users')
    .select('*')
    .order('last_sign_in_at', { ascending: false })
  if (error) throw new Error(error.message)
  return (data || []) as DbUser[]
}
