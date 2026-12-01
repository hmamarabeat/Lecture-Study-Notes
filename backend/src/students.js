const express = require('express')
const { isValidObjectId } = require('mongoose')
const { Student } = require('./models')
const { text, isEmail } = require('./validate')

const NOT_FOUND = { error: 'الطالب غير موجود.' }

/** يأخذ الاسم والبريد فقط، فلا يمكن تغيير userId من الطلب. */
function readStudent(body) {
  const name = text(body?.name)
  const email = text(body?.email)
  if (!name || !email) return { error: 'الاسم والبريد مطلوبان.' }
  if (name.length > 100) return { error: 'الاسم طويل جداً (100 حرف كحد أقصى).' }
  if (!isEmail(email)) return { error: 'اكتب بريداً إلكترونياً صحيحاً.' }
  return { data: { name, email } }
}

function studentRoutes() {
  const router = express.Router()

  router.param('id', (req, res, next, id) => (isValidObjectId(id) ? next() : res.status(404).json(NOT_FOUND)))

  router.get('/', async (req, res) => {
    res.json(await Student.find({ userId: req.userId }))
  })

  router.post('/', async (req, res) => {
    const { data, error } = readStudent(req.body)
    if (error) return res.status(400).json({ error })
    res.status(201).json(await Student.create({ ...data, userId: req.userId }))
  })

  router.put('/:id', async (req, res) => {
    const { data, error } = readStudent(req.body)
    if (error) return res.status(400).json({ error })
    const student = await Student.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: data },
      { returnDocument: 'after' },
    )
    if (!student) return res.status(404).json(NOT_FOUND)
    res.json(student)
  })

  router.delete('/:id', async (req, res) => {
    const student = await Student.findOneAndDelete({ _id: req.params.id, userId: req.userId })
    if (!student) return res.status(404).json(NOT_FOUND)
    res.json({ message: 'تم حذف الطالب.' })
  })

  return router
}

module.exports = { studentRoutes }
