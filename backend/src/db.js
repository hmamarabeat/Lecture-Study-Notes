const mongoose = require('mongoose')
const { User, Student } = require('./models')

async function connectDB(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000, autoIndex: false })
  for (const model of [User, Student]) {
    try {
      await model.createIndexes()
    } catch (error) {
      // مثلاً: بيانات قديمة فيها بريد مكرر تمنع إنشاء الفهرس الفريد
      console.warn(`تعذّر إنشاء فهارس ${model.modelName}: ${error.message}`)
    }
  }
}

module.exports = { connectDB }
