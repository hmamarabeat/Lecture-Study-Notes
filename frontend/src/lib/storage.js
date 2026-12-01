import { isValidPack } from './engine.js'

export const STORAGE_KEY = 'last_study_chunk_v1'
export const STUDY_LIBRARY_KEY = 'study_library_v1'

export function loadSession() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!isValidPack(data?.pack)) return null
    return {
      ...data,
      answers: data.answers || {},
      memorized: data.memorized || {},
      reviewedIdeas: data.reviewedIdeas || {},
    }
  } catch {
    return null
  }
}

export function saveSession(session) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // التخزين غير متاح (تصفح خاص أو مساحة ممتلئة): التطبيق يعمل بدونه
  }
}

export function loadSavedStudies() {
  try {
    const data = JSON.parse(localStorage.getItem(STUDY_LIBRARY_KEY) || '[]')
    if (!Array.isArray(data)) return []
    return data
      .filter(
        (study) =>
          study &&
          typeof study.savedId === 'string' &&
          typeof study.sourceText === 'string' &&
          isValidPack(study.pack),
      )
      .sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt))
  } catch {
    return []
  }
}

export function saveStudyToLibrary(session) {
  if (!session?.sourceText || !isValidPack(session.pack)) return null
  const saved = {
    ...session,
    savedId: globalThis.crypto?.randomUUID?.() || `saved-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    savedAt: new Date().toISOString(),
  }
  try {
    localStorage.setItem(STUDY_LIBRARY_KEY, JSON.stringify([saved, ...loadSavedStudies()]))
    return saved
  } catch {
    return null
  }
}

export function deleteSavedStudy(savedId) {
  try {
    const studies = loadSavedStudies().filter((study) => study.savedId !== savedId)
    localStorage.setItem(STUDY_LIBRARY_KEY, JSON.stringify(studies))
    return true
  } catch {
    return false
  }
}
