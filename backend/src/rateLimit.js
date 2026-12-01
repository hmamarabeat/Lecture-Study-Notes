/** حدّ بسيط في الذاكرة لمحاولات الدخول لكل عنوان IP. */
function rateLimit({ max, windowMs }) {
  const hits = new Map()
  return (req, res, next) => {
    const now = Date.now()
    if (hits.size > 5000) for (const [key, v] of hits) if (v.reset < now) hits.delete(key)
    let entry = hits.get(req.ip)
    if (!entry || entry.reset < now) hits.set(req.ip, (entry = { count: 0, reset: now + windowMs }))
    if (++entry.count > max)
      return res.status(429).json({ error: 'محاولات كثيرة. انتظر ربع ساعة ثم حاول مجدداً.' })
    next()
  }
}

module.exports = { rateLimit }
