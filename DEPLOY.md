# Деплой Profit Tracker

Это статический SPA-фронтенд: сервер и база данных не нужны. Готовая production-сборка лежит в папке `dist/`.

## Вариант 1. Vercel (быстрее всего)

**Через сайт:**
1. Зайдите на https://vercel.com/new и авторизуйтесь (GitHub / Google / email).
2. Нажмите **Add New → Project** и импортируйте репозиторий с кодом, либо перетащите папку `dist/` в окно деплоя на https://vercel.com/new.
3. Если импортируете репозиторий: Vercel сам определит Vite. Настройки подхватятся из `vercel.json`:
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Если деплоите **из репозитория**, добавьте в Project Settings → Environment Variables переменные из `.env.example`:
   - `VITE_YANDEX_CLIENT_ID`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   
   `.env` в репозиторий не попадает (добавлен в `.gitignore`). Если просто перетаскиваете готовую папку `dist/`, переменные уже вшиты в сборку и ничего задавать не нужно.
5. Нажмите **Deploy**. Готово — адрес вида `https://profit-tracker-xxx.vercel.app`. Плашки «Powered by Vercel» на сайте не будет.

**Через CLI:**
```bash
npx vercel login
npx vercel --prod
```

## Вариант 2. Netlify

**Перетаскиванием (без репозитория):**
1. Откройте https://app.netlify.com/drop.
2. Перетащите папку `dist/` в окно браузера.
3. Сразу получите публичный адрес вида `https://random-name.netlify.app`.

**Через CLI:**
```bash
npx netlify-cli login
npx netlify-cli deploy --prod --dir=dist
```

**Из репозитория:**
- Build command: `npm run build`
- Publish directory: `dist`

## Вариант 3. GitHub Pages

1. Создайте публичный репозиторий на GitHub.
2. В `package.json` добавьте скрипт:
   ```json
   "deploy": "gh-pages -d dist"
   ```
   и установите `npm i -D gh-pages`.
3. Выполните `npm run build && npm run deploy`.
4. В репозитории: **Settings → Pages → Source: Deploy from a branch → gh-pages / root**.

В `vite.config.ts` уже указано `base: './'`, поэтому приложение корректно работает и по пути вида `https://username.github.io/repo/`.

## Локальная проверка сборки

```bash
npm run build
npm run preview
# http://localhost:4173
```

## Список пользователей (Supabase)

1. Создайте проект на https://supabase.com и выполните SQL из `supabase/migrations/001_yandex_users.sql` в **SQL Editor**.
2. В **Project Settings → API** скопируйте Project URL и anon key.
3. Заполните `VITE_SUPABASE_URL` и `VITE_SUPABASE_ANON_KEY` в `.env` перед сборкой (или добавьте их в env-настройки хостинга и соберите на сервере).
4. После деплоя вход через Яндекс будет записывать профиль в таблицу `yandex_users`; список доступен в разделе «Пользователи» и в Table Editor Supabase.

## Вход через Яндекс на деплое

1. Зарегистрируйте приложение на https://oauth.yandex.ru/client/new.
2. В настройках приложения укажите Redirect URI, равный адресу деплоя с завершающим слешем, например `https://your-site.com/` (для Vercel/Netlify) или `http://localhost:5173/` для локальной разработки.
3. В настройках проекта хостинга добавьте переменную окружения `VITE_YANDEX_CLIENT_ID` со значением Client ID из Яндекс OAuth.
4. Пересоберите проект (`npm run build`) — переменная подставится в клиентский код на этапе сборки.

Без заданного `VITE_YANDEX_CLIENT_ID` кнопка входа показывает подсказку по настройке, само приложение при этом работает в обычном режиме.

## Важно

- Сервер не требуется; единственная переменная окружения — `VITE_YANDEX_CLIENT_ID`.
- Все данные при первом входе нулевые; товары добавляются в интерфейсе и хранятся в состоянии браузера (до перезагрузки страницы).
- Для сохранения данных между сессиями и реального импорта из Avito потребуется бэкенд — его можно добавить следующим этапом.
