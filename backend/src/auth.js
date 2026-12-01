const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { User } = require('./models')
const { text, isEmail } = require('./validate')
const { rateLimit } = require('./rateLimit')

const findByEmail = (email) => User.findOne({ email: { $in: [email, email.toLowerCase()] } })

function requireAuth(secret) {
  return (req, res, next) => {
    // يقبل "Bearer <token>" وأيضاً الرمز وحده كما في النسخة السابقة
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
    if (!token) return res.status(401).json({ error: 'يجب تسجيل الدخول.' })
    try {
      req.userId = jwt.verify(token, secret, { algorithms: ['HS256'] }).id
    } catch {
      return res.status(401).json({ error: 'انتهت الجلسة، سجّل الدخول من جديد.' })
    }
    next()
  }
}

function authRoutes(secret) {
  const router = express.Router()
  const limit = rateLimit({ max: 20, windowMs: 15 * 60 * 1000 })

  router.post('/register', limit, async (req, res) => {
    const email = text(req.body?.email).toLowerCase()
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    if (!isEmail(email)) return res.status(400).json({ error: 'اكتب بريداً إلكترونياً صحيحاً.' })
    if (password.length < 8 || Buffer.byteLength(password) > 72)
      return res.status(400).json({ error: 'كلمة المرور من 8 أحرف على الأقل (وبحد أقصى 72 بايت).' })
    if (await findByEmail(email)) return res.status(409).json({ error: 'هذا البريد مسجّل من قبل.' })
    await User.create({ email, password: await bcrypt.hash(password, 10) })
    res.status(201).json({ message: 'تم إنشاء الحساب.' })
  })

  router.post('/login', limit, async (req, res) => {
    const email = text(req.body?.email)
    const password = typeof req.body?.password === 'string' ? req.body.password : ''
    if (!email || !password) return res.status(400).json({ error: 'أدخل البريد وكلمة المرور.' })
    const user = await findByEmail(email)
    // رسالة واحدة للحالتين حتى لا نكشف أي البريدين مسجّل
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ error: 'البريد أو كلمة المرور غير صحيحة.' })
    const token = jwt.sign({ id: String(user._id) }, secret, { expiresIn: '7d' })
    res.json({ token, email: user.email })
  })

  return router
}

module.exports = { authRoutes, requireAuth }
