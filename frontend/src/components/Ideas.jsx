import { CheckCircle2, Circle, Lightbulb } from 'lucide-react'
import CopyButton from './CopyButton.jsx'
import { useI18n } from '../lib/i18n.js'

export default function Ideas({ ideas, details = [], reviewed = {}, onToggle }) {
  const { t } = useI18n()
  const copyText = ideas.map((idea, i) => `${i + 1}. ${idea}\n${details[i]?.explanation || ''}\n${details[i]?.example || ''}`).join('\n\n')
  return (
    <section id="ideas" className="card" aria-labelledby="ideas-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="ideas-title" className="section-title flex items-center gap-3">
          <span className="icon-box"><Lightbulb className="size-5" aria-hidden="true" /></span>
          {t('ideasTitle')}
        </h3>
        <CopyButton label={t('copyIdeas')} text={copyText} />
      </div>
      <ol className="mt-5 flex flex-col gap-3">
        {ideas.map((idea, i) => (
          <li key={i} className="rounded-xl border border-line bg-slate-50/60 p-3 sm:p-4">
            <div className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-white">{i + 1}</span>
              <h4 dir="auto" className="min-w-0 flex-1 text-sm leading-8 font-bold break-words sm:text-base">{idea}</h4>
            </div>
            <div className="mt-3 ms-11 space-y-3 text-sm leading-7">
              <p dir="auto"><b>{t('explanationLabel')}: </b>{details[i]?.explanation || idea}</p>
              {details[i]?.example && <p dir="auto"><b>{t('exampleLabel')}: </b>{details[i].example}</p>}
              <button
                type="button"
                aria-pressed={Boolean(reviewed[`idea-${i + 1}`])}
                onClick={() => onToggle?.(`idea-${i + 1}`)}
                className={`btn-secondary min-h-9 px-3 py-1 text-xs ${reviewed[`idea-${i + 1}`] ? 'border-teal bg-teal-50 text-teal-800' : ''}`}
              >
                {reviewed[`idea-${i + 1}`] ? <CheckCircle2 className="size-4" aria-hidden="true" /> : <Circle className="size-4" aria-hidden="true" />}
                {reviewed[`idea-${i + 1}`] ? t('understood') : t('markUnderstood')}
              </button>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
