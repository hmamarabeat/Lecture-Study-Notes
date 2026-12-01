import { ChevronDown } from 'lucide-react'
import { useI18n } from '../lib/i18n.js'

export default function Faq() {
  const { t } = useI18n()
  const items = [
    [t('faqStorageQ'), t('faqStorageA')],
    [t('faqLengthQ'), t('faqLengthA')],
    [t('faqAccuracyQ'), t('faqAccuracyA')],
    [t('faqDatabaseQ'), t('faqDatabaseA')],
    [t('faqPdfQ'), t('faqPdfA')],
  ]
  return (
    <section id="faq" aria-labelledby="faq-title">
      <h2 id="faq-title" className="section-title text-center">{t('faqTitle')}</h2>
      <div className="mt-5 flex flex-col gap-3">
        {items.map(([q, a]) => (
          <details key={q} className="group rounded-2xl border border-line bg-surface">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-5 text-sm font-bold sm:text-base">
              {q}
              <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="px-5 pb-5 text-sm leading-7 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
