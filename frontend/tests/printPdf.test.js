import { test } from 'node:test'
import assert from 'node:assert/strict'
import { exportPdf, fileName, loadPrintFont } from '../src/lib/printPdf.js'

const fonts = { load: async () => [{}] }
const setup = (print) => {
  const win = new EventTarget()
  win.print = print && (() => print(win))
  return { win, doc: { title: 'الأصلي', fonts }, settle: 20 }
}

test('save or cancel: afterprint restores the title', async () => {
  let during
  const env = setup((win) => {
    during = env.doc.title
    win.dispatchEvent(new Event('beforeprint'))
    win.dispatchEvent(new Event('afterprint'))
  })
  assert.deepEqual(await exportPdf('درس', env), { fontReady: true, dialogSeen: true })
  assert.equal(during, 'مراجعة - درس')
  assert.equal(env.doc.title, 'الأصلي')
})

test('silent browser is reported, and the next export does not stack titles', async () => {
  const env = setup(() => {})
  assert.equal((await exportPdf('أ', env)).dialogSeen, false)
  assert.equal((await exportPdf('ب', env)).dialogSeen, false)
  assert.equal(env.doc.title, 'مراجعة - ب')
  env.win.dispatchEvent(new Event('afterprint'))
  assert.equal(env.doc.title, 'الأصلي')
})

test('unsupported or throwing print rejects and keeps the title', async () => {
  await assert.rejects(exportPdf('أ', setup(null)))
  const env = setup(() => {
    throw new Error('blocked')
  })
  await assert.rejects(exportPdf('أ', env), /blocked/)
  assert.equal(env.doc.title, 'الأصلي')
})

test('font failures never block export; file name is safe', async () => {
  assert.equal(await loadPrintFont({ load: async () => [] }), false)
  assert.equal(await loadPrintFont({ load: () => Promise.reject(new Error()) }), false)
  assert.equal(await loadPrintFont({ load: () => new Promise(() => {}) }, 10), false)
  assert.equal(await loadPrintFont(undefined ?? {}), false)
  assert.equal(fileName('a/b:c*?"<>|\nd'), 'مراجعة - a b c d')
  assert.ok(fileName('س'.repeat(500)).length <= 100)
})
