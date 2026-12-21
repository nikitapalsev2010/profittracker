/**
 * Вход через Яндекс ID по OAuth 2.0 (Authorization Code + PKCE).
 * Секретный ключ не нужен, поэтому всё работает в чистом фронтенде
 * (бэкенд и серверный прокси не требуются).
 */

export type YandexUser = {
  id: string
  login: string
  name: string
  email?: string
  avatar?: string
}

// Публичные ключи зашиты в сборку: деплой работает и без Environment Variables.
const CLIENT_ID = import.meta.env.VITE_YANDEX_CLIENT_ID?.trim() || '10e947d3f5574fa5927658112e09d9de'
const REDIRECT_URI_OVERRIDE = import.meta.env.VITE_YANDEX_REDIRECT_URI?.trim() || ''

// Права задаются в настройках OAuth-приложения на Яндексе. Если их не
// передавать, Яндекс выдаёт токен с правами, указанными при регистрации —
// это работает даже для приложения без включённых login:info/login:avatar.
const SCOPE = import.meta.env.VITE_YANDEX_SCOPE?.trim() || ''

const VERIFIER_KEY = 'pt_yandex_verifier'
const STATE_KEY = 'pt_yandex_state'
const USER_KEY = 'pt_yandex_user'

export const isYandexConfigured = () => CLIENT_ID.length > 0

export function redirectUri(): string {
  if (REDIRECT_URI_OVERRIDE) return REDIRECT_URI_OVERRIDE
  const base = import.meta.env.BASE_URL === './' ? '/' : import.meta.env.BASE_URL
  return `${window.location.origin}${base}`
}

function randomString(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return toBase64Url(bytes)
}

function toBase64Url(input: ArrayBuffer | Uint8Array): string {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input)
  let binary = ''
  bytes.forEach(byte => { binary += String.fromCharCode(byte) })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function sha256(value: string): Promise<string> {
  const data = new TextEncoder().encode(value)
  return toBase64Url(await crypto.subtle.digest('SHA-256', data))
}

export function loadUser(): YandexUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as YandexUser) : null
  } catch {
    return null
  }
}

export function saveUser(user: YandexUser | null) {
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
  else localStorage.removeItem(USER_KEY)
}

/** Перенаправляет пользователя на страницу входа Яндекса. */
export async function startYandexLogin(): Promise<void> {
  if (!isYandexConfigured()) throw new Error('Не задан VITE_YANDEX_CLIENT_ID')

  const verifier = randomString()
  const state = randomString()
  sessionStorage.setItem(VERIFIER_KEY, verifier)
  sessionStorage.setItem(STATE_KEY, state)

  const url = new URL('https://oauth.yandex.ru/authorize')
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('client_id', CLIENT_ID)
  url.searchParams.set('redirect_uri', redirectUri())
  if (SCOPE) url.searchParams.set('scope', SCOPE)
  url.searchParams.set('state', state)
  url.searchParams.set('code_challenge', await sha256(verifier))
  url.searchParams.set('code_challenge_method', 'S256')

  window.location.assign(url.toString())
}

type YandexInfo = {
  id?: string
  login?: string
  real_name?: string
  display_name?: string
  first_name?: string
  default_email?: string
  default_avatar_id?: string
  is_avatar_empty?: boolean
}

/**
 * Если в адресе есть code/error — это возврат из Яндекса.
 * Возвращает пользователя или выбрасывает ошибку.
 */
export async function handleYandexCallback(): Promise<YandexUser | null> {
  const params = new URLSearchParams(window.location.search)
  const code = params.get('code')
  const state = params.get('state')
  const oauthError = params.get('error')

  if (!code && !oauthError) return null

  // Сразу убираем параметры OAuth из адреса, чтобы код не остался в истории.
  params.delete('code')
  params.delete('state')
  params.delete('error')
  params.delete('error_description')
  const clean = window.location.pathname + (params.toString() ? `?${params}` : '') + window.location.hash
  window.history.replaceState(window.history.state, '', clean)

  if (oauthError) throw new Error(`Ошибка авторизации Яндекса: ${oauthError}`)

  const savedState = sessionStorage.getItem(STATE_KEY)
  const verifier = sessionStorage.getItem(VERIFIER_KEY)
  sessionStorage.removeItem(STATE_KEY)
  sessionStorage.removeItem(VERIFIER_KEY)

  if (!savedState || state !== savedState || !verifier) {
    throw new Error('Не совпало состояние OAuth — попробуйте войти снова')
  }
  if (!isYandexConfigured()) throw new Error('Не задан VITE_YANDEX_CLIENT_ID')

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code: code!,
    client_id: CLIENT_ID,
    code_verifier: verifier,
    redirect_uri: redirectUri(),
  })

  const tokenResponse = await fetch('https://oauth.yandex.ru/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
  const tokens = await tokenResponse.json().catch(() => ({}))
  if (!tokenResponse.ok || !tokens.access_token) {
    throw new Error(tokens.error_description || tokens.error || 'Не удалось получить токен Яндекса')
  }

  const infoResponse = await fetch('https://login.yandex.ru/info?format=json', {
    headers: { Authorization: `OAuth ${tokens.access_token}` },
  })
  if (!infoResponse.ok) throw new Error('Не удалось получить данные пользователя Яндекса')
  const info = (await infoResponse.json()) as YandexInfo

  const name = info.real_name || info.display_name || info.first_name || info.login || 'Пользователь Яндекса'
  const user: YandexUser = {
    id: info.id || '',
    login: info.login || '',
    name,
    email: info.default_email,
    avatar: info.default_avatar_id && !info.is_avatar_empty
      ? `https://avatars.yandex.net/get-yapic/${info.default_avatar_id}/islands-200`
      : undefined,
  }

  // Токен намеренно не сохраняем — в браузере храним только профиль.
  saveUser(user)
  return user
}
