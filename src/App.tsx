import { useState } from 'react'
import Layout from './components/Layout'
import type { Page } from './components/types'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Calculator from './pages/Calculator'
import Users from './pages/Users'
import Profile from './pages/Profile'
import { AppProvider } from './state/AppState'
import { AuthProvider, useAuth } from './state/AuthContext'
import AuthModal from './components/AuthModal'
import SignIn1 from './components/ui/modern-stunning-sign-in'
import { STYLE as CORBEL_STYLE } from './components/ui/corbel-sales-dashboard'
import Dither from './components/ui/Dither'
import InstallPWA from './components/InstallPWA'

function AppShell() {
  const [page, setPage] = useState<Page>('dashboard')
  const { user, login, status } = useAuth()

  // Первый экран — авторизация. Приложение доступно только после входа.
  if (!user) {
    return (
      <>
        <SignIn1 onSignIn={login} loading={status === 'loading'} />
        <AuthModal />
      </>
    )
  }

  return (
    <div className="relative z-10">
      {/* Ретро dither-фон: на Обзоре заметнее, на остальных вкладках тоньше */}
      <div className={`pointer-events-none fixed inset-0 -z-10 ${page === 'dashboard' ? 'opacity-[0.55]' : 'opacity-[0.25]'}`}>
        <Dither
          waveColor="#bcbcbc"
          backgroundColor="#120f17"
          ditherMode="bayer"
          colorNum={4}
          pixelSize={3}
          waveSpeed={0.05}
          waveFrequency={3}
          waveAmplitude={0.3}
          mouseEffect="erase"
          mouseRadius={0.3}
          enableMouseInteraction
          clickRipple
          intro={false}
          dpr={1}
        />
      </div>
      <Layout page={page} onNavigate={setPage}>
        {page === 'dashboard' && <Dashboard />}
        {page === 'products' && <Products />}
        {page === 'calculator' && <Calculator />}
        {page === 'users' && <Users />}
        {page === 'profile' && <Profile />}
      </Layout>
      <AuthModal />
      <InstallPWA />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <div className="cb relative min-h-screen" data-theme="light" data-palette="mono">
          <style>{CORBEL_STYLE}</style>
          <div className="relative z-10">
            <AppShell />
          </div>
        </div>
      </AppProvider>
    </AuthProvider>
  )
}
