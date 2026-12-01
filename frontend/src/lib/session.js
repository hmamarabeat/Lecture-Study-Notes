const TOKEN = 'token'
const EMAIL = 'user_email'
const memory = {}

const read = (key) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return memory[key] ?? null
  }
}
const write = (key, value) => {
  memory[key] = value
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // التخزين غير متاح: تبقى الجلسة في الذاكرة
  }
}

export const getUser = () => (read(TOKEN) ? { token: read(TOKEN), email: read(EMAIL) || '' } : null)
export const setUser = (user) => {
  write(TOKEN, user?.token ?? null)
  write(EMAIL, user?.email ?? null)
}
