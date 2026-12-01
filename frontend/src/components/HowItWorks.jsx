import { ClipboardPaste, FileDown, Sparkles } from 'lucide-react'
import { useI18n } from '../lib/i18n.js'

export default function HowItWorks() {
  const { t } = useI18n()
  const steps = [
    { icon: ClipboardPaste, title: t('stepOneTitle'), body: t('stepOneBody') },
    { icon: Sparkles, title: t('stepTwoTitle'), body: t('stepTwoBody') },
    { icon: FileDown, title: t('stepThreeTitle'), body: t('stepThreeBody') },
  ]
  return (
    <section id="how" aria-labelledby="how-title">
      <h2 id="how-title" className="section-title text-center">{t('howTitle')}</h2>
      <ol className="mt-5 grid gap-4 md:grid-cols-3">
        {steps.map(({ icon: Icon, title, body }) => (
          <li key={title} className="card">
            <Icon className="size-7 text-primary" aria-hidden="true" />
            <h3 className="mt-3 font-extrabold">{title}</h3>
            <p className="mt-1 text-sm leading-7 text-muted">{body}</p>
          </li>
        ))}
      </ol>
      <div className="card mt-6">
        <p className="inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">{t('sampleTitle')}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-canvas p-4">
            <h3 className="text-sm font-extrabold">{t('ideaExample')}</h3>
            <p className="mt-1 text-sm leading-7 text-muted">{t('exampleIdeaText')}</p>
          </div>
          <div className="rounded-xl bg-canvas p-4">
            <h3 className="text-sm font-extrabold">{t('termExample')}</h3>
            <p className="mt-1 text-sm leading-7 text-muted"><b className="text-ink">{t('exampleTerm')}:</b> {t('exampleTermText')}</p>
          </div>
          <div className="rounded-xl bg-canvas p-4">
            <h3 className="text-sm font-extrabold">{t('quizExample')}</h3>
            <p className="mt-1 text-sm leading-7 text-muted">{t('exampleQuestion')}</p>
            <p className="mt-2 rounded-xl bg-ok-bg px-3 py-1 text-sm font-bold text-ok">✓ {t('exampleAnswer')}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
