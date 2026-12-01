import { useState } from 'react'
import { CheckCircle2, CircleHelp, RotateCcw, Trophy, XCircle } from 'lucide-react'
import { useI18n } from '../lib/i18n.js'

const LETTERS = { ar: ['أ', 'ب', 'ج', 'د'], en: ['A', 'B', 'C', 'D'] }

export default function Quiz({ questions, answers, onAnswer, onReset }) {
  const { language, t } = useI18n()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showSummary, setShowSummary] = useState(false)
  const total = questions.length
  const index = Math.min(currentIndex, Math.max(total - 1, 0))
  const question = questions[index]
  const score = questions.filter((item) => answers[item.id] === item.correctIndex).length
  const answeredCount = questions.filter((item) => answers[item.id] !== undefined).length
  const answered = question ? answers[question.id] !== undefined : false
  const picked = question ? answers[question.id] : undefined
  const right = question ? picked === question.correctIndex : false
  const verdict = score >= total * 0.85
    ? t('resultExcellent')
    : score >= total * 0.6
      ? t('resultGood')
      : t('resultReview')

  function reset() {
    setCurrentIndex(0)
    setShowSummary(false)
    onReset()
  }

  return (
    <section id="quiz" className="card" aria-labelledby="quiz-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="quiz-title" className="section-title flex items-center gap-3">
          <span className="icon-box"><CircleHelp className="size-5" aria-hidden="true" /></span>
          {t('quizTitleCount', { total })}
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <p role="status" className="rounded-full bg-blue-100 px-4 py-1.5 text-sm font-extrabold text-primary">
            {t('score', { score, total })}
          </p>
          <button type="button" className="btn-secondary" onClick={reset}>
            <RotateCcw className="size-4" aria-hidden="true" />
            {t('restartQuiz')}
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 text-sm font-bold">
        <span>{t('questionProgress', { current: index + 1, total })}</span>
        <span>{answeredCount}/{total}</span>
      </div>
      <div
        role="progressbar"
        aria-label={t('quizTitleCount', { total })}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answeredCount}
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
      >
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${total ? answeredCount / total * 100 : 0}%` }} />
      </div>

      {question && !showSummary && (
        <article className="mt-6" data-testid="question">
          <fieldset className="min-w-0">
            <legend dir="auto" className="mb-3 text-sm leading-8 font-bold break-words sm:text-base">
              {index + 1}. {question.question}
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {question.options.map((option, i) => {
                const isCorrect = answered && i === question.correctIndex
                const isWrong = answered && i === picked && !right
                const style = isCorrect
                  ? 'border-ok bg-ok-bg text-ok'
                  : isWrong
                    ? 'border-bad bg-bad-bg text-bad'
                    : answered
                      ? 'border-line text-muted'
                      : 'border-line hover:border-primary hover:bg-blue-50'
                return (
                  <button
                    key={i}
                    type="button"
                    data-testid="option"
                    aria-disabled={answered}
                    aria-pressed={picked === i}
                    onClick={() => !answered && onAnswer(question.id, i)}
                    className={`flex min-h-12 items-center gap-3 rounded-xl border-2 p-3 text-start text-sm font-semibold ${style} ${answered ? 'cursor-default' : ''}`}
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full border border-current text-xs">{LETTERS[language][i]}</span>
                    <span dir="auto" className="min-w-0 flex-1 break-words">{option}</span>
                    {isCorrect && <CheckCircle2 className="size-5 shrink-0" aria-label={t('correctLabel')} />}
                    {isWrong && <XCircle className="size-5 shrink-0" aria-label={t('incorrectLabel')} />}
                  </button>
                )
              })}
            </div>
          </fieldset>
          <div aria-live="polite">
            {answered && (
              <div data-testid="feedback" className={`mt-3 rounded-xl p-4 text-sm leading-7 break-words ${right ? 'bg-ok-bg text-ok' : 'bg-bad-bg text-bad'}`}>
                <p className="font-extrabold">{right ? t('correct') : t('incorrect', { answer: question.options[question.correctIndex] })}</p>
                {!right && question.wrongReasons[picked] && <p className="mt-1" dir="auto">{question.wrongReasons[picked]}</p>}
                <p className="mt-1 text-ink" dir="auto">{question.explanation}</p>
              </div>
            )}
          </div>
          <div className="mt-5 flex flex-wrap justify-between gap-3">
            <button type="button" className="btn-secondary" disabled={index === 0} onClick={() => setCurrentIndex((n) => Math.max(0, n - 1))}>
              {t('previousQuestion')}
            </button>
            {index < total - 1 ? (
              <button type="button" className="btn-primary" disabled={!answered} onClick={() => setCurrentIndex((n) => Math.min(total - 1, n + 1))}>
                {t('nextQuestion')}
              </button>
            ) : (
              <button type="button" className="btn-primary" disabled={answeredCount !== total} onClick={() => setShowSummary(true)}>
                {t('finishQuiz')}
              </button>
            )}
          </div>
        </article>
      )}

      {showSummary && answeredCount === total && (
        <div role="status" data-testid="summary" className="mt-8 flex flex-col items-center gap-3 rounded-2xl bg-gradient-to-l from-blue-700 to-indigo-700 p-6 text-center text-white">
          <Trophy className="size-9" aria-hidden="true" />
          <p className="text-sm font-bold">{t('quizComplete')}</p>
          <p className="text-2xl font-extrabold">{t('score', { score, total })}</p>
          <p className="text-sm font-semibold">{verdict}</p>
          <button type="button" className="btn bg-white text-primary hover:bg-blue-50" onClick={reset}>
            <RotateCcw className="size-4" aria-hidden="true" />
            {t('tryAgain')}
          </button>
        </div>
      )}
    </section>
  )
}
