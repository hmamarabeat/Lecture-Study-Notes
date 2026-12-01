require('dotenv').config({ quiet: true })
const { createApp } = require('./src/app')
const { connectDB } = require('./src/db')

async function start() {
  const { DB_CONN, JWT_SECRET, PORT = 3000 } = process.env
  const missing = []
  if (!DB_CONN) missing.push('DB_CONN')
  if (!JWT_SECRET || JWT_SECRET.length < 16) missing.push('JWT_SECRET (16 حرفاً على الأقل)')
  if (missing.length) {
    console.error(`متغيرات ناقصة في backend/.env: ${missing.join(' ، ')}`)
    process.exit(1)
  }
  await connectDB(DB_CONN)
  console.log('Database connected')
  const server = createApp({ jwtSecret: JWT_SECRET, corsOrigin: process.env.CORS_ORIGIN }).listen(PORT, () =>
    console.log(`Server running on http://localhost:${PORT}`),
  )
  server.on('error', (error) => {
    console.error(`تعذّر تشغيل السيرفر على المنفذ ${PORT}: ${error.code || error.message}`)
    process.exit(1)
  })
}

start().catch((error) => {
  console.error('تعذّر الاتصال بقاعدة البيانات:', error.message)
  process.exit(1)
})
