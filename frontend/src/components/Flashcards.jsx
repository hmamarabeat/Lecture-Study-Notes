import { useState } from 'react'
import { BookMarked, CheckCircle2, Circle, RefreshCw } from 'lucide-react'
import CopyButton from './CopyButton.jsx'
import { useI18n } from '../lib/i18n.js'

export default function Flashcards({ terms, memorized, onToggle }) {
  const { t } = useI18n()
  const [flipped, setFlipped] = useState({})
  const done = terms.filter((term) => memorized[term.id]).length

  return (
    <section id="terms" className="card" aria-labelledby="terms-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="terms-title" className="section-title flex items-center gap-3">
          <span className="icon-box bg-teal-50 text-teal-700"><BookMarked className="size-5" aria-hidden="true" /></span>
          {t('termsTitle')}
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800">
            {t('memorizedCount', { done, total: terms.length })}
          </span>
          <CopyButton label={t('copyTerms')} text={terms.map((term) => `${term.term}: ${term.definition}`).join('\n')} />
        </div>
      </div>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {terms.map((term) => {
          const open = Boolean(flipped[term.id])
          const known = Boolean(memorized[term.id])
          return (
            <li key={term.id} className="flex min-w-0 flex-col gap-2">
              <button
                type="button"
                data-testid="flashcard"
                aria-expanded={open}
                onClick={() => setFlipped({ ...flipped, [term.id]: !open })}
                className="flip flex-1 rounded-2xl text-center"
              >
                {/* الوجهان في نفس خانة الشبكة، فيأخذ الكرت ارتفاع الأطول دون قص */}
                <span className={`flip-inner ${open ? 'is-open' : ''}`}>
                  <span aria-hidden={open} className={`flip-face border-2 ${known ? 'border-teal bg-teal-50' : 'border-line bg-surface'}`}>
                    <span dir="auto" className="text-lg font-extrabold break-words">{term.term}</span>
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <RefreshCw className="size-3.5" aria-hidden="true" /> {t('showDefinition')}
                    </span>
                  </span>
                  <span aria-hidden={!open} className="flip-face flip-back bg-teal-800 text-white">
                    <span dir="auto" className="text-xs font-bold text-teal-100">{term.term}</span>
                    <span dir="auto" className="text-sm leading-7 break-words">{term.definition}</span>
                    <span className="text-xs font-semibold text-teal-100">{t('hideDefinition')}</span>
                  </span>
                </span>
              </button>
              <button
                type="button"
                aria-pressed={known}
                onClick={() => onToggle(term.id)}
                className={`btn border ${known ? 'border-teal bg-teal-50 text-teal-800' : 'border-line text-muted hover:border-teal hover:text-teal-800'}`}
              >
                {known ? <CheckCircle2 className="size-4" /> : <Circle className="size-4" />}
                {known ? t('understood') : t('markUnderstood')}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
