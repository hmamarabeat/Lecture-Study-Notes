import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

const MAX_BYTES = 10 * 1024 * 1024
const TEXT_EXTENSIONS = new Set(['txt', 'md', 'csv', 'json', 'xml', 'yaml', 'yml', 'log', 'html', 'htm'])

const ERRORS = {
  ar: {
    type: 'نوع الملف غير مدعوم. اختر PDF أو ملفاً نصياً مثل TXT أو MD أو CSV.',
    size: 'حجم الملف يتجاوز الحد المسموح (10 ميغابايت).',
    empty: 'الملف فارغ.',
    encoding: 'تعذّرت قراءة ترميز الملف النصي.',
    pdf: 'تعذّرت قراءة PDF. تأكد أنه صالح وغير محمي بكلمة مرور.',
    noPdfText: 'هذا الـPDF لا يحتوي نصاً قابلاً للاستخراج؛ ملفات الصور تحتاج OCR.',
  },
  en: {
    type: 'Unsupported file. Choose a PDF or a text file such as TXT, MD, or CSV.',
    size: 'The file exceeds the 10 MB limit.',
    empty: 'The file is empty.',
    encoding: 'Could not read the text file encoding.',
    pdf: 'Could not read the PDF. Make sure it is valid and not password-protected.',
    noPdfText: 'This PDF has no extractable text. Image-only PDFs require OCR.',
  },
}

function message(language, code) {
  return (ERRORS[language] || ERRORS.ar)[code]
}

function decodeText(bytes, language) {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes)
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    try {
      return new TextDecoder('windows-1256').decode(bytes)
    } catch {
      throw new Error(message(language, 'encoding'))
    }
  }
}

async function extractPdf(bytes, language) {
  let loadingTask
  try {
    const pdfjs = await import('pdfjs-dist')
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
    loadingTask = pdfjs.getDocument({ data: bytes })
    const document = await loadingTask.promise
    const pages = []
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber)
      const content = await page.getTextContent()
      pages.push(content.items.map((item) => ('str' in item ? item.str : '')).join(' '))
    }
    const text = pages.join('\n\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
    if (!text) throw new Error(message(language, 'noPdfText'))
    return text
  } catch (error) {
    if (error instanceof Error && error.message === message(language, 'noPdfText')) throw error
    throw new Error(message(language, 'pdf'))
  } finally {
    if (loadingTask) {
      try {
        await loadingTask.destroy()
      } catch {
        throw new Error(message(language, 'pdf'))
      }
    }
  }
}

export async function readStudyFile(file, language = 'ar') {
  if (!file) throw new Error(message(language, 'empty'))
  if (file.size > MAX_BYTES) throw new Error(message(language, 'size'))
  if (file.size === 0) throw new Error(message(language, 'empty'))

  const extension = file.name.split('.').pop()?.toLowerCase() || ''
  const isPdf = extension === 'pdf' || file.type === 'application/pdf'
  const isText =
    TEXT_EXTENSIONS.has(extension) ||
    (file.type || '').startsWith('text/') ||
    ['application/json', 'application/xml'].includes(file.type || '')
  if (!isPdf && !isText) throw new Error(message(language, 'type'))

  let bytes
  try {
    bytes = new Uint8Array(await file.arrayBuffer())
  } catch {
    throw new Error(message(language, 'encoding'))
  }
  const text = isPdf
    ? await extractPdf(bytes, language)
    : decodeText(bytes, language).replace(/^\uFEFF/, '')
  if (text.includes('\u0000')) throw new Error(message(language, 'encoding'))

  const normalized = extension === 'html' || extension === 'htm'
    ? new DOMParser().parseFromString(text, 'text/html').body.textContent || ''
    : text
  if (!normalized.trim()) throw new Error(message(language, 'empty'))
  return { text: normalized.trim(), name: file.name }
}
