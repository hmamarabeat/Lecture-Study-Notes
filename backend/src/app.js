const path = require('node:path')
const fs = require('node:fs')
const express = require('express')
const cors = require('cors')
const { authRoutes, requireAuth } = require('./auth')
const { studentRoutes } = require('./students')

function createApp({ jwtSecret, corsOrigin }) {
  const app = express()
  app.disable('x-powered-by')
  // خلف وكيل واحد (Replit وغيره) حتى يعمل حدّ المحاولات على عنوان الزائر الحقيقي
  app.set('trust proxy', 1)
  // الواجهة والسيرفر على نفس العنوان، فلا نفعّل CORS إلا إذا طُلب صراحة
  if (corsOrigin) app.use(cors({ origin: corsOrigin.split(',').map((o) => o.trim()) }))
  app.use(express.json({ limit: '20kb' }))

  app.use('/api', authRoutes(jwtSecret))
  app.use('/api/students', requireAuth(jwtSecret), studentRoutes())
  app.use('/api', (req, res) => res.status(404).json({ error: 'المسار غير موجود.' }))

  // في الإنتاج: السيرفر يقدّم الواجهة المبنية
  const dist = path.join(__dirname, '../../frontend/dist')
  if (fs.existsSync(dist)) app.use(express.static(dist))

  app.use((error, req, res, _next) => {
    if (error.code === 11000) return res.status(409).json({ error: 'هذا البريد مسجّل من قبل.' })
    if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large')
      return res.status(error.status).json({ error: 'الطلب غير صالح.' })
    console.error(error)
    res.status(500).json({ error: 'حدث خطأ في السيرفر. حاول مرة أخرى.' })
  })

  return app
}

module.exports = { createApp }
