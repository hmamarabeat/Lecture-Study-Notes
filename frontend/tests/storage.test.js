import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  deleteSavedStudy,
  loadSavedStudies,
  loadSession,
  saveSession,
  saveStudyToLibrary,
  STORAGE_KEY,
  STUDY_LIBRARY_KEY,
} from '../src/lib/storage.js'

const pack = {
  version: 1,
  id: 'legacy-pack',
  title: 'Lecture review',
  ideas: ['Idea 1', 'Idea 2', 'Idea 3', 'Idea 4', 'Idea 5'],
  terms: [
    { id: 't1', term: 'Term 1', definition: 'Definition 1' },
    { id: 't2', term: 'Term 2', definition: 'Definition 2' },
    { id: 't3', term: 'Term 3', definition: 'Definition 3' },
  ],
  quiz: Array.from({ length: 3 }, (_, index) => ({
    id: `q${index + 1}`,
    question: `Question ${index + 1}`,
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 0,
    explanation: 'The lecture supports this answer.',
    wrongReasons: ['', '', '', ''],
  })),
}

function installStorage(implementation = new Map()) {
  const store = {
    getItem: (key) => implementation.get(key) ?? null,
    setItem: (key, value) => implementation.set(key, String(value)),
    removeItem: (key) => implementation.delete(key),
  }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: store })
  return () => delete globalThis.localStorage
}

test('loads the last session and defaults state for older saved packs', () => {
  const restore = installStorage(new Map([[STORAGE_KEY, JSON.stringify({
    pack,
    sourceText: 'lecture source',
  })]]))
  try {
    const session = loadSession()
    assert.equal(session.sourceText, 'lecture source')
    assert.deepEqual(session.answers, {})
    assert.deepEqual(session.memorized, {})
    assert.deepEqual(session.reviewedIdeas, {})
  } finally {
    restore()
  }
})

test('saves, lists, and deletes study-library sessions locally', () => {
  const restore = installStorage()
  try {
    const session = { pack, sourceText: 'lecture source', answers: {} }
    saveSession(session)
    assert.equal(loadSession().sourceText, session.sourceText)

    const saved = saveStudyToLibrary(session)
    assert.ok(saved?.savedId)
    assert.equal(loadSavedStudies().length, 1)
    assert.equal(deleteSavedStudy(saved.savedId), true)
    assert.deepEqual(loadSavedStudies(), [])
    assert.equal(globalThis.localStorage.getItem(STUDY_LIBRARY_KEY), '[]')
  } finally {
    restore()
  }
})

test('reports failure when local storage is unavailable or full', () => {
  const restore = installStorage({
    get() { return null },
    set() { throw new Error('quota exceeded') },
    delete() { return true },
  })
  try {
    assert.equal(saveStudyToLibrary({ pack, sourceText: 'lecture source' }), null)
  } finally {
    restore()
  }
})
