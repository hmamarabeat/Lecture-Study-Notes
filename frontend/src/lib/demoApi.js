// بديل للسيرفر داخل المعاينة التجريبية فقط (VITE_DEMO=true): بيانات وهمية داخل المتصفح.
const KEY = 'demo_students_v1'
let students = null

function load() {
  if (students) return students
  try {
    students = JSON.parse(localStorage.getItem(KEY))
  } catch {
    students = null
  }
  if (!Array.isArray(students)) {
    students = [
      { _id: '1', name: 'ليان الخطيب', email: 'layan@example.com' },
      { _id: '2', name: 'عمر الزعبي', email: 'omar@example.com' },
      { _id: '3', name: 'سلمى النجار', email: 'salma@example.com' },
    ]
  }
  return students
}

function save(next) {
  students = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // تبقى في الذاكرة
  }
}

export async function demoRequest(method, path, body) {
  const list = load()
  const id = path.split('/')[2]
  if (method === 'GET') return list
  if (method === 'POST') {
    const student = { ...body, _id: String(Date.now()) }
    save([...list, student])
    return student
  }
  if (method === 'PUT') {
    const student = { ...body, _id: id }
    save(list.map((s) => (s._id === id ? student : s)))
    return student
  }
  save(list.filter((s) => s._id !== id))
  return {}
}
