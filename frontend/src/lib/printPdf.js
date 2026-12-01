// تصدير PDF عبر طباعة المتصفح: محرك المتصفح يشكّل الحروف العربية بنفسه فلا تتقطع ولا تنعكس.

const FONT_TIMEOUT = 5000
const SAMPLE = 'أبجد هوز Abc 123'
let restorePrevious = () => {}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** يحمّل أوزان Cairo قبل الطباعة، لأن الورقة مخفية على الشاشة فقد لا تُحمَّل أوزانها. */
export async function loadPrintFont(fonts = document.fonts, timeout = FONT_TIMEOUT) {
  if (!fonts?.load) return false
  try {
    const loaded = await Promise.race([
      Promise.all([400, 600, 700, 800].map((w) => fonts.load(`${w} 16px Cairo`, SAMPLE))),
      wait(timeout).then(() => null),
    ])
    return Boolean(loaded) && loaded.every((faces) => faces.length > 0)
  } catch {
    return false
  }
}

export const fileName = (title) =>
  `مراجعة - ${title}`.replace(/[\\/:*?"<>|\n\r]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100)

/**
 * يفتح نافذة الطباعة. يرجع { fontReady, dialogSeen }.
 * المتصفح لا يخبر الصفحة إن حفظ المستخدم الملف أو ألغى، فكلا الحالتين تنهيان الانتظار بنفس الطريقة.
 */
export async function exportPdf(title, { win = window, doc = document, settle = 1200 } = {}) {
  if (typeof win.print !== 'function') throw new Error('print-unsupported')
  const fontReady = await loadPrintFont(doc.fonts)
  // مهلة قصيرة حتى تظهر حالة «جاري التجهيز» قبل أن توقف نافذة الطباعة الصفحة
  await wait(80)

  restorePrevious()
  const originalTitle = doc.title
  let dialogSeen = false
  let finished
  const done = new Promise((resolve) => (finished = resolve))
  const onBefore = () => (dialogSeen = true)
  const onAfter = () => {
    dialogSeen = true
    restore()
    finished()
  }
  // بعض متصفحات الهاتف لا تنتظر إغلاق النافذة، لذلك لا نعيد العنوان إلا بعد afterprint أو عند التصدير التالي
  const restore = () => {
    win.removeEventListener('beforeprint', onBefore)
    win.removeEventListener('afterprint', onAfter)
    doc.title = originalTitle
    restorePrevious = () => {}
  }
  restorePrevious = restore

  win.addEventListener('beforeprint', onBefore)
  win.addEventListener('afterprint', onAfter)
  try {
    doc.title = fileName(title) // يصبح اسم الملف المقترح
    win.print()
  } catch (error) {
    restore()
    throw error
  }
  await Promise.race([done, wait(settle)])
  return { fontReady, dialogSeen }
}
