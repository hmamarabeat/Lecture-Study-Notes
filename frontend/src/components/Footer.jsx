import { ShieldCheck } from 'lucide-react'
import Brand from './Brand.jsx'
import { useI18n } from '../lib/i18n.js'

export default function Footer({ onNavigate }) {
  const { t } = useI18n()
  const links = [
    { id: 'workspace', label: t('navStudy') },
    { id: 'how', label: t('navHow') },
    { id: 'faq', label: t('navFaq') },
    { id: 'students', label: t('navStudents') },
  ]
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-4 py-8 text-center sm:px-6">
        <Brand />
        <p className="flex items-start gap-2 text-sm text-muted">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden="true" />
          {t('footerPrivacy')}
        </p>
        <p className="text-xs text-muted">{t('footerGemini')}</p>
        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold">
          {links.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate(l.id)
                }}
                className="inline-block py-2 hover:text-primary"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted">{t('copyright')}</p>
      </div>
    </footer>
  )
}
