import { } from 'react';
import './App.css';
import { SchedulePlanner } from './features/schedule/containers/schedule-planner';
import { I18nProvider, useI18n } from './lib/i18n';
import { AuthProvider, useAuth } from './lib/auth';
import { LoginForm } from './components/login-form';

function Header() {
  const { lang, setLang, t } = useI18n()
  const { user, logout, isAuthenticated } = useAuth()
  
  return (
    <div className="flex items-center justify-between bg-black">
      <div />
      <div className="flex items-center gap-2">
        {isAuthenticated && (
          <>
            <span className="text-white text-sm">{user?.name}</span>
            <button 
              className="px-3 py-1 rounded bg-[#DA70D6] text-white hover:bg-[#E682DA]" 
              onClick={logout}
            >
              {t('logout')}
            </button>
          </>
        )}
        <button aria-label="Nederlands" className={`px-2 py-1 rounded ${lang==='nl' ? 'bg-[#DA70D6]' : 'bg-[#DA70D6]/70'} text-white hover:bg-[#E682DA]`} onClick={() => setLang('nl')}>
          🇳🇱
        </button>
        <button aria-label="English" className={`px-2 py-1 rounded ${lang==='en' ? 'bg-[#DA70D6]' : 'bg-[#DA70D6]/70'} text-white hover:bg-[#E682DA]`} onClick={() => setLang('en')}>
          🇬🇧
        </button>
      </div>
    </div>
  )
}

function Footer() {
  const { t } = useI18n()
  return (
    <div className="mt-6 text-center text-xs text-white/80">
      {t('createdBy')}
    </div>
  )
}

function AppContent() {
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <LoginForm />
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <Header />
      <div className="overflow-hidden py-2 bg-black">
        <div className="flex whitespace-nowrap will-change-transform animate-[marquee_20s_linear_infinite]">
          <div className="flex text-6xl font-bold shrink-0">
            <span className="text-black" style={{ WebkitTextStroke: '1px white', textStroke: '1px white' }}>FIND</span><span className="text-white">IT.</span><span className="text-black" style={{ WebkitTextStroke: '1px white', textStroke: '1px white' }}>TRAIN</span><span className="text-white">IT.</span><span className="text-black" style={{ WebkitTextStroke: '1px white', textStroke: '1px white' }}>WORK</span><span className="text-white">IT.</span>
          </div>
          <div className="flex text-6xl font-bold shrink-0" aria-hidden="true">
            <span className="text-black" style={{ WebkitTextStroke: '1px white', textStroke: '1px white' }}>FIND</span><span className="text-white">IT.</span><span className="text-black" style={{ WebkitTextStroke: '1px white', textStroke: '1px white' }}>TRAIN</span><span className="text-white">IT.</span><span className="text-black" style={{ WebkitTextStroke: '1px white', textStroke: '1px white' }}>WORK</span><span className="text-white">IT.</span>
          </div>
        </div>
      </div>
      <SchedulePlanner />
      <Footer />
    </div>
  );
}

function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </I18nProvider>
  )
}

export default App;
