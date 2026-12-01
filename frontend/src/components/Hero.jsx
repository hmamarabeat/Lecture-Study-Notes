import { ArrowDown, DatabaseZap, FileDown, ListChecks, Sparkles } from 'lucide-react'
import { scrollToId } from '../lib/scroll.js'
import { useI18n } from '../lib/i18n.js'

export default function Hero({ onSample }) {
  const { t } = useI18n()
  const metrics = [
    { icon: DatabaseZap, label: t('metricStorage') },
    { icon: ListChecks, label: t('metricQuiz') },
    { icon: FileDown, label: t('metricPdf') },
  ]
  return (
    <section className="relative pt-10 text-center sm:pt-16">
      <p className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-bold text-primary">
        <Sparkles className="size-4" aria-hidden="true" />
        {t('heroBadge')}
      </p>
      <h1 className="mx-auto max-w-3xl text-3xl leading-snug font-extrabold text-balance sm:text-4xl sm:leading-snug">
        {t('heroTitle')}{' '}
        <span className="bg-gradient-to-l from-blue-700 to-teal-600 bg-clip-text text-transparent">{t('heroHighlight')}</span>{' '}
        {t('heroSuffix')}
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-muted">{t('heroDescription')}</p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <button type="button" className="btn-primary" onClick={() => scrollToId('workspace')}>
          {t('heroStart')}
          <ArrowDown className="size-4" aria-hidden="true" />
        </button>
        <button type="button" className="btn-secondary" onClick={onSample}>
          <Sparkles className="size-4" aria-hidden="true" />
          {t('trySample')}
        </button>
      </div>
      <ul className="mt-8 grid gap-3 sm:grid-cols-3">
        {metrics.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center justify-center gap-2 rounded-2xl border border-line bg-surface p-4 text-sm font-bold shadow-sm">
            <Icon className="size-5 text-teal" aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </section>
  )
}
