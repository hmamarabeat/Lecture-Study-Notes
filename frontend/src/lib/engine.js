// محرك تحليل نصي حتمي يعمل بالكامل داخل المتصفح (بدون خوادم أو قاعدة بيانات).
import { detectContentLanguage } from './language.js'

export const MIN_CHARS = 30
export const MAX_CHARS = 100_000
const INPUT_MESSAGES = {
  ar: {
    short: 'أدخل نصاً أطول وغنياً بالمعلومات ليستخرج النظام 5 أفكار و20 سؤالاً بدقة.',
    long: 'النص طويل جداً (أكثر من 100 ألف حرف). قسّم المحاضرة إلى أجزاء ثم لخّص كل جزء على حدة.',
  },
  en: {
    short: 'Add more information so the app can create 5 key ideas and 20 questions.',
    long: 'The text is too long (over 100,000 characters). Split it into smaller sections and analyze them separately.',
  },
}

export const SHORT_TEXT_MESSAGE = INPUT_MESSAGES.ar.short
export const LONG_TEXT_MESSAGE = INPUT_MESSAGES.ar.long
const QUIZ_COUNT = 20

export class StudyInputError extends Error {}

const DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g

export function normalize(word) {
  return word
    .replace(DIACRITICS, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
}

const STOPWORDS = new Set(
  `في من على الى عن مع هذا هذه ذلك تلك هؤلاء الذي التي الذين اللذان اللتان ما ماذا لا لم لن ليس ليست ان انه انها اذا اذ حيث حين عند عندما بين كل بعض غير او ام ثم بل لكن لكنه لكنها قد لقد كان كانت يكون تكون هو هي هم هن نحن انت انا كما كذلك ايضا لذلك لان لانه حتي منذ خلال بعد قبل فوق تحت دون ضد نحو لدي لدى به بها فيه فيها منه منها عليه عليها اليه اليها له لها لهم وهو وهي وهذا وهذه فان فانه اما اي اية كيف متي اين هنا هناك يتم تم يمكن يجب اكثر اقل جدا فقط مثل مثلا عده عدد احد احدي اول اولي ثاني ثانيه التالي التاليه يعد تعد يعتبر تعتبر يسمي تسمي المسؤول بشكل بصوره غالبا عاده نفس ذات كلما مما بما فيما وقد والتي والذي حول لدى امام وراء ضمن عبر سوف سوي الا انما ولا وما وفي ومن وعلي
  the a an and or but of in on at to for from by with as is are was were be been being this that these those it its their his her we you they he she not no can could may might will would should which who whom what when where why how than then also into such more most some any each other only very if so do does did has have had`
    .split(/\s+/)
    .map(normalize),
)

const WORD_RE = /[\p{L}\p{M}\p{N}]+/gu
const words = (s) => s.match(WORD_RE) || []

/** جذر تقريبي خفيف: يزيل أل التعريف وحروف العطف والجر الملتصقة. */
export function stem(word) {
  let w = normalize(word)
  const prefix = ['وبال', 'وال', 'بال', 'كال', 'فال', 'لل', 'ال'].find(
    (p) => w.startsWith(p) && w.length - p.length >= 3,
  )
  if (prefix) w = w.slice(prefix.length)
  return w
}

const isContent = (w) => {
  const n = normalize(w)
  return n.length > 2 && !STOPWORDS.has(n) && !/^\p{N}+$/u.test(n)
}
const contentStems = (s) => words(s).filter(isContent).map(stem)

function hashString(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

function shuffle(items, seed) {
  const out = [...items]
  let state = seed || 1
  for (let i = out.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const j = Math.floor((state / 4294967296) * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function overlap(a, b) {
  const A = new Set(a)
  const B = new Set(b)
  if (!A.size || !B.size) return 0
  let n = 0
  for (const x of A) if (B.has(x)) n++
  return n / Math.min(A.size, B.size)
}

/* ---------- التقسيم إلى جمل ---------- */

const clean = (s) =>
  s
    .replace(/^\s*(?:[-*•▪◦●–—#>]+|\(?[0-9٠-٩]{1,3}[.)\-:]\s)\s*/u, '')
    .replace(/\s+/g, ' ')
    .replace(/^[،,؛;:\s]+|[،,؛;:.\s]+$/g, '')
    .trim()

function chunkLong(sentence, limit = 38) {
  if (words(sentence).length <= limit + 7) return [sentence]
  const parts = sentence.split(/(?<=[،,])\s+/)
  const out = []
  let buffer = ''
  for (const part of parts) {
    const joined = buffer ? `${buffer} ${part}` : part
    if (buffer && words(joined).length > limit) {
      out.push(buffer)
      buffer = part
    } else buffer = joined
  }
  if (buffer) out.push(buffer)
  // نص مفرَّغ من تسجيل بدون أي ترقيم: نقطّعه بعدد الكلمات
  return out.flatMap((p) => {
    const tokens = p.split(/\s+/)
    if (tokens.length <= limit + 7) return [p]
    const pieces = []
    for (let i = 0; i < tokens.length; i += 24) pieces.push(tokens.slice(i, i + 24).join(' '))
    return pieces
  })
}

export function splitSentences(text) {
  // أسطر النص المنسوخ من PDF تنكسر في منتصف الجملة، فنصل السطر الطويل غير المنتهي بما بعده.
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trim())
  const blocks = []
  let open = false
  for (const line of lines) {
    if (!line) {
      open = false
      continue
    }
    const startsItem = /^(?:[-*•▪◦●#]|\(?[0-9٠-٩]{1,3}[.)\-]\s)/u.test(line)
    if (open && !startsItem) blocks[blocks.length - 1] += ` ${line}`
    else blocks.push(line)
    open = line.length >= 55 && !/[.!?؟؛:]$/.test(line)
  }

  const seen = []
  const result = []
  for (const block of blocks) {
    for (const raw of block.split(/(?<=[.!?؟؛;])(?=\s|$)|(?<=[؟!؛])/u)) {
      for (const piece of chunkLong(clean(raw))) {
        const s = clean(piece)
        if (words(s).length < 3 || s.length < 12) continue
        const stems = contentStems(s)
        if (stems.length < 2) continue
        const key = words(s).map(normalize).join(' ')
        if (seen.includes(key)) continue
        seen.push(key)
        result.push(s)
      }
    }
  }
  return result
}

/** إذا كانت الجمل أقل من المطلوب نقسّمها عند الفواصل للحصول على أفكار مستقلة. */
function expandClauses(sentences, needed, language) {
  const list = [...sentences]
  while (list.length < needed) {
    let best = null
    list.forEach((s, index) => {
      const splitPattern =
        language === 'en'
          ? /\s*[,;:]\s+|\s+(?=(?:and|while|but|because|whereas|which)\s)/i
          : /\s*[،,:]\s+|\s+(?=(?:ثم|بينما|لكن|حيث|كما)\s)|\s+(?=و[تي]\S{3,})/u
      const parts = s.split(splitPattern).map(clean)
      if (parts.length < 2) return
      for (let cut = 1; cut < parts.length; cut++) {
        const left = parts.slice(0, cut).join('، ')
        const right = parts.slice(cut).join('، ')
        const score = Math.min(words(left).length, words(right).length)
        if (score >= 3 && (!best || score > best.score)) best = { index, left, right, score }
      }
    })
    if (!best) break
    list.splice(best.index, 1, best.left, best.right)
  }
  return list
}

/* ---------- ترتيب الجمل ---------- */

const CUES = /(أهم|اهم|رئيسي|أساسي|اساسي|لذلك|بالتالي|نستنتج|الخلاصة|يتميز|تتميز|ينقسم|تنقسم|يتكون|تتكون|يعتمد|تعتمد|يؤدي|تؤدي|عوامل|مراحل|أنواع|خصائص|تعريف|important|main|therefore|consists|key)/i

function rankSentences(sentences, frequency) {
  return sentences.map((text, index) => {
    const stems = contentStems(text)
    const unique = [...new Set(stems)]
    let score = unique.reduce((sum, s) => sum + (frequency.get(s) || 0), 0) / Math.sqrt(unique.length || 1)
    if (CUES.test(text)) score *= 1.25
    if (parseDefinition(text)) score *= 1.3
    if (index === 0) score *= 1.15
    const count = words(text).length
    if (count < 6) score *= 0.6
    if (count > 35) score *= 0.8
    return { text, index, stems, score }
  })
}

function pickIdeas(ranked, count) {
  const sorted = [...ranked].sort((a, b) => b.score - a.score || a.index - b.index)
  const chosen = []
  for (const threshold of [0.55, 0.8, 1.01]) {
    for (const item of sorted) {
      if (chosen.length >= count) break
      if (chosen.includes(item)) continue
      if (chosen.every((c) => overlap(c.stems, item.stems) < threshold)) chosen.push(item)
    }
    if (chosen.length >= count) break
  }
  return chosen.sort((a, b) => a.index - b.index)
}

export function shorten(sentence, max) {
  if (sentence.length <= max) return sentence
  const head = sentence.slice(0, max + 1)
  const comma = Math.max(head.lastIndexOf('،'), head.lastIndexOf(','))
  const cut = comma > max * 0.5 ? comma : head.lastIndexOf(' ')
  return `${head.slice(0, cut > 0 ? cut : max).replace(/[،,\s]+$/, '')}…`
}

/* ---------- المصطلحات ---------- */

const DEFINITION_PATTERNS = [
  // "المصطلح: الشرح"
  /^(?<term>[^:،,.()]{2,50})\s*:\s+(?<def>.{12,})$/u,
  // "يعرّف X بأنه ..." / "تُعرف X بأنها ..."
  /^(?:و)?(?:[يت][ً-ْ]*ع[ً-ْ]*ر[ً-ْ]*[َُِّْ]*ف[ً-ْ]*)\s+(?<term>.{2,50}?)\s+(?:على\s+)?(?:بأنه|بأنها|أنه|أنها)\s+(?<def>.{10,})$/u,
  // "يقصد بـ X ..."
  /^(?:و)?[يًُ-ْ]*قصد\s+ب(?:ـ\s*)?(?<term>\S+(?:\s+(?:ال)\S+){0,2})\s*(?:[:،]\s*)?(?<def>.{10,})$/u,
  // "X هو/هي ..."
  /^(?:(?:و)?أما\s+)?(?<term>[^،,.:]{2,50}?)\s+(?:فهو|فهي|هو|هي|هوَ|هيَ)\s+(?<def>.{12,})$/u,
  // "X عبارة عن ..."
  /^(?<term>[^،,.:]{2,50}?)\s+عبارة\s+عن\s+(?<def>.{8,})$/u,
  // English: "X is/are/refers to ..."
  /^(?<term>(?:[A-Z][\w-]*)(?:\s+[\w-]+){0,3}?)\s+(?:is|are|refers to|is defined as|means)\s+(?<def>.{12,})$/u,
]

const BAD_TERM_START = new Set(
  `هذا هذه ذلك تلك هو هي هم وهو وهي ومن من في على إن أن لأن حيث كما ثم لكن قد كان لذلك بعض كل أهم من أبرز محاضرة الدرس الفصل ملاحظة مثال أي ما الذي التي يعد تعد يعتبر تعتبر تنقسم ينقسم تتكون يتكون تتأثر يتأثر تعتمد يعتمد it this that these those there he she they we which what`
    .split(/\s+/)
    .map(normalize),
)

export function parseDefinition(sentence) {
  for (const pattern of DEFINITION_PATTERNS) {
    const match = sentence.match(pattern)
    if (!match) continue
    const term = clean(match.groups.term)
      .replace(/^["«“]|["»”]$/g, '')
      .replace(/^(?:A|An|The)\s+/, '')
    const definition = clean(match.groups.def)
    const parts = words(term)
    if (!parts.length || parts.length > 5) continue
    if (BAD_TERM_START.has(normalize(parts[0])) || !parts.some(isContent)) continue
    return { term, definition }
  }
  return null
}

const sameTerm = (a, b) => {
  const x = words(a).map(stem).join(' ')
  const y = words(b).map(stem).join(' ')
  return ` ${x} `.includes(` ${y} `) || ` ${y} `.includes(` ${x} `)
}

/** كلمات تبدو أفعالاً مضارعة ولا تصلح كمصطلحات احتياطية. */
const looksLikeVerb = (w) => /^[وف]?[يت]/.test(normalize(w)) && !/^(?:ال|تر|تف|تح|تط|تك|تو|تن|تع|تق|تم)/.test(normalize(w))

function extractTerms(sentences, frequency, limit) {
  const terms = []
  for (const sentence of sentences) {
    const found = parseDefinition(sentence)
    if (found && !terms.some((t) => sameTerm(t.term, found.term))) {
      terms.push({ ...found, source: sentence, isDefinition: true })
    }
    if (terms.length >= limit) return terms
  }

  // احتياط أول: عبارات من كلمتين معرّفتين (مثل: المحرك البخاري)
  const phrases = []
  for (const sentence of sentences) {
    for (const m of sentence.matchAll(/(?<![\p{L}\p{M}])(ال[\p{L}\p{M}]{3,}) (ال[\p{L}\p{M}]{3,})(?![\p{L}\p{M}])/gu)) {
      if (!isContent(m[1]) || !isContent(m[2])) continue
      const weight = (frequency.get(stem(m[1])) || 0) + (frequency.get(stem(m[2])) || 0)
      phrases.push({ phrase: m[0], sentence, weight })
    }
  }
  for (const { phrase, sentence } of phrases.sort((a, b) => b.weight - a.weight)) {
    if (terms.length >= limit) return terms
    if (terms.some((t) => t.source === sentence || sameTerm(t.term, phrase))) continue
    terms.push({ term: phrase, definition: sentence, source: sentence, isDefinition: false })
  }

  // احتياط ثانٍ: أكثر الكلمات تكراراً مع الجملة التي وردت فيها
  const surface = new Map()
  for (const sentence of sentences) {
    for (const w of words(sentence)) {
      if (!isContent(w) || looksLikeVerb(w)) continue
      const key = stem(w)
      const entry = surface.get(key) || { word: w, source: sentence }
      // نفضّل الصيغة المعرّفة بدون حرف عطف أو جر ملتصق
      if (/^ال/.test(w) && !/^ال/.test(entry.word)) entry.word = w
      surface.set(key, entry)
    }
  }
  const candidates = [...surface.entries()].sort(
    (a, b) =>
      (frequency.get(b[0]) || 0) - (frequency.get(a[0]) || 0) ||
      Number(/^ال/.test(b[1].word)) - Number(/^ال/.test(a[1].word)) ||
      b[0].length - a[0].length,
  )
  const used = new Set(terms.map((t) => t.source))
  for (const allowReuse of [false, true]) {
    for (const [, entry] of candidates) {
      if (terms.length >= limit) return terms
      if (terms.some((t) => sameTerm(t.term, entry.word))) continue
      const source =
        sentences.find((s) => !used.has(s) && words(s).some((w) => stem(w) === stem(entry.word))) ||
        (allowReuse ? entry.source : null)
      if (!source) continue
      used.add(source)
      terms.push({ term: entry.word, definition: source, source, isDefinition: false })
    }
  }
  return terms
}

/* ---------- الأسئلة ---------- */

const BLANK = 'ــــــــ'

/** يستبدل المصطلح (بأي سابقة ملتصقة أو تشكيل) بفراغ. */
export function maskTerm(sentence, term) {
  const target = words(term).map(stem)
  const tokens = [...sentence.matchAll(WORD_RE)]
  const ranges = []
  for (let i = 0; i + target.length <= tokens.length; i++) {
    if (target.every((t, k) => stem(tokens[i + k][0]).replace(/^[وفبلك](?=ال)/, '') === t || stem(tokens[i + k][0]) === t)) {
      const last = tokens[i + target.length - 1]
      ranges.push([tokens[i].index, last.index + last[0].length])
      i += target.length - 1
    }
  }
  let out = sentence
  for (const [from, to] of ranges.reverse()) out = out.slice(0, from) + BLANK + out.slice(to)
  return { text: out, found: ranges.length > 0 }
}

function buildIdeaDetails(ideas, sentences, language) {
  const examples = sentences.filter((sentence) =>
    language === 'en' ? /\b(for example|such as|e\.g\.|example)\b/i.test(sentence) : /(مثل|على سبيل المثال|مثال)/u.test(sentence),
  )
  return ideas.map((idea) => {
    const ideaStems = contentStems(idea)
    const related = sentences
      .map((text, index) => ({ text, index, score: overlap(ideaStems, contentStems(text)) }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
    const source = related[0]?.text || idea
    const supporting = related.find((item) => item.text !== source && item.score > 0)?.text
    const example = examples.find((sentence) => overlap(ideaStems, contentStems(sentence)) > 0) || supporting || source
    return {
      explanation:
        language === 'en'
          ? `In the lecture, this idea means: ${source}${supporting ? ` ${supporting}` : ''}`
          : `يوضح النص هذه الفكرة: ${source}${supporting ? ` ${supporting}` : ''}`,
      example:
        language === 'en'
          ? `Example or supporting context from the lecture: ${example}`
          : `مثال أو سياق داعم من المحاضرة: ${example}`,
    }
  })
}

function buildQuiz(terms, sentences, frequency, seed, language) {
  const candidates = terms.map((term) => ({ label: term.term, term, frequency: Number.MAX_SAFE_INTEGER }))
  const seen = new Set(candidates.map((item) => normalize(item.label)))

  for (const sentence of sentences) {
    for (const word of words(sentence)) {
      const key = stem(word)
      if (!isContent(word) || looksLikeVerb(word) || seen.has(key)) continue
      seen.add(key)
      candidates.push({
        label: word,
        term: null,
        source: sentence,
        frequency: frequency.get(key) || 0,
      })
    }
  }

  const ordered = [
    ...candidates.filter((item) => item.term?.isDefinition),
    ...candidates.filter((item) => !item.term?.isDefinition).sort((a, b) => b.frequency - a.frequency),
  ]
  const questions = []
  const usedAnswers = new Set()

  for (const candidate of ordered) {
    if (questions.length === QUIZ_COUNT) break
    const label = candidate.label
    const answerKey = normalize(label)
    if (usedAnswers.has(answerKey)) continue
    const source = candidate.term?.source || candidate.source || sentences.find((s) => maskTerm(s, label).found)
    if (!source) continue
    const useDefinition = Boolean(candidate.term?.isDefinition)
    const promptSource = useDefinition ? candidate.term.definition : source
    const masked = maskTerm(promptSource, label)
    if (!masked.found && !useDefinition) continue

    let distractors = ordered
      .filter((item) => !sameTerm(item.label, label) && !maskTerm(promptSource, item.label).found)
      .map((item) => item.label)
    if (new Set(distractors.map(normalize)).size < 3) {
      distractors = ordered.filter((item) => !sameTerm(item.label, label)).map((item) => item.label)
    }
    distractors = [...new Set(distractors.map((item) => item.trim()).filter(Boolean))]
    if (distractors.length < 3) continue

    const selected = shuffle(distractors, seed + questions.length).slice(0, 3)
    const options = shuffle([label, ...selected], seed + 31 * (questions.length + 1))
    const quote = shorten(source, language === 'en' ? 280 : 240)
    const prompt = useDefinition ? candidate.term.definition : masked.text
    questions.push({
      id: `q${questions.length + 1}`,
      question:
        language === 'en'
          ? useDefinition
            ? `Which concept matches this description? “${shorten(prompt, 220)}”`
            : `Complete the statement using the lecture: “${shorten(prompt, 220)}”`
          : useDefinition
            ? `أي مفهوم ينطبق عليه هذا الوصف؟ «${shorten(prompt, 220)}»`
            : `أكمل العبارة حسب المحاضرة: «${shorten(prompt, 220)}»`,
      answer: label,
      options,
      correctIndex: options.indexOf(label),
      explanation:
        language === 'en'
          ? `The lecture states: “${quote}”`
          : `ورد في المحاضرة: «${quote}»`,
      wrongReasons: options.map((option) =>
        option === label
          ? ''
          : language === 'en'
            ? `“${option}” does not fit the statement's context in the lecture.`
            : `«${option}» لا يناسب سياق العبارة كما ورد في المحاضرة.`,
      ),
    })
    usedAnswers.add(answerKey)
  }
  return questions
}

/* ---------- الواجهة العامة ---------- */

export function validateText(text, language = detectContentLanguage(text || '')) {
  const trimmed = (text || '').trim()
  const messages = INPUT_MESSAGES[language] || INPUT_MESSAGES.ar
  if (trimmed.length < MIN_CHARS) return messages.short
  if (trimmed.length > MAX_CHARS) return messages.long
  return ''
}

export function buildStudyPack(text, mode = 'simple') {
  const language = detectContentLanguage(text)
  const problem = validateText(text, language)
  if (problem) throw new StudyInputError(problem)

  let sentences = splitSentences(text)
  if (sentences.length < 5) sentences = expandClauses(sentences, 5, language)

  const frequency = new Map()
  for (const s of sentences) for (const w of contentStems(s)) frequency.set(w, (frequency.get(w) || 0) + 1)

  if (sentences.length < 5 || frequency.size < 8)
    throw new StudyInputError(INPUT_MESSAGES[language].short)

  const academic = mode === 'academic'
  const ideas = pickIdeas(rankSentences(sentences, frequency), 5).map((i) =>
    shorten(i.text, academic ? 280 : 140),
  )
  const ideaDetails = buildIdeaDetails(ideas, sentences, language)
  const terms = extractTerms(sentences, frequency, 20)
  const seed = hashString(text.trim())
  const quiz = buildQuiz(terms, sentences, frequency, seed, language)

  if (ideas.length < 5 || terms.length < 10 || quiz.length < QUIZ_COUNT)
    throw new StudyInputError(INPUT_MESSAGES[language].short)

  const firstLine = clean(text.trim().split('\n')[0])
  return {
    version: 1,
    id: `${seed}-${mode}`,
    mode,
    language,
    title:
      firstLine.length >= 4 && firstLine.length <= 80
        ? firstLine
        : language === 'en'
          ? 'Study summary'
          : 'ملخّص المحاضرة',
    ideas,
    ideaDetails,
    terms: terms.map((t, i) => ({
      id: `t${i + 1}`,
      term: t.term,
      definition: t.isDefinition
        ? shorten(t.definition, 320)
        : language === 'en'
          ? `From the lecture: ${shorten(t.definition, 320)}`
          : `ورد في المحاضرة: ${shorten(t.definition, 320)}`,
    })),
    quiz,
  }
}

/** يتحقق من شكل الحزمة القادمة من التخزين المحلي أو من خدمة خارجية. */
export function isValidPack(p) {
  const str = (v) => typeof v === 'string' && v.length > 0
  return Boolean(
    p &&
      p.version === 1 &&
      str(p.id) &&
      str(p.title) &&
      (!p.language || p.language === 'ar' || p.language === 'en') &&
      Array.isArray(p.ideas) &&
      p.ideas.length === 5 &&
      p.ideas.every(str) &&
      (!p.ideaDetails ||
        (Array.isArray(p.ideaDetails) &&
          p.ideaDetails.length === 5 &&
          p.ideaDetails.every((idea) => idea && str(idea.explanation) && str(idea.example)))) &&
      Array.isArray(p.terms) &&
      p.terms.length >= 3 &&
      p.terms.every((t) => t && str(t.id) && str(t.term) && str(t.definition)) &&
      Array.isArray(p.quiz) &&
      (p.quiz.length === 3 || p.quiz.length === QUIZ_COUNT) &&
      p.quiz.every(
        (q) =>
          q &&
          str(q.id) &&
          str(q.question) &&
          str(q.explanation) &&
          Array.isArray(q.options) &&
          q.options.length === 4 &&
          q.options.every(str) &&
          Number.isInteger(q.correctIndex) &&
          q.correctIndex >= 0 &&
          q.correctIndex < 4 &&
          Array.isArray(q.wrongReasons),
      ),
  )
}
