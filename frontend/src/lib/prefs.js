const KEY = 'study_engine_v1'

export function loadEngine(fallback) {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'local' || value === 'gemini' ? value : fallback
  } catch {
    return fallback
  }
}

export function saveEngine(value) {
  try {
    localStorage.setItem(KEY, value)
  } catch {
    // تفضيل اختياري
  }
}
