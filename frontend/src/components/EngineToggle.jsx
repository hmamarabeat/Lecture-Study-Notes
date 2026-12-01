import { Sparkles, Zap } from 'lucide-react'
import { GEMINI_KEY, GEMINI_MODEL } from '../lib/generate.js'
import { useI18n } from '../lib/i18n.js'

export default function EngineToggle({ value, onChange, disabled }) {
  const { t } = useI18n()
  const engines = [
    { id: 'gemini', icon: Sparkles, label: t('smartEngine'), hint: t('smartHint') },
    { id: 'local', icon: Zap, label: t('localEngine'), hint: t('localHint') },
  ]
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-2 text-sm font-bold">{t('analysisEngine')}</legend>
      <div className="grid gap-1 rounded-2xl bg-slate-100 p-1 sm:grid-cols-2">
        {engines.map(({ id, icon: Icon, label, hint }) => {
          const active = value === id
          return (
            <label
              key={id}
              className={`flex min-w-0 cursor-pointer items-center gap-3 rounded-xl p-3 transition has-focus-visible:outline-3 has-focus-visible:outline-primary ${
                active
                  ? id === 'gemini'
                    ? 'bg-gradient-to-l from-blue-700 to-indigo-700 text-white shadow-md'
                    : 'bg-surface text-ink shadow-md ring-1 ring-line'
                  : 'text-muted hover:bg-white/60'
              }`}
            >
              <input type="radio" name="engine" value={id} checked={active} onChange={() => onChange(id)} className="sr-only" />
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-sm font-extrabold">{label}</span>
                <span className={`block text-xs ${active && id === 'gemini' ? 'text-blue-100' : 'text-muted'}`}>{hint}</span>
              </span>
            </label>
          )
        })}
      </div>
      <p data-testid="engine-note" className="mt-2 text-xs leading-6 text-muted">
        {value === 'local' ? (
          t('localPrivacy')
        ) : GEMINI_KEY ? (
          <>
            {t('sentToGemini', { model: GEMINI_MODEL })}
          </>
        ) : (
          <span className="font-bold text-warn">{t('noGeminiKey')}</span>
        )}
      </p>
    </fieldset>
  )
}
