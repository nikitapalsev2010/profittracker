import { AlertCircle, ExternalLink, Copy } from 'lucide-react'
import SignIn1 from './ui/modern-stunning-sign-in'
import YandexLogo from './ui/yandex-logo'
import { useAuth } from '../state/AuthContext'
import { redirectUri } from '../lib/yandexAuth'

export default function AuthModal() {
  const { modalOpen, closeModal, login, error, configured } = useAuth()
  if (!modalOpen) return null

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-[#121212]">
      <button
        onClick={closeModal}
        className="absolute right-5 top-5 z-20 rounded-full border border-white/10 px-4 py-2 text-sm text-gray-400 hover:text-white transition"
      >
        Закрыть
      </button>

      <SignIn1 onSignIn={login} />

      {error && (
        <div className="mx-auto -mt-6 mb-8 flex max-w-sm items-start gap-2 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
          {error}
        </div>
      )}

      {!configured && (
        <div className="mx-auto mb-10 max-w-sm rounded-xl border border-white/10 bg-white/5 p-4 text-[12px] text-gray-300">
          <div className="mb-2 flex items-center gap-2 font-bold text-white">
            <AlertCircle size={15} /> Нужна настройка OAuth-приложения
          </div>
          <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed">
            <li>Создайте приложение на <a href="https://oauth.yandex.ru/client/new" target="_blank" rel="noreferrer" className="font-bold text-white underline inline-flex items-center gap-1">oauth.yandex.ru/client/new <ExternalLink size={11} /></a></li>
            <li>Добавьте Redirect URI (точно как ниже) в разделе «Платформы → Веб-сервисы».</li>
            <li>Запишите Client ID в <code className="font-bold">.env</code> как <code className="font-bold">VITE_YANDEX_CLIENT_ID=...</code> и перезапустите приложение.</li>
          </ol>
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2">
            <code className="flex-1 break-all text-[10.5px] text-gray-300">{redirectUri()}</code>
            <button onClick={() => navigator.clipboard?.writeText(redirectUri())} className="text-gray-300 hover:text-white" title="Скопировать"><Copy size={14} /></button>
          </div>
        </div>
      )}

      <div className="pb-10 text-center text-[11px] text-gray-600">
        <span className="inline-flex items-center gap-1.5"><YandexLogo size={14} /> Вход через Яндекс ID</span>
      </div>
    </div>
  )
}
