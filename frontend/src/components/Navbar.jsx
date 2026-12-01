import { useEffect, useState } from 'react'
import { LogOut, Menu, X } from 'lucide-react'
import Brand from './Brand.jsx'
import { useI18n } from '../lib/i18n.js'

export default function Navbar({ view, user, onNavigate, onSignOut }) {
  const { language, setLanguage, t } = useI18n()
  const [open, setOpen] = useState(false)
  const links = [
    { id: 'workspace', label: t('navStudy') },
    { id: 'how', label: t('navHow') },
    { id: 'faq', label: t('navFaq') },
    { id: 'students', label: t('navStudents') },
  ]

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (e, id) => {
    e.preventDefault()
    setOpen(false)
    onNavigate(id)
  }

  const link = (l, extra = '') => (
    <a
      href={`#${l.id}`}
      onClick={(e) => go(e, l.id)}
      aria-current={l.id === 'students' && view === 'students' ? 'page' : undefined}
      className={`btn-ghost aria-[current=page]:bg-blue-100 aria-[current=page]:text-primary ${extra}`}
    >
      {l.label}
    </a>
  )

  const signOut = (extra) =>
    user && (
      <button
        type="button"
        className={`btn-secondary ${extra}`}
        onClick={() => {
          setOpen(false)
          onSignOut()
        }}
      >
        <LogOut className="size-4" aria-hidden="true" />
        {t('signOut')}
      </button>
    )

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6" aria-label={t('mainNavigation')}>
        <a href="#top" onClick={(e) => go(e, 'top')}>
          <Brand />
        </a>
        <ul className="hidden items-center lg:flex">
          {links.map((l) => (
            <li key={l.id}>{link(l, 'px-3')}</li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          {signOut('max-lg:hidden')}
          <button
            type="button"
            className="btn-secondary px-3"
            aria-label={`${t('language')}: ${language === 'ar' ? t('english') : t('arabic')}`}
            onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
          >
            {language === 'ar' ? 'English' : 'العربية'}
          </button>
          <button type="button" className="btn-primary max-[359px]:hidden" onClick={(e) => go(e, 'workspace')}>
            {t('tryNow')}
          </button>
          <button
            type="button"
            className="btn-ghost px-3 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t('closeMenu') : t('openMenu')}
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </nav>
      {open && (
        <ul id="mobile-menu" className="flex flex-col gap-1 border-t border-line bg-surface p-3 lg:hidden">
          {links.map((l) => (
            <li key={l.id}>{link(l, 'w-full justify-start')}</li>
          ))}
          {user && <li>{signOut('w-full')}</li>}
        </ul>
      )}
    </header>
  )
}
