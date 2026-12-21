import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.profittracker.app',
  appName: 'Profit Tracker',
  webDir: 'dist',
  // Приложение загружает задеплоенный сайт внутри нативного WebView —
  // без адресной строки браузера, с обновлениями без релиза в сторах.
  server: {
    url: 'https://profit-tracker1-beta.vercel.app',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
  },
  ios: {
    contentIngest: false,
    preferredContentMode: 'mobile',
  },
}

export default config
