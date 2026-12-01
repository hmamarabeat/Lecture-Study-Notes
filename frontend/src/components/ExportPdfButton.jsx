import { useRef, useState } from 'react'
import { FileDown, LoaderCircle, TriangleAlert, X } from 'lucide-react'
import { exportPdf } from '../lib/printPdf.js'
import { DEMO } from '../lib/api.js'
import { useI18n } from '../lib/i18n.js'

export default function ExportPdfButton({ title }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const running = useRef(false)

  async function run() {
    if (running.current) return
    running.current = true
    setBusy(true)
    setNotice('')
    try {
      const { fontReady, dialogSeen } = await exportPdf(title)
      setNotice(!dialogSeen ? 'silent' : fontReady ? '' : 'font')
    } catch (error) {
      console.warn('PDF export failed:', error)
      setNotice('failed')
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  return (
    <>
      <button type="button" className="btn-primary sm:min-w-52" onClick={run} disabled={busy || DEMO} aria-busy={busy}>
        {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <FileDown className="size-4" aria-hidden="true" />}
        {busy ? t('pdfPreparing') : t('exportPdf')}
      </button>
      {notice && (
        <div
          role={notice === 'failed' ? 'alert' : 'status'}
          data-testid="pdf-notice"
          className={`order-last flex w-full sm:basis-full items-start gap-2 rounded-xl p-3 text-sm leading-7 font-semibold ${notice === 'failed' ? 'bg-bad-bg text-bad' : 'bg-warn-bg text-amber-900'}`}
        >
          <TriangleAlert className="mt-1 size-4 shrink-0" aria-hidden="true" />
          <p className="min-w-0 flex-1">{t(`pdf${notice[0].toUpperCase()}${notice.slice(1)}`)}</p>
          <button type="button" className="shrink-0 rounded p-1" aria-label={t('closeNotice')} onClick={() => setNotice('')}>
            <X className="size-4" />
          </button>
        </div>
      )}
    </>
  )
}
