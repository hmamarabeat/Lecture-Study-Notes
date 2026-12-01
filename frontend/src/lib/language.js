export function detectContentLanguage(text) {
  const arabicCount = (text.match(/[\u0600-\u06ff]/g) || []).length
  const latinCount = (text.match(/[a-z]/gi) || []).length
  return arabicCount > 0 && arabicCount >= latinCount ? 'ar' : 'en'
}
