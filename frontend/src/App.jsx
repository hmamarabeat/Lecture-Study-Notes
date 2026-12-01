import { useCallback, useEffect, useMemo, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import AuthCard from './components/AuthCard.jsx'
import Students from './components/Students.jsx'
import StudyPage from './pages/StudyPage.jsx'
import { getUser, setUser } from './lib/session.js'
import { saveSession } from './lib/storage.js'
import { scrollToId } from './lib/scroll.js'
import { DEMO } from './lib/api.js'
import { createTranslator, LanguageContext, loadLanguage, saveLanguage } from './lib/i18n.js'

const viewFromHash = () => (window.location.hash === '#students' ? 'students' : 'study')

export default function App() {
  const [view, setView] = useState(viewFromHash)
  const [user, setUserState] = useState(getUser)
  const [notice, setNotice] = useState('')
  const [target, setTarget] = useState(null)
  const [language, setLanguageState] = useState(loadLanguage)
  const t = useMemo(() => createTranslator(language), [language])
  // يتغيّر عند تسجيل الخروج ليبدأ الملخّص من جديد على الأجهزة المشتركة
  const [studyKey, setStudyKey] = useState(0)

  useEffect(() => {
    const sync = () => setView(viewFromHash())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    if (target) scrollToId(target.id)
  }, [target])

  const navigate = useCallback((id) => {
    const next = id === 'students' ? 'students' : 'study'
    try {
      window.history.pushState(null, '', next === 'students' ? '#students' : '#study')
    } catch {
      // بعض البيئات المعزولة تمنع تعديل العنوان
    }
    setView(next)
    setTarget({ id: next === 'students' ? 'top' : id })
  }, [])

  useEffect(() => {
    const sync = () => setView(viewFromHash())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    document.title = language === 'ar'
      ? 'ملخّص المحاضرات | مراجعة واختبار وسجلات طلاب'
      : 'Lecture Study Notes | Review, Quiz and Student Records'
    const description = document.querySelector('meta[name="description"]')
    if (description) {
      description.content = language === 'ar'
        ? 'حوّل المحاضرات إلى 5 أفكار مفصلة وبطاقات مصطلحات واختبار من 20 سؤالاً.'
        : 'Turn lectures into 5 detailed ideas, flashcards, and a 20-question review quiz.'
    }
    saveLanguage(language)
  }, [language])

  const setLanguage = useCallback((value) => {
    setLanguageState(value === 'en' ? 'en' : 'ar')
  }, [])

  const signOut = useCallback((message = '') => {
    setUser(null)
    setUserState(null)
    setNotice(message)
  }, [])
  const expire = useCallback((message) => signOut(message), [signOut])

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <div className="screen-only min-h-screen overflow-x-clip">
        <Navbar
          view={view}
          user={user}
          onNavigate={navigate}
          onSignOut={() => {
            signOut()
            saveSession(null)
            setStudyKey((k) => k + 1)
          }}
        />
        {DEMO && <p className="bg-warn-bg px-4 py-2 text-center text-xs font-bold text-warn">{t('demoBanner')}</p>}
        <main id="top" className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
          <StudyPage key={studyKey} active={view === 'study'} />
          {view === 'students' && (
            <div className="pt-10">
              {user ? (
                <Students key={user.token} user={user} onExpired={expire} />
              ) : (
                <AuthCard
                  notice={notice}
                  onLogin={(next) => {
                    setUser(next)
                    setUserState(next)
                    setNotice('')
                  }}
                />
              )}
            </div>
          )}
        </main>
        <Footer onNavigate={navigate} />
      </div>
    </LanguageContext.Provider>
  )
}
