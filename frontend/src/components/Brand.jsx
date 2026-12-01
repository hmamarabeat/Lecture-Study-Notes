import { NotebookPen } from 'lucide-react'
import { useI18n } from '../lib/i18n.js'

export default function Brand() {
  const { t } = useI18n()
  return (
    <span className="inline-flex items-center gap-2">
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-white">
        <NotebookPen className="size-5" aria-hidden="true" />
      </span>
      <span className="text-base font-extrabold sm:text-lg">{t('brand')}</span>
    </span>
  )
}
