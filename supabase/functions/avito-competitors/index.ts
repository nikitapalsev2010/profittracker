// Supabase Edge Function: реальные объявления и фото с Авито по запросу пользователя.
// Ищет через Яндекс.Картинки (site:avito.ru), проверяет фото и отдаёт их в base64,
// чтобы браузер не блокировал загрузку фото с img.avito.st.

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

type Item = { image: string; title: string; url: string }

const decode = (s: string) => s
  .replace(/&quot;/g, '"')
  .replace(/&amp;/g, '&')
  .replace(/&#39;/g, "'")
  .replace(/&nbsp;/g, ' ')

const toDataUrl = (bytes: Uint8Array, type: string) => {
  let binary = ''
  const chunk = 0x8000
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return `data:${type};base64,${btoa(binary)}`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  try {
    const { query } = await req.json() as { query?: string }
    const q = String(query || '').trim()
    if (!q) return new Response(JSON.stringify({ items: [] }),
      { headers: { ...cors, 'Content-Type': 'application/json' } })

    const target = `https://yandex.ru/images/search?text=${encodeURIComponent(`site:avito.ru ${q}`)}`
    const pageResponse = await fetch(target, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        'Accept-Language': 'ru-RU,ru;q=0.9',
      },
    })
    if (!pageResponse.ok) throw new Error(`Яндекс вернул ${pageResponse.status}`)
    const page = decode(await pageResponse.text())

    const pattern = /"origUrl":"(https:\/\/[^"]*img\.avito\.st[^"]*)"[\s\S]{0,1600}?"snippet":\{"title":"([^"]*)","domain":"avito\.ru","url":"([^"]*)"/g
    const seen = new Set<string>()
    const items: Item[] = []

    for (const match of page.matchAll(pattern)) {
      const source = match[1]
      if (seen.has(source)) continue
      seen.add(source)

      // Часть ссылок в выдаче уже протухла — берём только живые фото
      const photo = await fetch(source, { headers: { 'User-Agent': 'Mozilla/5.0' } })
      const type = photo.headers.get('content-type') || ''
      if (!photo.ok || !type.startsWith('image/')) continue
      const bytes = new Uint8Array(await photo.arrayBuffer())
      if (bytes.length > 400_000) continue

      items.push({
        image: toDataUrl(bytes, type),
        title: (match[2].split(' - ')[0] || q).trim(),
        url: match[3].replace(/\\\//g, '/'),
      })
      if (items.length >= 6) break
    }

    return new Response(JSON.stringify({ items }),
      { headers: { ...cors, 'Content-Type': 'application/json' } })
  } catch (error) {
    return new Response(JSON.stringify({ items: [], error: String(error) }),
      { status: 200, headers: { ...cors, 'Content-Type': 'application/json' } })
  }
})
