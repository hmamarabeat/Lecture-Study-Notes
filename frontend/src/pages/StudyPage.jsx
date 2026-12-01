import { useEffect, useRef, useState } from 'react'
import Hero from '../components/Hero.jsx'
import Workspace from '../components/Workspace.jsx'
import Results from '../components/Results.jsx'
import FeedbackForm from '../components/FeedbackForm.jsx'
import HowItWorks from '../components/HowItWorks.jsx'
import Faq from '../components/Faq.jsx'
import PrintSheetPortal from '../components/PrintSheetPortal.jsx'
import FallbackNotice from '../components/FallbackNotice.jsx'
import { generatePack, GEMINI_KEY } from '../lib/generate.js'
import { loadEngine, saveEngine } from '../lib/prefs.js'
import { StudyInputError } from '../lib/engine.js'
import { deleteSavedStudy, loadSavedStudies, loadSession, saveSession, saveStudyToLibrary } from '../lib/storage.js'
import { SAMPLE_TEXT, SAMPLE_TEXT_EN } from '../lib/sample.js'
import { scrollToId } from '../lib/scroll.js'
import StudyLibrary from '../components/StudyLibrary.jsx'
import { useI18n } from '../lib/i18n.js'

export default function StudyPage({ active }) {
  const { language, t } = useI18n()
  const [restoredSession] = useState(loadSession)
  const [text, setText] = useState(() => restoredSession?.sourceText || '')
  const [sourceFileName, setSourceFileName] = useState(() => restoredSession?.sourceFileName || '')
  const [mode, setMode] = useState(() => restoredSession?.pack.mode || 'simple')
  const [session, setSession] = useState(restoredSession)
  const [savedStudies, setSavedStudies] = useState(loadSavedStudies)
  const [error, setError] = useState('')
  const [libraryNotice, setLibraryNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [engine, setEngineState] = useState(() => loadEngine(GEMINI_KEY ? 'gemini' : 'local'))
  const [fallback, setFallback] = useState(null)
  const [scrollRequest, setScrollRequest] = useState(0)
  const requestRef = useRef(null)

  useEffect(() => saveSession(session), [session])
  useEffect(() => {
    if (scrollRequest) scrollToId('results')
  }, [scrollRequest])
  // إلغاء أي طلب جارٍ عند تسجيل الخروج أو إزالة الصفحة
  useEffect(() => () => requestRef.current?.abort(), [])

  const setEngine = (value) => {
    saveEngine(value)
    setEngineState(value)
    setError('')
    if (value === 'local') setFallback(null)
  }

  function cancel() {
    requestRef.current?.abort()
    requestRef.current = null
    setBusy(false)
  }

  async function generate(source = text, selected = engine, fileName = sourceFileName) {
    cancel()
    const controller = new AbortController()
    requestRef.current = controller
    setError('')
    setFallback(null)
    setBusy(true)
    try {
      const { pack, fallbackReason } = await generatePack(source, { mode, engine: selected, signal: controller.signal })
      if (controller.signal.aborted) return
      setSession({ pack, answers: {}, memorized: {}, reviewedIdeas: {}, sourceText: source, sourceFileName: fileName })
      if (fallbackReason) setFallback({ reason: fallbackReason, source, fileName })
      setScrollRequest((n) => n + 1)
    } catch (e) {
      if (controller.signal.aborted) return
      setError(e instanceof StudyInputError ? e.message : t('analysisFailed'))
      scrollToId('workspace')
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null
        setBusy(false)
      }
    }
  }

  function reset() {
    cancel()
    setText('')
    setSourceFileName('')
    setError('')
    setLibraryNotice('')
    setFallback(null)
    setSession(null)
  }

  function saveCurrentStudy() {
    if (!session) return
    const saved = saveStudyToLibrary(session)
    if (!saved) {
      setLibraryNotice(t('saveFailed'))
      return
    }
    setSession((current) => current && ({ ...current, savedId: saved.savedId }))
    setSavedStudies(loadSavedStudies())
    setLibraryNotice(t('savedSession'))
  }

  function restoreStudy(study) {
    cancel()
    setText(study.sourceText)
    setSourceFileName(study.sourceFileName || '')
    setMode(study.pack.mode || 'simple')
    setSession(study)
    setError('')
    setFallback(null)
    setLibraryNotice('')
    scrollToId('results')
  }

  function removeSavedStudy(savedId) {
    if (deleteSavedStudy(savedId)) setSavedStudies(loadSavedStudies())
    else setLibraryNotice(t('saveFailed'))
  }

  const sampleText = language === 'en' ? SAMPLE_TEXT_EN : SAMPLE_TEXT

  return (
    <>
      <div className="flex flex-col gap-12" hidden={!active} style={active ? undefined : { display: 'none' }}>
          <Hero
            onSample={() => {
              setText(sampleText)
              setSourceFileName('')
              generate(sampleText, engine, '')
            }}
          />
          <div id="workspace" className="flex flex-col gap-6">
            <Workspace
              text={text}
              sourceFileName={sourceFileName}
              mode={mode}
              engine={engine}
              error={error}
              busy={busy}
              onEngine={setEngine}
              onCancel={cancel}
              onText={(value, fileName = '') => {
                setText(value)
                setSourceFileName(fileName)
                setError('')
              }}
              onMode={setMode}
              onError={setError}
              onGenerate={() => generate()}
              onSample={() => {
                setText(sampleText)
                setSourceFileName('')
                setError('')
              }}
              onClear={reset}
            />
            <StudyLibrary
              studies={savedStudies}
              onRestore={restoreStudy}
              onDelete={removeSavedStudy}
            />
            {libraryNotice && <p role="status" className="rounded-xl bg-blue-50 p-3 text-sm font-semibold text-primary">{libraryNotice}</p>}
            {session && (
              <div id="results" className="flex flex-col gap-6">
            {fallback && session && (
              <FallbackNotice
                reason={fallback.reason}
                busy={busy}
                onRetry={() => generate(fallback.source, 'gemini', fallback.fileName)}
                onUseLocal={() => setEngine('local')}
              />
            )}
            {session && (
              <Results
                key={session.pack.id}
                session={session}
                onChange={setSession}
                onSave={saveCurrentStudy}
                onReset={() => {
                  reset()
                  scrollToId('workspace')
                }}
              />
            )}
              </div>
            )}
          </div>
          <FeedbackForm />
          <HowItWorks />
          <Faq />
      </div>
      {session && active && <PrintSheetPortal pack={session.pack} language={language} />}
    </>
  )
}
