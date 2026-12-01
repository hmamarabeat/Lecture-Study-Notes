import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { generateWithGemini, extractJson, toStudyPack, resolveGeminiModel, DEFAULT_MODEL, FALLBACK_MODELS } from '../src/lib/gemini.js'
import { isValidPack } from '../src/lib/engine.js'

const good = () => ({
  sufficient: true,
  title: 'عنوان',
  keyIdeas: ['١', '٢', '٣', '٤', '٥'].map((n) => `فكرة ${n}`),
  ideaDetails: Array.from({ length: 5 }, (_, n) => ({ explanation: `شرح فكرة ${n}`, example: `مثال ${n}` })),
  keyTerms: Array.from({ length: 10 }, (_, n) => ({ term: `مصطلح ${n}`, definition: `شرح ${n}` })),
  quiz: Array.from({ length: 20 }, (_, n) => ({
    question: `سؤال ${n}`,
    options: ['صح', 'خطأ1', 'خطأ2', 'خطأ3'],
    correctIndex: 0,
    explanation: 'لأن',
    optionNotes: ['', 'ن1', 'ن2', 'ن3'],
  })),
})
const reply = (data, extra = {}) =>
  new Response(JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(data) }] } }], ...extra }))
const realFetch = globalThis.fetch
afterEach(() => (globalThis.fetch = realFetch))
const run = () => generateWithGemini('نص', 'simple', { apiKey: 'k' })
const rejects = (code) => assert.rejects(run, (e) => e.code === code && /[؀-ۿ]/.test(e.message))

test('valid response becomes a pack; shuffle keeps answers and notes aligned', () => {
  for (let i = 0; i < 50; i++) {
    const pack = toStudyPack(good(), { mode: 'simple', model: 'm' })
    assert.ok(isValidPack(pack))
    for (const q of pack.quiz) {
      assert.equal(q.options[q.correctIndex], 'صح')
      q.options.forEach((o, k) => assert.equal(q.wrongReasons[k], o === 'صح' ? '' : `ن${o.at(-1)}`))
    }
  }
})

test('bad shapes are rejected', () => {
  const breakers = [
    (d) => d.keyIdeas.pop(),
    (d) => (d.keyIdeas[1] = d.keyIdeas[0]),
    (d) => d.ideaDetails.pop(),
    (d) => (d.keyTerms = []),
    (d) => d.quiz.pop(),
    (d) => (d.quiz[0].correctIndex = 4),
    (d) => (d.quiz[0].correctIndex = '0'),
    (d) => (d.quiz[1].options = ['a', 'a', 'b', 'c']),
    (d) => (d.quiz[2] = null),
    (d) => (d.keyIdeas = 'x'),
  ]
  for (const breakIt of breakers) {
    const data = good()
    breakIt(data)
    assert.throws(() => toStudyPack(data, { mode: 'simple' }), { code: 'invalid' })
  }
  assert.throws(() => toStudyPack(null, {}), { code: 'invalid' })
  assert.throws(() => toStudyPack({ sufficient: false }, {}), { code: 'insufficient' })
  assert.deepEqual(extractJson('```json\n{"a":1}\n```'), { a: 1 })
  assert.throws(() => extractJson('لا يوجد'), { code: 'invalid' })
})

test('request: key in header only, default model, JSON mode without a response schema', async () => {
  let seen
  globalThis.fetch = async (url, options) => {
    seen = { url, options }
    return reply(good())
  }
  const pack = await run()
  assert.equal(pack.engine, 'gemini')
  assert.ok(seen.url.endsWith(`/${DEFAULT_MODEL}:generateContent`))
  assert.ok(!seen.url.includes('key='))
  assert.equal(seen.options.headers['x-goog-api-key'], 'k')
  const body = JSON.parse(seen.options.body)
  assert.deepEqual(body.generationConfig, { responseMimeType: 'application/json' })
  assert.equal(body.generationConfig.responseSchema, undefined)
  assert.equal(body.generationConfig.responseJsonSchema, undefined)
  assert.ok(body.systemInstruction.parts[0].text)
})

test('configured model is used in the generateContent URL', async () => {
  let url
  globalThis.fetch = async (requestUrl) => {
    url = requestUrl
    return reply(good())
  }
  const model = resolveGeminiModel('  models/custom-flash  ')
  const pack = await generateWithGemini('نص', 'simple', { apiKey: 'k', model })
  assert.ok(url.endsWith('/custom-flash:generateContent'))
  assert.equal(pack.model, 'custom-flash')
  assert.equal(resolveGeminiModel('  '), DEFAULT_MODEL)
})

test('503 retries with backoff then uses the first fallback model', async () => {
  const urls = []
  globalThis.fetch = async (url) => {
    urls.push(url)
    return urls.length <= 3 ? new Response('busy', { status: 503 }) : reply(good())
  }
  const pack = await run()
  assert.equal(urls.length, 4)
  assert.ok(urls.slice(0, 3).every((url) => url.endsWith(`/${DEFAULT_MODEL}:generateContent`)))
  assert.ok(urls[3].endsWith(`/${FALLBACK_MODELS[0]}:generateContent`))
  assert.equal(pack.model, FALLBACK_MODELS[0])
})

test('429 and temporary network failures are retried', async () => {
  for (const failure of [
    () => new Response('{}', { status: 429 }),
    () => { throw new TypeError('offline') },
  ]) {
    let calls = 0
    globalThis.fetch = async () => {
      calls += 1
      return calls === 1 ? failure() : reply(good())
    }
    const pack = await run()
    assert.equal(calls, 2)
    assert.equal(pack.engine, 'gemini')
  }
})

test('unavailable configured model moves directly to the fallback', async () => {
  const urls = []
  globalThis.fetch = async (url) => {
    urls.push(url)
    return urls.length === 1 ? new Response('{}', { status: 404 }) : reply(good())
  }
  const pack = await generateWithGemini('نص', 'simple', { apiKey: 'k', model: 'not-available' })
  assert.equal(urls.length, 2)
  assert.ok(urls[0].endsWith('/not-available:generateContent'))
  assert.ok(urls[1].endsWith(`/${FALLBACK_MODELS[0]}:generateContent`))
  assert.equal(pack.model, FALLBACK_MODELS[0])
})

test('400 is not retried with a second request format', async () => {
  let calls = 0
  globalThis.fetch = async (url, options) => {
    calls += 1
    assert.deepEqual(JSON.parse(options.body).generationConfig, { responseMimeType: 'application/json' })
    return new Response('{"error":{}}', { status: 400 })
  }
  await assert.rejects(run, { code: 'bad_request' })
  assert.equal(calls, 1)
})

test('failures map to clear Arabic reasons', async () => {
  await assert.rejects(generateWithGemini('x', 'simple', { apiKey: ' ' }), { code: 'missing_key' })
  const cases = [
    [400, '{"error":{"details":[{"reason":"API_KEY_INVALID"}]}}', 'bad_key'],
    [400, '{}', 'bad_request'],
    [403, '{}', 'bad_key'],
    [404, '{}', 'bad_model'],
    [200, 'not json', 'invalid'],
    [200, '{}', 'invalid'],
    [200, '{"promptFeedback":{"blockReason":"SAFETY"}}', 'blocked'],
    [200, '{"candidates":[{"finishReason":"MAX_TOKENS"}]}', 'too_long'],
  ]
  for (const [status, body, code] of cases) {
    globalThis.fetch = async () => new Response(body, { status })
    await rejects(code)
  }
})
