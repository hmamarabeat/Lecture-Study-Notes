import { useCallback, useEffect, useState } from 'react'
import { LoaderCircle, Pencil, Search, Trash2, UserPlus, Users } from 'lucide-react'
import { api } from '../lib/api.js'
import { localizeError, useI18n } from '../lib/i18n.js'

const EMPTY = { name: '', email: '' }

export default function Students({ user, onExpired }) {
  const { language, t } = useI18n()
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  const fail = useCallback(
    (e, show) => {
      const message = localizeError(e.message, language)
      if (e.status === 401) onExpired(message)
      else show(message)
    },
    [language, onExpired],
  )

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      setStudents(await api.listStudents())
    } catch (e) {
      fail(e, setLoadError)
    } finally {
      setLoading(false)
    }
  }, [fail])

  useEffect(() => {
    load()
  }, [load])

  const cancelEdit = () => {
    setEditingId(null)
    setForm(EMPTY)
    setError('')
  }

  async function submit(event) {
    event.preventDefault()
    const data = { name: form.name.trim(), email: form.email.trim() }
    if (!data.name || !data.email) return setError(t('nameEmailRequired'))
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return setError(t('invalidEmail'))
    setBusy(true)
    setError('')
    try {
      if (editingId) {
        const saved = await api.updateStudent(editingId, data)
        setStudents((list) => list.map((s) => (s._id === editingId ? saved : s)))
      } else {
        const saved = await api.addStudent(data)
        setStudents((list) => [...list, saved])
      }
      cancelEdit()
    } catch (e) {
      fail(e, setError)
    } finally {
      setBusy(false)
    }
  }

  async function remove(id) {
    setBusy(true)
    setError('')
    try {
      await api.deleteStudent(id)
      setStudents((list) => list.filter((s) => s._id !== id))
      if (id === editingId) cancelEdit()
    } catch (e) {
      fail(e, setError)
    } finally {
      setDeletingId(null)
      setBusy(false)
    }
  }

  const needle = query.trim().toLowerCase()
  const shown = students.filter((s) => !needle || `${s.name} ${s.email}`.toLowerCase().includes(needle))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{t('studentsTitle')}</h1>
          <p className="mt-1 text-sm break-words text-muted">
            {t('signedIn')} <bdi>{user.email || t('yourAccount')}</bdi>
          </p>
        </div>
        <p className="flex items-center gap-2 rounded-full bg-blue-100 px-4 py-2 text-sm font-extrabold text-primary">
          <Users className="size-4" aria-hidden="true" />
          {t('studentCount')} <span data-testid="count">{students.length}</span>
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <section className="card" aria-labelledby="student-form-title">
          <h2 id="student-form-title" className="section-title">{editingId ? t('editStudent') : t('addStudent')}</h2>
          <form noValidate onSubmit={submit} className="mt-4 flex flex-col gap-4">
            <div>
              <label htmlFor="student-name" className="mb-1 block text-sm font-bold">{t('fullName')}</label>
              <input id="student-name" dir="auto" maxLength={100} className="field" placeholder={t('exampleName')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label htmlFor="student-email" className="mb-1 block text-sm font-bold">{t('studentEmail')}</label>
              <input id="student-email" type="email" dir="ltr" maxLength={254} className="field text-left" placeholder="student@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            {error && <p role="alert" className="rounded-xl bg-bad-bg p-3 text-sm font-semibold text-bad">{error}</p>}
            <div className="flex gap-3">
              <button type="submit" className="btn-primary flex-1" disabled={busy}>
                <UserPlus className="size-4" aria-hidden="true" />
                {editingId ? t('saveChanges') : t('addStudentButton')}
              </button>
              {editingId && <button type="button" className="btn-secondary" onClick={cancelEdit}>{t('cancel')}</button>}
            </div>
          </form>
        </section>

        <section className="card min-w-0 lg:col-span-2" aria-labelledby="list-title">
          <h2 id="list-title" className="section-title">{t('allStudents')}</h2>
          <div className="relative mt-3">
            <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input type="search" aria-label={t('searchStudent')} className="field ps-10" placeholder={t('searchPlaceholder')} value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>

          {loading ? (
            <p role="status" className="flex items-center justify-center gap-2 py-10 text-muted">
              <LoaderCircle className="size-5 animate-spin" /> {t('loading')}
            </p>
          ) : loadError ? (
            <div role="alert" className="mt-4 rounded-xl bg-bad-bg p-4 text-center text-sm font-semibold text-bad">
              <p>{loadError}</p>
              <button type="button" className="btn-secondary mt-3" onClick={load}>{t('retry')}</button>
            </div>
          ) : shown.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">
              {students.length ? t('noMatches') : t('noStudents')}
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {shown.map((s) => (
                <li key={s._id} data-testid="student" className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-100 font-extrabold text-primary" aria-hidden="true">
                      {Array.from(s.name || '?')[0]}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold break-words"><bdi>{s.name}</bdi></p>
                      <p className="text-sm break-all text-muted"><bdi>{s.email}</bdi></p>
                    </div>
                  </div>
                  {deletingId === s._id ? (
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('confirmDelete')}>
                      <span className="text-sm font-bold text-bad">{t('sureDelete')}</span>
                      <button type="button" className="btn bg-bad text-white" disabled={busy} onClick={() => remove(s._id)}>{t('yesDelete')}</button>
                      <button type="button" className="btn-secondary" onClick={() => setDeletingId(null)}>{t('undo')}</button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setEditingId(s._id)
                          setForm({ name: s.name, email: s.email })
                          setError('')
                          document.getElementById('student-name').focus()
                        }}
                      >
                        <Pencil className="size-4" aria-hidden="true" /> {t('edit')}
                      </button>
                      <button type="button" className="btn-secondary text-bad" onClick={() => setDeletingId(s._id)}>
                        <Trash2 className="size-4" aria-hidden="true" /> {t('deleteButton')}
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
