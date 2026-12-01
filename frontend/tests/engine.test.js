import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildStudyPack, isValidPack, StudyInputError } from '../src/lib/engine.js'
import { SAMPLE_TEXT } from '../src/lib/sample.js'

export const TEXTS = {
  sample: SAMPLE_TEXT,
  history: `قامت الثورة الصناعية في بريطانيا خلال القرن الثامن عشر. أدى اختراع المحرك البخاري إلى تغيير طرق الإنتاج بشكل جذري. انتقل آلاف العمال من الأرياف إلى المدن بحثاً عن العمل في المصانع. ساهم الفحم والحديد في توسع الصناعة وبناء السكك الحديدية. ظهرت طبقة اجتماعية جديدة من العمال الصناعيين. أدت ظروف العمل القاسية إلى ظهور النقابات العمالية والمطالبة بقوانين تنظم ساعات العمل.`,
  noPunctuation: Array(6).fill('الشبكات الحاسوبية تربط الأجهزة معا لتبادل البيانات والموارد باستخدام بروتوكولات متفق عليها مثل بروتوكول الانترنت الذي يحدد عناوين الأجهزة').map((s, i) => `${s} في الطبقة رقم ${['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة'][i]}`).join(' '),
  english: `Operating systems manage hardware resources for applications. A process is a program in execution with its own memory space. A thread is the smallest unit of scheduling inside a process. Deadlock is a state where processes wait forever for each other. Virtual memory is a technique that uses disk space to extend physical memory. The scheduler decides which process runs next on the processor.`,
  short: `الماء ضروري للحياة. يغطي الماء معظم سطح الأرض. يتبخر الماء بفعل الحرارة. تتكون الغيوم من بخار الماء. يعود الماء إلى الأرض على شكل أمطار.`,
}

for (const [name, text] of Object.entries(TEXTS)) {
  if (name === 'short') continue
  for (const mode of ['simple', 'academic']) {
    test(`${name} / ${mode}`, () => {
      const pack = buildStudyPack(text, mode)
      assert.ok(isValidPack(pack))
      assert.equal(new Set(pack.ideas).size, 5)
      assert.equal(pack.ideaDetails.length, 5)
      assert.equal(pack.terms.length, 20)
      assert.equal(pack.quiz.length, 20)
      assert.equal(pack.language, name === 'english' ? 'en' : 'ar')
      for (const q of pack.quiz) {
        assert.equal(new Set(q.options).size, 4)
        assert.equal(q.options[q.correctIndex], q.answer)
        assert.ok(!q.question.includes(`${q.answer} `) , `answer leaked: ${q.question}`)
      }
      assert.deepEqual(buildStudyPack(text, mode), pack, 'deterministic')
    })
  }
}

test('rejects empty, short and unusable input', () => {
  for (const bad of ['', '   ', 'نص قصير', TEXTS.short, 'ا'.repeat(200), '1234567890 '.repeat(20), 'كلمة '.repeat(60), '!!! ??? ... '.repeat(10)]) {
    assert.throws(() => buildStudyPack(bad), StudyInputError, bad.slice(0, 20))
  }
})

test('large input stays fast', () => {
  const big = Array.from({ length: 700 }, (_, i) => `المفهوم رقم${i} يعتمد على العنصر${i % 50} في تفسير الظاهرة${i % 70} العلمية.`).join('\n')
  const start = Date.now()
  buildStudyPack(big.slice(0, 99000))
  assert.ok(Date.now() - start < 5000)
})
