const mongoose = require('mongoose')

// نفس أسماء المجموعات والحقول في النسخة السابقة (users / students) حتى تبقى بياناتك صالحة.
const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, maxlength: 254 },
    password: { type: String, required: true },
  },
  { timestamps: true },
)

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, maxlength: 254 },
    userId: { type: String, required: true, index: true },
  },
  { timestamps: true },
)

module.exports = {
  User: mongoose.model('User', userSchema),
  Student: mongoose.model('Student', studentSchema),
}
