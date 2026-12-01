export const ENDPOINT = 'https://api.web3forms.com/submit'
export const MISSING_KEY_MESSAGE =
  'لم يتم ضبط مفتاح الإرسال (VITE_WEB3FORMS_ACCESS_KEY) بعد. يمكنك إضافة المفتاح في إعدادات البيئة لتفعيل الإرسال.'

export async function sendFeedback(fields) {
  const key = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim()
  if (!key) throw new Error(MISSING_KEY_MESSAGE)

  let response
  let data
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: key,
        subject: 'ملاحظة جديدة من أداة ملخّص المحاضرات',
        from_name: fields.studentName.trim() || 'طالب',
        study_topic: fields.studyTopic.trim(),
        feedback_type: fields.feedbackType,
        message: fields.message.trim(),
        botcheck: '',
      }),
      signal: AbortSignal.timeout(15000),
    })
    data = await response.json()
  } catch {
    throw new Error('تعذّر الاتصال بخدمة الإرسال. تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى.')
  }
  if (response.status !== 200 || data?.success !== true) {
    throw new Error('لم تقبل خدمة الإرسال الطلب. بياناتك محفوظة في النموذج، حاول مرة أخرى لاحقاً.')
  }
}
