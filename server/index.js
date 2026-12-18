import 'dotenv/config'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'
import multer from 'multer'
import { db } from './db.js'
import { isTelegramConfigured, notifyOrder, handleCallback, startPolling } from './telegram.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const UPLOAD_DIR = path.join(__dirname, 'uploads')
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const PORT = Number(process.env.PORT) || 3001
const ADMIN_LOGIN = process.env.ADMIN_LOGIN || 'admin'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'baxtmuhri2026'
const AUTH_SECRET = process.env.ADMIN_SECRET || `${ADMIN_LOGIN}:${ADMIN_PASSWORD}:baxt-muhri`
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12

const app = express()
app.set('trust proxy', 1)
app.use(cors())
app.use(express.json({ limit: '1mb' }))
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }))

// ---------- helpers ----------
const PHONE_RE = /^\+998 \d{2} \d{3}-\d{2}-\d{2}$/
const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/['’‘`]/g, '')
    .replace(/[^a-z0-9\u0400-\u04FF]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || `mahsulot-${Date.now()}`

function publicProduct(p) {
  return {
    id: p.id,
    slug: p.slug,
    category: p.category,
    price: p.price,
    oldPrice: p.oldPrice || null,
    image: p.image,
    images: p.images?.length ? p.images : [p.image],
    name: p.name,
    shortDesc: p.shortDesc,
    desc: p.desc,
    ru: p.ru || { name: p.name, short: p.shortDesc, desc: p.desc },
    options: p.options || [],
    inStock: p.inStock !== false,
    featured: !!p.featured,
    createdAt: p.createdAt,
  }
}

// ---------- rate limit (in-memory) ----------
const rateBuckets = new Map()
function rateLimit({ windowMs, max }) {
  return (req, res, next) => {
    const key = `${req.ip}:${req.path}`
    const now = Date.now()
    const bucket = rateBuckets.get(key)
    if (!bucket || bucket.reset < now) {
      rateBuckets.set(key, { count: 1, reset: now + windowMs })
      return next()
    }
    bucket.count += 1
    if (bucket.count > max) {
      const waitSec = Math.ceil((bucket.reset - now) / 1000)
      res.set('Retry-After', String(waitSec))
      return res.status(429).json({
        ok: false,
        error: `Juda ko'p so'rov. Iltimos, ${waitSec} soniyadan keyin qayta urinib ko'ring.`,
      })
    }
    next()
  }
}
setInterval(() => {
  const now = Date.now()
  for (const [k, v] of rateBuckets) if (v.reset < now) rateBuckets.delete(k)
}, 60_000).unref()

// ---------- auth ----------
function signToken() {
  const exp = Date.now() + TOKEN_TTL_MS
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(String(exp)).digest('hex')
  return `${exp}.${sig}`
}
function verifyToken(token = '') {
  const [expStr, sig] = token.split('.')
  const exp = Number(expStr)
  if (!exp || !sig || exp < Date.now()) return false
  const expected = crypto.createHmac('sha256', AUTH_SECRET).update(String(exp)).digest('hex')
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}
function requireAdmin(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!verifyToken(token)) return res.status(401).json({ ok: false, error: 'Avtorizatsiya talab qilinadi' })
  next()
}

// ---------- upload ----------
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = (path.extname(file.originalname) || '.jpg').toLowerCase()
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`)
  },
})
const upload = multer({
  storage,
  limits: { fileSize: 6 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpe?g|png|webp|gif|avif)$/.test(file.mimetype)) cb(null, true)
    else cb(new Error('Faqat rasm fayllari (jpg, png, webp) qabul qilinadi'))
  },
})

// ================= PUBLIC API =================
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, telegram: isTelegramConfigured(), time: new Date().toISOString() })
})

app.get('/api/categories', (_req, res) => {
  res.json({ ok: true, categories: db.categories })
})

app.get('/api/products', (req, res) => {
  let items = db.products.map(publicProduct)
  const { category, q, sort, featured } = req.query
  if (category && category !== 'all') items = items.filter((p) => p.category === category)
  if (featured === '1') items = items.filter((p) => p.featured)
  if (q) {
    const needle = String(q).toLowerCase().trim()
    items = items.filter((p) => {
      const hay = `${p.name?.uz} ${p.name?.ru} ${p.ru?.name} ${p.shortDesc} ${p.desc}`.toLowerCase()
      return hay.includes(needle)
    })
  }
  if (sort === 'price-asc') items.sort((a, b) => a.price - b.price)
  else if (sort === 'price-desc') items.sort((a, b) => b.price - a.price)
  else if (sort === 'new') items.sort((a, b) => b.createdAt - a.createdAt)
  res.json({ ok: true, products: items })
})

app.get('/api/products/:slug', (req, res) => {
  const p = db.findProductBySlug(req.params.slug)
  if (!p) return res.status(404).json({ ok: false, error: 'Mahsulot topilmadi' })
  res.json({ ok: true, product: publicProduct(p) })
})

// ---------- orders ----------
app.post('/api/orders', rateLimit({ windowMs: 10 * 60 * 1000, max: 8 }), async (req, res) => {
  const body = req.body || {}

  // Honeypot: bots fill hidden field "website". Pretend success, save nothing.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return res.json({ ok: true, order: { number: 'BM-0000' }, notified: false })
  }

  const errors = {}
  const name = String(body.name || '').trim()
  const phone = String(body.phone || '').trim()
  const comment = String(body.comment || '').trim()
  const personalization = String(body.personalization || '').trim()
  const quantity = Number(body.quantity)
  const productId = String(body.productId || '')

  if (name.length < 2 || name.length > 60) errors.name = "Ism 2 dan 60 belgigacha bo'lishi kerak"
  if (!PHONE_RE.test(phone)) errors.phone = "Telefon raqam +998 XX XXX-XX-XX formatida bo'lishi kerak"
  if (comment.length > 500) errors.comment = 'Izoh 500 belgidan oshmasin'
  if (personalization.length > 200) errors.personalization = 'Matn 200 belgidan oshmasin'
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) errors.quantity = 'Miqdor 1 dan 100 gacha bo\u2019lsin'

  const product = db.findProduct(productId)
  if (!product) errors.productId = 'Mahsulot topilmadi'
  else if (product.inStock === false) errors.productId = "Bu mahsulot hozir mavjud emas"

  if (Object.keys(errors).length) {
    return res.status(400).json({ ok: false, error: "Ma'lumotlarni tekshiring", errors })
  }

  const category = db.categories.find((c) => c.id === product.category)
  const now = new Date()
  const order = {
    id: crypto.randomUUID(),
    number: db.nextOrderNumber(),
    productId: product.id,
    productSlug: product.slug,
    productName: product.name?.uz || '',
    categoryId: product.category,
    categoryName: category?.name?.uz || product.category,
    price: product.price,
    quantity,
    total: product.price * quantity,
    name,
    phone,
    comment,
    personalization,
    lang: body.lang === 'ru' ? 'ru' : 'uz',
    status: 'new',
    notified: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  }
  // Save first: the order must never be lost if Telegram is down.
  db.orders.unshift(order)
  db.save()

  const tg = await notifyOrder(order, product)
  order.notified = !!tg.ok
  db.save()

  res.status(201).json({
    ok: true,
    order: { id: order.id, number: order.number, total: order.total, status: order.status },
    notified: !!tg.ok,
  })
})

// Telegram webhook (optional, for production with a public HTTPS URL)
app.post('/api/telegram/webhook', async (req, res) => {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (secret && req.headers['x-telegram-bot-api-secret-token'] !== secret) {
    return res.sendStatus(401)
  }
  try {
    if (req.body?.callback_query) await handleCallback(req.body.callback_query)
  } catch (err) {
    console.error('[webhook] error:', err.message)
  }
  res.json({ ok: true })
})

// ================= ADMIN API =================
app.post('/api/admin/login', rateLimit({ windowMs: 10 * 60 * 1000, max: 15 }), (req, res) => {
  const { login, password } = req.body || {}
  if (login === ADMIN_LOGIN && password === ADMIN_PASSWORD) {
    return res.json({ ok: true, token: signToken() })
  }
  res.status(401).json({ ok: false, error: "Login yoki parol noto'g'ri" })
})

app.get('/api/admin/me', requireAdmin, (_req, res) => res.json({ ok: true }))

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const orders = db.orders
  res.json({
    ok: true,
    stats: {
      products: db.products.length,
      categories: db.categories.length,
      orders: orders.length,
      newOrders: orders.filter((o) => o.status === 'new').length,
      revenue: orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0),
    },
  })
})

app.get('/api/admin/orders', requireAdmin, (_req, res) => {
  res.json({ ok: true, orders: db.orders })
})

app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const order = db.findOrder(req.params.id)
  if (!order) return res.status(404).json({ ok: false, error: 'Buyurtma topilmadi' })
  const allowed = ['new', 'processing', 'ready', 'delivered', 'cancelled']
  const { status } = req.body || {}
  if (!allowed.includes(status)) return res.status(400).json({ ok: false, error: "Noto'g'ri holat" })
  order.status = status
  order.updatedAt = new Date().toISOString()
  db.save()
  res.json({ ok: true, order })
})

app.delete('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const idx = db.orders.findIndex((o) => o.id === req.params.id)
  if (idx === -1) return res.status(404).json({ ok: false, error: 'Buyurtma topilmadi' })
  db.orders.splice(idx, 1)
  db.save()
  res.json({ ok: true })
})

app.get('/api/admin/products', requireAdmin, (_req, res) => {
  res.json({ ok: true, products: db.products })
})

function sanitizeProduct(body, existing = {}) {
  const name = {
    uz: String(body.name?.uz || existing.name?.uz || '').trim(),
    ru: String(body.name?.ru || existing.name?.ru || '').trim(),
  }
  if (!name.uz) throw new Error('Mahsulot nomi (uz) kerak')
  const minimalLang = (field) => ({
    uz: String(field?.uz || '').trim(),
    ru: String(field?.ru || '').trim(),
  })
  const shortDesc = typeof body.shortDesc === 'string' ? body.shortDesc : minimalLang(body.shortDesc)
  const desc = typeof body.desc === 'string' ? body.desc : minimalLang(body.desc)
  const price = Math.round(Number(body.price))
  if (!Number.isFinite(price) || price <= 0) throw new Error("Narx noto'g'ri")
  const oldPriceRaw = body.oldPrice === null || body.oldPrice === '' || body.oldPrice === undefined ? null : Math.round(Number(body.oldPrice))
  const image = String(body.image || existing.image || '').trim()
  if (!image) throw new Error('Mahsulot rasmi kerak')
  const images = Array.isArray(body.images) && body.images.length ? body.images.filter(Boolean) : [image]
  const options = Array.isArray(body.options)
    ? body.options.map((o) => String(o).trim()).filter(Boolean)
    : existing.options || []
  return {
    name,
    ru: { name: name.ru || name.uz, short: shortDesc.ru || shortDesc.uz, desc: desc.ru || desc.uz },
    shortDesc: shortDesc.uz || shortDesc.ru,
    desc: desc.uz || desc.ru,
    price,
    oldPrice: oldPriceRaw && oldPriceRaw > price ? oldPriceRaw : null,
    category: String(body.category || existing.category || ''),
    image,
    images,
    options,
    inStock: body.inStock !== false,
    featured: !!body.featured,
  }
}

app.post('/api/admin/products', requireAdmin, (req, res) => {
  try {
    const data = sanitizeProduct(req.body || {})
    if (!db.categories.some((c) => c.id === data.category)) {
      return res.status(400).json({ ok: false, error: 'Kategoriya topilmadi' })
    }
    let slug = slugify(req.body.slug || data.name.uz)
    if (db.findProductBySlug(slug)) slug = `${slug}-${Math.floor(Math.random() * 900 + 100)}`
    const product = { id: `p-${crypto.randomBytes(3).toString('hex')}`, slug, ...data, createdAt: Date.now() }
    db.products.unshift(product)
    db.save()
    res.status(201).json({ ok: true, product })
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message })
  }
})

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  try {
    const existing = db.findProduct(req.params.id)
    if (!existing) return res.status(404).json({ ok: false, error: 'Mahsulot topilmadi' })
    const data = sanitizeProduct(req.body || {}, existing)
    if (!db.categories.some((c) => c.id === data.category)) {
      return res.status(400).json({ ok: false, error: 'Kategoriya topilmadi' })
    }
    let slug = req.body.slug ? slugify(req.body.slug) : existing.slug
    const clash = db.findProductBySlug(slug)
    if (clash && clash.id !== existing.id) slug = `${slug}-${Math.floor(Math.random() * 900 + 100)}`
    Object.assign(existing, data, { slug })
    db.save()
    res.json({ ok: true, product: existing })
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message })
  }
})

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const idx = db.products.findIndex((p) => p.id === req.params.id)
  if (idx === -1) return res.status(404).json({ ok: false, error: 'Mahsulot topilmadi' })
  db.products.splice(idx, 1)
  db.save()
  res.json({ ok: true })
})

app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const { nameUz, nameRu, emoji } = req.body || {}
  if (!String(nameUz || '').trim()) return res.status(400).json({ ok: false, error: 'Kategoriya nomi kerak' })
  let slug = slugify(nameUz)
  if (db.categories.some((c) => c.id === slug)) slug = `${slug}-${Math.floor(Math.random() * 900 + 100)}`
  const category = {
    id: slug,
    slug,
    name: { uz: String(nameUz).trim(), ru: String(nameRu || nameUz).trim() },
    emoji: String(emoji || '🎁').slice(0, 4),
    image: '',
  }
  db.categories.push(category)
  db.save()
  res.status(201).json({ ok: true, category })
})

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const cat = db.categories.find((c) => c.id === req.params.id)
  if (!cat) return res.status(404).json({ ok: false, error: 'Kategoriya topilmadi' })
  const { nameUz, nameRu, emoji } = req.body || {}
  if (nameUz !== undefined && !String(nameUz).trim()) return res.status(400).json({ ok: false, error: 'Kategoriya nomi kerak' })
  if (nameUz !== undefined) cat.name = { uz: String(nameUz).trim(), ru: String(nameRu || nameUz).trim() }
  if (emoji !== undefined) cat.emoji = String(emoji || '🎁').slice(0, 4)
  db.save()
  res.json({ ok: true, category: cat })
})

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const idx = db.categories.findIndex((c) => c.id === req.params.id)
  if (idx === -1) return res.status(404).json({ ok: false, error: 'Kategoriya topilmadi' })
  if (db.products.some((p) => p.category === req.params.id)) {
    return res.status(400).json({ ok: false, error: "Bu kategoriyada mahsulotlar bor. Avval ularni ko'chiring." })
  }
  db.categories.splice(idx, 1)
  db.save()
  res.json({ ok: true })
})

app.post('/api/admin/upload', requireAdmin, (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) return res.status(400).json({ ok: false, error: err.message })
    if (!req.file) return res.status(400).json({ ok: false, error: 'Fayl tanlanmadi' })
    res.json({ ok: true, url: `/uploads/${req.file.filename}` })
  })
})

// ---------- static frontend in production ----------
const distDir = path.join(ROOT, 'dist')
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  app.get(/^(?!\/(api|uploads)\/).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

// error handler
app.use((err, _req, res, _next) => {
  console.error('[server] error:', err)
  res.status(500).json({ ok: false, error: 'Server xatosi' })
})

app.listen(PORT, () => {
  console.log(`[server] Baxt Muhri API: http://localhost:${PORT}`)
  if (isTelegramConfigured()) {
    if (process.env.TELEGRAM_WEBHOOK_URL) {
      fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/setWebhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: process.env.TELEGRAM_WEBHOOK_URL,
          secret_token: process.env.TELEGRAM_WEBHOOK_SECRET || undefined,
          allowed_updates: ['callback_query'],
        }),
      })
        .then((r) => r.json())
        .then((j) => console.log('[telegram] setWebhook:', j.ok ? 'OK' : j.description))
        .catch((e) => console.warn('[telegram] setWebhook failed:', e.message))
    } else if (process.env.TELEGRAM_POLLING !== 'false') {
      startPolling()
    }
  } else {
    console.log('[telegram] Bot sozlanmagan (.env da TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID). Buyurtmalar bazaga saqlanadi.')
  }
})
