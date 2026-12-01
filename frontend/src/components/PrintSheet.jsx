import { useI18n } from '../lib/i18n.js'

const LETTERS = { ar: ['أ', 'ب', 'ج', 'د'], en: ['A', 'B', 'C', 'D'] }

const formatDate = (iso, language) => {
  const date = new Date(iso || Date.now())
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar-JO-u-nu-latn' : 'en-US', { dateStyle: 'long' }).format(
    Number.isNaN(date.getTime()) ? new Date() : date,
  )
}

function Section({ title, items, render }) {
  const [first, ...rest] = items
  if (!first) return null
  return (
    <section className="ps-section">
      <div className="ps-keep">
        <h2 className="ps-heading">{title}</h2>
        {render(first, 0)}
      </div>
      {rest.map((item, i) => render(item, i + 1))}
    </section>
  )
}

export default function PrintSheet({ pack, language }) {
  const { t } = useI18n()
  return (
    <article className="print-sheet" dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language} aria-hidden="true">
      <header className="ps-header">
        <p className="ps-brand">{t('printTitle')}</p>
        <h1 className="ps-title" dir="auto">{pack.title}</h1>
        <div className="ps-meta">
          <span>{t('reviewDate')} <b>{formatDate(pack.createdAt, language)}</b></span>
          <span>{t('outputStyleLabel')} <b>{pack.mode === 'academic' ? t('academicModePrint') : t('simpleModePrint')}</b></span>
          <span>{t('engineLabel')} <b>{pack.engine === 'gemini' ? 'Gemini AI' : t('localEnginePrint')}</b></span>
        </div>
      </header>

      <Section
        title={t('ideasTitle')}
        items={pack.ideas}
        render={(idea, i) => (
          <div key={i} className="ps-card ps-idea">
            <span className="ps-number">{i + 1}</span>
            <div>
              <p dir="auto"><b>{idea}</b></p>
              {pack.ideaDetails?.[i]?.explanation && <p dir="auto"><b>{t('explanationLabel')}: </b>{pack.ideaDetails[i].explanation}</p>}
              {pack.ideaDetails?.[i]?.example && <p dir="auto"><b>{t('exampleLabel')}: </b>{pack.ideaDetails[i].example}</p>}
            </div>
          </div>
        )}
      />

      <Section
        title={t('termsTitle')}
        items={pack.terms}
        render={(term) => (
          <div key={term.id} className="ps-card">
            <h3 className="ps-term" dir="auto">{term.term}</h3>
            <p dir="auto">{term.definition}</p>
          </div>
        )}
      />

      <Section
        title={t('quizWithAnswersCount', { total: pack.quiz.length })}
        items={pack.quiz}
        render={(question, n) => (
          <div key={question.id} className="ps-card">
            <p className="ps-question">{t('questionLabel')} {n + 1}: <bdi>{question.question}</bdi></p>
            <ul>
              {question.options.map((option, i) => (
                <li key={i} className={`ps-option ${i === question.correctIndex ? 'ps-correct' : ''}`}>
                  <span>{LETTERS[language][i]})</span>
                  <bdi>{option}</bdi>
                  {i === question.correctIndex && <span>✓ {t('correctLabel')}</span>}
                </li>
              ))}
            </ul>
            <p className="ps-why"><b>{t('explanationPrint')} </b><bdi>{question.explanation}</bdi></p>
          </div>
        )}
      />
    </article>
  )
}
