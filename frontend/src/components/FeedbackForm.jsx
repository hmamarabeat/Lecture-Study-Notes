import { useRef, useState } from 'react'
import { CheckCircle2, LoaderCircle, MessageSquarePlus, Send, TriangleAlert } from 'lucide-react'
import { MISSING_KEY_MESSAGE, sendFeedback } from '../lib/feedback.js'
import { useI18n } from '../lib/i18n.js'

const TYPES = ['feedbackNote', 'feedbackSuggestion', 'feedbackBug']
const EMPTY = { studentName: '', studyTopic: '', feedbackType: 'feedbackNote', message: '' }

export default function FeedbackForm() {
  const { t } = useI18n()
  const [fields, setFields] = useState(EMPTY)
  const [status, setStatus] = useState('idle') // idle | submitting | success | error
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const botRef = useRef(null)
  const sending = useRef(false)

  const bind = (name) => ({
    id: name,
    name,
    value: fields[name],
    onChange: (e) => {
      setFields({ ...fields, [name]: e.target.value })
      setErrors({ ...errors, [name]: '' })
    },
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })

  const fieldError = (name) =>
    errors[name] && (
      <p id={`${name}-error`} className="mt-1 text-sm font-semibold text-bad">
        {errors[name]}
      </p>
    )

  async function submit(event) {
    event.preventDefault()
    if (sending.current) return
    const next = {}
    if (!fields.studyTopic.trim()) next.studyTopic = t('feedbackRequiredTopic')
    if (fields.message.trim().length < 10) next.message = t('feedbackMinLength')
    setErrors(next)
    if (Object.keys(next).length) {
      setStatus('error')
      setMessage(t('feedbackFixFields'))
      return
    }
    if (botRef.current?.checked) {
      setStatus('error')
      setMessage(t('feedbackFailed'))
      return
    }
    sending.current = true
    setStatus('submitting')
    setMessage('')
    try {
      await sendFeedback({ ...fields, feedbackType: t(fields.feedbackType) })
      setStatus('success')
    } catch (e) {
      setStatus('error')
      setMessage(e.message === MISSING_KEY_MESSAGE ? t('feedbackMissingKey') : e.message)
    } finally {
      sending.current = false
    }
  }

  if (status === 'success') {
    return (
      <section id="feedback" className="card text-center" role="status">
        <CheckCircle2 className="mx-auto size-10 text-ok" aria-hidden="true" />
        <h2 className="section-title mt-2">{t('feedbackThanks')}</h2>
        <dl className="mx-auto mt-4 grid max-w-md gap-2 rounded-xl bg-ok-bg p-4 text-sm">
          <div>
            <dt className="inline font-bold">{t('feedbackTopicResult')} </dt>
            <dd className="inline break-words">{fields.studyTopic}</dd>
          </div>
          <div>
            <dt className="inline font-bold">{t('feedbackTypeResult')} </dt>
            <dd className="inline">{t(fields.feedbackType)}</dd>
          </div>
        </dl>
        <button
          type="button"
          className="btn-secondary mt-4"
          onClick={() => {
            setFields(EMPTY)
            setErrors({})
            setStatus('idle')
          }}
        >
          {t('feedbackAnother')}
        </button>
      </section>
    )
  }

  const submitting = status === 'submitting'

  return (
    <section id="feedback" className="card" aria-labelledby="feedback-title">
      <h2 id="feedback-title" className="section-title flex items-center gap-2">
        <MessageSquarePlus className="size-5 text-primary" aria-hidden="true" />
        {t('feedbackTitle')}
      </h2>
      <p className="mt-1 text-sm text-muted">{t('feedbackBody')}</p>
      <form noValidate onSubmit={submit} className="mt-4">
        <fieldset disabled={submitting} className="grid min-w-0 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="studentName" className="mb-1 block text-sm font-bold">{t('feedbackName')}</label>
            <input type="text" autoComplete="name" maxLength={80} className="field" {...bind('studentName')} />
          </div>
          <div>
            <label htmlFor="studyTopic" className="mb-1 block text-sm font-bold">{t('feedbackTopic')}</label>
            <input type="text" required maxLength={120} className="field" {...bind('studyTopic')} />
            {fieldError('studyTopic')}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="feedbackType" className="mb-1 block text-sm font-bold">{t('feedbackType')}</label>
            <select className="field" {...bind('feedbackType')}>
              {TYPES.map((type) => (
                <option key={type} value={type}>{t(type)}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="message" className="mb-1 block text-sm font-bold">{t('feedbackDetails')}</label>
            <textarea rows={4} required maxLength={3000} className="field resize-y" {...bind('message')} />
            {fieldError('message')}
          </div>
          <input ref={botRef} type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        </fieldset>
        {status === 'error' && (
          <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-bad-bg p-3 text-sm font-semibold text-bad">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            {message}
          </p>
        )}
        <button type="submit" className="btn-primary mt-4 w-full sm:w-auto" disabled={submitting}>
          {submitting ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />}
          {submitting ? t('feedbackSending') : t('feedbackSubmit')}
        </button>
      </form>
    </section>
  )
}
