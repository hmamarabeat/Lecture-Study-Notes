import { useState } from 'react'
import { LoaderCircle, LogIn, TriangleAlert, UserPlus } from 'lucide-react'
import { api, DEMO } from '../lib/api.js'
import { localizeError, useI18n } from '../lib/i18n.js'

export default function AuthCard({ notice, onLogin }) {
  const { language, t } = useI18n()
  const [mode, setMode] = useState('login')
  const [fields, setFields] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const registering = mode === 'register'

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    const email = fields.email.trim()
    if (!email || !fields.password) return setError(t('enterCredentials'))
    if (registering && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError(t('invalidEmail'))
    if (registering && fields.password.length < 8) return setError(t('passwordTooShort'))
    setBusy(true)
    try {
      if (registering) {
        await api.register({ email, password: fields.password })
        setMode('login')
        setSuccess(t('accountCreated'))
      } else {
        const data = await api.login({ email, password: fields.password })
        onLogin({ token: data.token, email: data.email || email })
      }
    } catch (e) {
      setError(localizeError(e.message, language))
    } finally {
      setBusy(false)
    }
  }

  const field = (name) => ({
    id: `auth-${name}`,
    value: fields[name],
    onChange: (e) => setFields({ ...fields, [name]: e.target.value }),
    className: 'field text-left',
    dir: 'ltr',
    required: true,
  })

  return (
    <section className="card mx-auto w-full max-w-md" aria-labelledby="auth-title">
      <p className="text-xs font-bold text-teal">{t('portalStudents')}</p>
      <h1 id="auth-title" className="mt-1 text-2xl font-extrabold">
        {registering ? t('authRegister') : t('authLogin')}
      </h1>
      <p className="mt-1 text-sm text-muted">{t('authDescription')}</p>
      {notice && <p role="status" className="mt-4 rounded-xl bg-warn-bg p-3 text-sm font-semibold text-warn">{notice}</p>}

      {DEMO ? (
        <div className="mt-5">
          <p className="rounded-xl bg-warn-bg p-3 text-sm leading-7 font-semibold text-warn">
            {t('authDemo')}
          </p>
          <button type="button" className="btn-primary mt-4 w-full" onClick={() => onLogin({ token: 'demo', email: t('demoAccount') })}>
            <LogIn className="size-4" aria-hidden="true" />
            {t('demoLogin')}
          </button>
        </div>
      ) : (
        <>
          <form noValidate onSubmit={submit} className="mt-5 flex flex-col gap-4">
            <div>
              <label htmlFor="auth-email" className="mb-1 block text-sm font-bold">{t('email')}</label>
              <input type="email" autoComplete="email" placeholder="you@example.com" {...field('email')} />
            </div>
            <div>
              <label htmlFor="auth-password" className="mb-1 block text-sm font-bold">{t('password')}</label>
              <input type="password" autoComplete={registering ? 'new-password' : 'current-password'} {...field('password')} />
              {registering && <p className="mt-1 text-xs text-muted">{t('passwordMin')}</p>}
            </div>
            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-xl bg-bad-bg p-3 text-sm font-semibold text-bad">
                <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}
            {success && <p role="status" className="rounded-xl bg-ok-bg p-3 text-sm font-semibold text-ok">{success}</p>}
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? <LoaderCircle className="size-4 animate-spin" /> : registering ? <UserPlus className="size-4" /> : <LogIn className="size-4" />}
              {registering ? t('register') : t('login')}
            </button>
          </form>
          <button
            type="button"
            className="btn-ghost mt-2 w-full"
            onClick={() => {
              setMode(registering ? 'login' : 'register')
              setError('')
              setSuccess('')
            }}
          >
            {registering ? t('switchToLogin') : t('switchToRegister')}
          </button>
        </>
      )}
    </section>
  )
}
