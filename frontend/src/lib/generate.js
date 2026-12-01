import { buildStudyPack, validateText, StudyInputError } from './engine.js'
import { generateWithGemini, GeminiError, resolveGeminiModel } from './gemini.js'
import { DEMO } from './api.js'

export const GEMINI_KEY = DEMO ? '' : (import.meta.env.VITE_GEMINI_API_KEY || '').trim()
export const GEMINI_MODEL = resolveGeminiModel(import.meta.env.VITE_GEMINI_MODEL)

const local = (text, mode) => ({ ...buildStudyPack(text, mode), engine: 'local' })

/**
 * يرجع { pack, fallbackReason }. عند فشل Gemini ننتقل تلقائياً للمحرك المحلي ونذكر السبب.
 */
export async function generatePack(text, options) {
  const result = await createPack(text, options)
  return { ...result, pack: { ...result.pack, createdAt: new Date().toISOString() } }
}

async function createPack(text, { mode, engine, signal }) {
  const problem = validateText(text)
  if (problem) throw new StudyInputError(problem)
  if (engine !== 'gemini') return { pack: local(text, mode), fallbackReason: '' }

  let reason
  try {
    const pack = await generateWithGemini(text, mode, { apiKey: GEMINI_KEY, model: GEMINI_MODEL, signal })
    return { pack, fallbackReason: '' }
  } catch (error) {
    if (signal?.aborted) throw error
    reason = DEMO
      ? 'المعاينة التجريبية لا تتصل بـ Gemini. شغّل المشروع على جهازك مع المفتاح.'
      : error instanceof GeminiError
        ? error.message
        : 'حدث خطأ غير متوقع أثناء الاتصال بـ Gemini.'
  }
  try {
    return { pack: local(text, mode), fallbackReason: reason }
  } catch (error) {
    if (error instanceof StudyInputError) throw new StudyInputError(`${reason} وتعذّر البديل المحلي أيضاً: ${error.message}`)
    throw error
  }
}
