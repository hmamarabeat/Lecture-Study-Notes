import { BookOpen, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '../lib/i18n.js'

export default function StudyLibrary({ studies, onRestore, onDelete }) {
  const { language, t } = useI18n()
  const [deleting, setDeleting] = useState('')

  return (
    <section className="card" aria-labelledby="library-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="library-title" className="section-title flex items-center gap-2">
          <BookOpen className="size-5 text-primary" aria-hidden="true" />
          {t('savedLibrary')}
        </h2>
        <span className="text-xs font-semibold text-muted">{t('savedCount', { count: studies.length })}</span>
      </div>
      {studies.length === 0 ? (
        <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-muted">{t('noSavedStudies')}</p>
      ) : (
        <ul className="mt-4 flex flex-col divide-y divide-line">
          {studies.map((study) => (
            <li key={study.savedId} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <h3 className="break-words font-bold">{study.pack.title}</h3>
                <p className="mt-1 text-xs text-muted">
                  {new Intl.DateTimeFormat(language === 'ar' ? 'ar-JO' : 'en-US', { dateStyle: 'medium' }).format(new Date(study.savedAt))}
                  {study.sourceFileName ? ` · ${t('sourceFile', { name: study.sourceFileName })}` : ''}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-secondary" onClick={() => onRestore(study)}>{t('restore')}</button>
                {deleting === study.savedId ? (
                  <>
                    <span className="self-center text-xs text-bad">{t('deleteStudyConfirm')}</span>
                    <button type="button" className="btn-secondary text-bad" onClick={() => { onDelete(study.savedId); setDeleting('') }}>
                      <Trash2 className="size-4" aria-hidden="true" /> {t('delete')}
                    </button>
                    <button type="button" className="btn-ghost" onClick={() => setDeleting('')}>{t('cancel')}</button>
                  </>
                ) : (
                  <button type="button" className="btn-ghost text-bad" onClick={() => setDeleting(study.savedId)}>
                    <Trash2 className="size-4" aria-hidden="true" /> {t('delete')}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
