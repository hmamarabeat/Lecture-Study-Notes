import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createTranslator, localizeError } from '../src/lib/i18n.js'

test('translates interface messages with interpolated values', () => {
  assert.equal(createTranslator('en')('quizTitleCount', { total: 20 }), 'Review quiz (20 questions)')
  assert.equal(createTranslator('ar')('quizTitleCount', { total: 20 }), 'اختبار المراجعة (20 سؤال)')
})

test('localizes known API errors and preserves unknown messages', () => {
  assert.equal(localizeError('انتهت الجلسة، سجّل الدخول من جديد.', 'en'), 'Your session expired. Please sign in again.')
  assert.equal(localizeError('الطالب غير موجود.', 'ar'), 'الطالب غير موجود.')
  assert.equal(localizeError('Custom server message', 'en'), 'Custom server message')
})
