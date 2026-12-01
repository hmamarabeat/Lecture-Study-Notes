import { RotateCcw, TriangleAlert, Zap } from 'lucide-react'
import { useI18n } from '../lib/i18n.js'

export default function FallbackNotice({ reason, busy, onRetry, onUseLocal }) {
  const { t } = useI18n()
  return (
    <div role="alert" data-testid="fallback" className="rounded-2xl border border-amber-300 bg-warn-bg p-4 text-amber-900 sm:p-5">
      <p className="flex items-start gap-2 font-extrabold">
        <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        {t('fallbackTitle')}
      </p>
      <p className="mt-1 text-sm leading-7">{t('reason', { reason })}</p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <button type="button" className="btn-secondary" disabled={busy} onClick={onRetry}>
          <RotateCcw className="size-4" aria-hidden="true" />
          {t('retryGemini')}
        </button>
        <button type="button" className="btn-secondary" onClick={onUseLocal}>
          <Zap className="size-4" aria-hidden="true" />
          {t('useLocal')}
        </button>
      </div>
    </div>
  )
}
