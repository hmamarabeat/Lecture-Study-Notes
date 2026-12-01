import { useRef, useState } from 'react'
import { Eraser, FileText, LoaderCircle, Sparkles, TriangleAlert, Upload, Wand2, X } from 'lucide-react'
import EngineToggle from './EngineToggle.jsx'
import { readStudyFile } from '../lib/file.js'
import { useI18n } from '../lib/i18n.js'

export default function Workspace({ text, sourceFileName, mode, engine, error, busy, onText, onMode, onEngine, onError, onGenerate, onCancel, onSample, onClear }) {
  const { language, t } = useI18n()
  const fileRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [reading, setReading] = useState(false)
  const modes = [
    { id: 'simple', label: t('simpleMode'), hint: t('simpleHint') },
    { id: 'academic', label: t('academicMode'), hint: t('academicHint') },
  ]
  const trimmed = text.trim()
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0

  async function read(file) {
    if (!file) return
    setReading(true)
    onError('')
    try {
      const { text: contents, name } = await readStudyFile(file, language)
      onText(contents, name)
    } catch (e) {
      onError(e.message || t('uploadErrorType'))
    } finally {
      setReading(false)
    }
  }

  return (
    <section className="card" aria-labelledby="workspace-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="workspace-title" className="section-title flex items-center gap-3">
          <span className="icon-box"><FileText className="size-5" aria-hidden="true" /></span>
          {t('workspaceTitle')}
        </h2>
        <div className="flex flex-col items-start">
          <button type="button" className="btn-secondary" disabled={busy || reading} onClick={() => fileRef.current?.click()}>
            <Upload className="size-4" aria-hidden="true" />
            {reading ? t('analyzing') : t('attachFile')}
          </button>
          <span className="mt-1 text-xs text-muted">{t('fileTypes')}</span>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,application/pdf,.txt,.md,.csv,.json,.xml,.yaml,.yml,.log,.html,.htm,text/*,application/json,application/xml"
          className="hidden"
          onChange={(e) => {
            read(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>

      <form
        noValidate
        className="mt-4 flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          if (!busy) onGenerate()
        }}
      >
        <div>
          <label htmlFor="lecture" className="sr-only">{t('lectureLabel')}</label>
          <textarea
            id="lecture"
            dir="auto"
            rows={10}
            readOnly={busy || reading}
            className={`field resize-y bg-slate-50/60 leading-8 focus:bg-surface ${dragging ? 'border-dashed border-primary bg-blue-50' : ''}`}
            placeholder={t('lecturePlaceholder')}
            value={text}
            onChange={(e) => onText(e.target.value, '')}
            onDragOver={(e) => {
              if (!e.dataTransfer.types.includes('Files')) return
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              setDragging(false)
              if (!e.dataTransfer.files.length) return
              e.preventDefault()
              if (!busy && !reading) read(e.dataTransfer.files[0])
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'lecture-error' : undefined}
          />
          <p className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-muted">
            <span>{t('wordCount', { count: wordCount, characters: trimmed.length })}</span>
            <span className="max-sm:hidden">{t('dragFile')}</span>
          </p>
          {sourceFileName && <p className="mt-1 break-all text-xs font-semibold text-primary">{t('uploadReady', { name: sourceFileName })}</p>}
        </div>

        {error && (
          <p id="lecture-error" role="alert" className="flex items-start gap-2 rounded-xl border border-amber-200 bg-warn-bg p-3 text-sm font-semibold text-amber-900">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}

        <EngineToggle value={engine} onChange={onEngine} disabled={busy} />

        <fieldset disabled={busy} className="min-w-0">
          <legend className="mb-2 text-sm font-bold">{t('outputStyle')}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {modes.map((m) => (
              <label
                key={m.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${mode === m.id ? 'border-primary bg-blue-50 ring-1 ring-primary' : 'border-line hover:border-slate-300'}`}
              >
                <input type="radio" name="mode" value={m.id} checked={mode === m.id} onChange={() => onMode(m.id)} className="mt-1.5 accent-primary" />
                <span>
                  <span className="block text-sm font-bold">{m.label}</span>
                  <span className="block text-xs text-muted">{m.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {busy && (
          <div role="status" data-testid="loading" className="rounded-xl border border-blue-200 bg-blue-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm font-bold text-primary">
                <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
                {engine === 'gemini' ? t('analyzingGemini') : t('analyzing')}
              </p>
              <button type="button" className="btn-secondary" onClick={onCancel}>
                <X className="size-4" aria-hidden="true" />
                {t('cancel')}
              </button>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-blue-100" aria-hidden="true">
              <div className="loading-bar h-full w-1/3 rounded-full bg-primary" />
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button type="submit" className="btn-primary sm:min-w-52" disabled={busy}>
            <Wand2 className="size-4" aria-hidden="true" />
            {busy ? t('analyzing') : t('generate')}
          </button>
          <button type="button" className="btn-secondary" disabled={busy} onClick={onSample}>
            <Sparkles className="size-4" aria-hidden="true" />
            {t('fillSample')}
          </button>
          <button type="button" className="btn-ghost sm:ms-auto" onClick={onClear}>
            <Eraser className="size-4" aria-hidden="true" />
            {t('clearText')}
          </button>
        </div>
      </form>
    </section>
  )
}
