import { getUser } from './session.js'
import { demoRequest } from './demoApi.js'

export const DEMO = import.meta.env.VITE_DEMO === 'true'
const BASE = `${(import.meta.env.VITE_API || '').trim().replace(/\/(api)?\/?$/, '')}/api`

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

async function request(method, path, body) {
  if (DEMO) return demoRequest(method, path, body)
  let response
  let data
  try {
    const token = getUser()?.token
    response = await fetch(BASE + path, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    })
    data = await response.json()
  } catch {
    throw new ApiError('تعذّر الاتصال بالسيرفر. تأكد أنه يعمل ثم حاول مرة أخرى.', 0)
  }
  if (!response.ok) throw new ApiError(data?.error || 'حدث خطأ غير متوقع.', response.status)
  return data
}

export const api = {
  register: (body) => request('POST', '/register', body),
  login: (body) => request('POST', '/login', body),
  listStudents: () => request('GET', '/students'),
  addStudent: (body) => request('POST', '/students', body),
  updateStudent: (id, body) => request('PUT', `/students/${id}`, body),
  deleteStudent: (id) => request('DELETE', `/students/${id}`),
}
