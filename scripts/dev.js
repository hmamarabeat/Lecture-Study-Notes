// يشغّل السيرفر والواجهة معاً بأمر واحد
const { spawn } = require('node:child_process')

for (const name of ['dev:backend', 'dev:frontend']) {
  // في التطوير يعمل السيرفر دائماً على 3000 لأن الواجهة تستخدم 5000
  const env = name === 'dev:backend' ? { ...process.env, PORT: '3000' } : process.env
  spawn(`npm run ${name}`, { stdio: 'inherit', shell: true, env })
}
