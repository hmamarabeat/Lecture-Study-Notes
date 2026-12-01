import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { copyText } from '../lib/clipboard.js'
import { useI18n } from '../lib/i18n.js'

export default function CopyButton({ label, text }) {
  const { t } = useI18n()
  const [status, setStatus] = useState('idle')
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    const ok = await copyText(text)
    setStatus(ok ? 'done' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 2000)
  }

  return (
    <button type="button" className="btn-secondary" onClick={copy}>
      {status === 'done' ? <Check className="size-4 text-ok" /> : <Copy className="size-4" />}
      <span aria-live="polite">{status === 'done' ? t('copied') : status === 'failed' ? t('copyFailed') : label}</span>
    </button>
  )
}
