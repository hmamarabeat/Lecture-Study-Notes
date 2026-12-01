const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** يقبل النصوص فقط: يمنع تمرير كائنات مثل { "$ne": null } إلى قاعدة البيانات. */
const text = (value) => (typeof value === 'string' ? value.trim() : '')
const isEmail = (value) => value.length <= 254 && EMAIL.test(value)

module.exports = { text, isEmail }
