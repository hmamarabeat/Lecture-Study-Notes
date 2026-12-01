import { BookmarkPlus, Check, RotateCcw, Sparkles, Zap } from 'lucide-react'
import ExportPdfButton from './ExportPdfButton.jsx'
import { scrollToId } from '../lib/scroll.js'
import { DEMO } from '../lib/api.js'
import Ideas from './Ideas.jsx'
import Flashcards from './Flashcards.jsx'
import Quiz from './Quiz.jsx'
import { useI18n } from '../lib/i18n.js'

export default function Results({ session, onChange, onReset, onSave }) {
  const { t } = useI18n()
  const { pack, answers, memorized } = session
  const reviewedIdeas = session.reviewedIdeas || {}
  const total = pack.ideas.length + pack.terms.length + pack.quiz.length
  const completed =
    pack.ideas.filter((_, i) => reviewedIdeas[`idea-${i + 1}`]).length +
    pack.terms.filter((term) => memorized[term.id]).length +
    pack.quiz.filter((question) => answers[question.id] !== undefined).length
  const percent = total ? Math.round((completed / total) * 100) : 0
  const ai = pack.engine === 'gemini'

  return (
    <div className="flex flex-col gap-6">
      <div className="card flex flex-col gap-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p
              data-testid="engine-badge"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${ai ? 'bg-indigo-100 text-indigo-800' : 'bg-teal-50 text-teal-800'}`}
            >
              {ai ? <Sparkles className="size-3.5" aria-hidden="true" /> : <Zap className="size-3.5" aria-hidden="true" />}
              {ai ? t('aiCreated') : t('localCreated')}
            </p>
            <h2 className="mt-2 text-xl font-extrabold break-words sm:text-2xl" dir="auto">{pack.title}</h2>
            <p className="mt-1 text-xs text-muted">
              {ai && t('aiDisclaimer')}{' '}
              {DEMO ? t('pdfDemoOnly') : t('printHint')}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:flex-wrap md:max-w-md md:justify-end">
            <ExportPdfButton title={pack.title} />
            <button type="button" className="btn-secondary" disabled={!session.sourceText || Boolean(session.savedId)} onClick={onSave}>
              {session.savedId ? <Check className="size-4" aria-hidden="true" /> : <BookmarkPlus className="size-4" aria-hidden="true" />}
              {session.savedId ? t('savedSession') : t('saveSession')}
            </button>
            <button type="button" className="btn-secondary" onClick={onReset}>
              <RotateCcw className="size-4" aria-hidden="true" />
              {t('newStudy')}
            </button>
          </div>
        </div>
      </div>

      <div className="sticky top-16 z-10 rounded-2xl border border-line bg-surface/95 p-3 shadow-md backdrop-blur sm:p-4">
        <div className="flex items-center justify-between gap-3 text-sm font-bold">
          <span>{t('reviewProgress')}</span>
          <span className="text-teal-800">{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-label={t('reviewProgress')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
        >
          <div className="h-full rounded-full bg-gradient-to-l from-teal to-primary transition-all duration-500" style={{ width: `${percent}%` }} />
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {[
            ['ideas', t('ideasLabel')],
            ['terms', t('termsLabel')],
            ['quiz', t('quizLabel')],
          ].map(([id, label]) => (
            <button key={id} type="button" className="btn-ghost min-h-9 bg-slate-50 px-2 py-1 text-xs" onClick={() => scrollToId(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <Ideas
        ideas={pack.ideas}
        details={pack.ideaDetails || []}
        reviewed={reviewedIdeas}
        onToggle={(id) => onChange((current) => ({
          ...current,
          reviewedIdeas: { ...(current.reviewedIdeas || {}), [id]: !(current.reviewedIdeas || {})[id] },
        }))}
      />
      <Flashcards
        terms={pack.terms}
        memorized={memorized}
        onToggle={(id) => onChange((current) => ({
          ...current,
          memorized: { ...current.memorized, [id]: !current.memorized[id] },
        }))}
      />
      <Quiz
        key={pack.id}
        questions={pack.quiz}
        answers={answers}
        onAnswer={(id, index) => onChange((current) => (
          current.answers[id] !== undefined
            ? current
            : { ...current, answers: { ...current.answers, [id]: index } }
        ))}
        onReset={() => onChange((current) => ({ ...current, answers: {} }))}
      />
    </div>
  )
}
