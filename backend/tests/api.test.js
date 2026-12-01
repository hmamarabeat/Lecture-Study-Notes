// يتطلب قاعدة بيانات تجريبية: MONGO_TEST_URI=mongodb://127.0.0.1:27017/student_app_test npm test
// تنبيه: يحذف محتوى القاعدة المذكورة، لذلك يشترط أن ينتهي اسمها بـ _test
const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const { createApp } = require('../src/app')
const { connectDB } = require('../src/db')
const { User, Student } = require('../src/models')

const uri = process.env.MONGO_TEST_URI
const SECRET = 'test-secret-test-secret'
let server
let base

const call = async (method, path, body, token) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: typeof body === 'string' ? body : body && JSON.stringify(body),
  })
  return { status: res.status, data: await res.json() }
}

before(async () => {
  if (!uri) return
  assert.match(new URL(uri).pathname, /_test$/, 'database name must end with _test')
  await connectDB(uri)
  await Promise.all([User.deleteMany({}), Student.deleteMany({})])
  server = createApp({ jwtSecret: SECRET }).listen(0)
  base = `http://127.0.0.1:${server.address().port}/api`
})
after(async () => {
  server?.close()
  await mongoose.disconnect()
})

test('API: auth, ownership and validation', { skip: !uri && 'MONGO_TEST_URI not set' }, async () => {
  const creds = { email: 'A@Example.com', password: 'password123' }
  assert.equal((await call('POST', '/register', creds)).status, 201)
  assert.equal((await call('POST', '/register', creds)).status, 409)
  assert.equal((await call('POST', '/register', { email: 'bad', password: 'password123' })).status, 400)
  assert.equal((await call('POST', '/register', { email: 'c@x.com', password: '123' })).status, 400)
  assert.notEqual((await User.findOne({ email: 'a@example.com' })).password, creds.password)

  assert.equal((await call('POST', '/login', { ...creds, password: 'wrongpass1' })).status, 401)
  assert.equal((await call('POST', '/login', { email: { $ne: null }, password: 'password123' })).status, 400)
  assert.equal((await call('POST', '/login', { email: creds.email })).status, 400)
  assert.equal((await call('POST', '/login', '{bad')).status, 400)
  const a = (await call('POST', '/login', creds)).data.token
  assert.ok(a)

  // حساب قديم من النسخة السابقة ببريد بأحرف كبيرة وكلمة مرور قصيرة
  await User.create({ email: 'Old@X.com', password: await bcrypt.hash('123', 10) })
  assert.equal((await call('POST', '/login', { email: 'Old@X.com', password: '123' })).status, 200)

  await call('POST', '/register', { email: 'b@x.com', password: 'password123' })
  const b = (await call('POST', '/login', { email: 'b@x.com', password: 'password123' })).data.token

  assert.equal((await call('GET', '/students')).status, 401)
  assert.equal((await call('GET', '/students', undefined, 'junk')).status, 401)
  const forged = jwt.sign({ id: 'x' }, 'SECRET123')
  assert.equal((await call('GET', '/students', undefined, forged)).status, 401)

  const created = await call('POST', '/students', { name: ' سارة ', email: 's@x.com', userId: 'hijack' }, a)
  assert.equal(created.status, 201)
  assert.equal(created.data.name, 'سارة')
  assert.notEqual(created.data.userId, 'hijack')
  const id = created.data._id
  assert.equal((await call('POST', '/students', { name: '  ', email: 's@x.com' }, a)).status, 400)

  assert.equal((await call('GET', '/students', undefined, a)).data.length, 1)
  assert.equal((await call('GET', '/students', undefined, b)).data.length, 0)
  const edit = { name: 'سارة أحمد', email: 's@x.com' }
  assert.equal((await call('PUT', `/students/${id}`, edit, b)).status, 404)
  assert.equal((await call('DELETE', `/students/${id}`, undefined, b)).status, 404)
  const updated = await call('PUT', `/students/${id}`, { ...edit, userId: 'hijack' }, a)
  assert.equal(updated.data.name, 'سارة أحمد')
  assert.equal(updated.data.userId, created.data.userId)
  assert.equal((await call('PUT', '/students/not-an-id', edit, a)).status, 404)
  assert.equal((await call('DELETE', `/students/${id}`, undefined, a)).status, 200)
  assert.equal((await call('DELETE', `/students/${id}`, undefined, a)).status, 404)
  assert.equal((await call('GET', '/nope')).status, 404)

  let last
  for (let i = 0; i < 25; i++) last = await call('POST', '/login', { email: 'z@x.com', password: 'password123' })
  assert.equal(last.status, 429)
})
