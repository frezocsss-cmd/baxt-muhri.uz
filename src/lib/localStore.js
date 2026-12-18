// TEMPORARY frontend-only data layer.
// Products and categories live in localStorage until the backend API is connected.
// Flip USE_LOCAL in src/lib/data.js to false to go back to the server.

import { seedProducts, seedCategories } from '../../server/seed.js'

const P_KEY = 'bm_products_v1'
const C_KEY = 'bm_categories_v1'
const O_KEY = 'bm_orders_v1'
const TOKEN_KEY = 'bm_admin_token'

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    /* ignore corrupted storage */
  }
  const fresh = fallback()
  try {
    localStorage.setItem(key, JSON.stringify(fresh))
  } catch {
    /* storage may be unavailable */
  }
  return fresh
}

function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    throw new Error('Local storage to‘ldi yoki mavjud emas: ' + err.message)
  }
}

let products = load(P_KEY, seedProducts)
let categories = load(C_KEY, seedCategories)
let orders = load(O_KEY, () => [])

const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/['’‘`]/g, '')
    .replace(/[^a-z0-9\u0400-\u04FF]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || `mahsulot-${Date.now()}`

const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

function sanitizeProduct(body, existing = {}) {
  const name = {
    uz: String(body.name?.uz || existing.name?.uz || '').trim(),
    ru: String(body.name?.ru || existing.name?.ru || '').trim(),
  }
  if (!name.uz) throw new Error('Mahsulot nomi (uz) kerak')

  const langPair = (field) => ({
    uz: String(field?.uz || '').trim(),
    ru: String(field?.ru || '').trim(),
  })
  const shortDesc = typeof body.shortDesc === 'string' ? langPair({ uz: body.shortDesc, ru: body.shortDesc }) : langPair(body.shortDesc)
  const desc = typeof body.desc === 'string' ? langPair({ uz: body.desc, ru: body.desc }) : langPair(body.desc)

  const price = Math.round(Number(body.price ?? existing.price))
  if (!Number.isFinite(price) || price <= 0) throw new Error("Narx noto'g'ri")

  const oldPriceRaw = body.oldPrice === null || body.oldPrice === '' || body.oldPrice === undefined ? null : Math.round(Number(body.oldPrice))
  const image = String(body.image || existing.image || '').trim()
  if (!image) throw new Error('Mahsulot rasmi kerak')

  return {
    name,
    ru: { name: name.ru || name.uz, short: shortDesc.ru || shortDesc.uz, desc: desc.ru || desc.uz },
    shortDesc: shortDesc.uz || shortDesc.ru,
    desc: desc.uz || desc.ru,
    price,
    oldPrice: oldPriceRaw && oldPriceRaw > price ? oldPriceRaw : null,
    category: String(body.category || existing.category || ''),
    image,
    images: Array.isArray(body.images) && body.images.length ? body.images.filter(Boolean) : [image],
    options: Array.isArray(body.options)
      ? body.options.map((o) => String(o).trim()).filter(Boolean)
      : existing.options || [],
    inStock: body.inStock !== false,
    featured: !!body.featured,
  }
}

function uniqueSlug(base, id = '') {
  let slug = slugify(base)
  if (products.some((p) => p.slug === slug && p.id !== id)) slug = `${slug}-${Math.floor(Math.random() * 900 + 100)}`
  return slug
}

function matchesQuery(p, needle) {
  const cat = categories.find((c) => c.id === p.category)
  return `${p.name?.uz} ${p.name?.ru} ${p.ru?.name} ${p.shortDesc} ${p.desc} ${cat?.name?.uz} ${cat?.name?.ru} ${p.slug}`
    .toLowerCase()
    .includes(needle)
}

export const localStore = {
  getProducts({ category = '', q = '', sort = 'new' } = {}) {
    let list = [...products]
    if (category && category !== 'all') {
      const cat = categories.find((c) => c.slug === category || c.id === category)
      list = list.filter((p) => p.category === (cat?.id || category))
    }
    const needle = String(q || '').toLowerCase().trim()
    if (needle) list = list.filter((p) => matchesQuery(p, needle))
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price)
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price)
    else list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    return Promise.resolve({ products: list })
  },

  getProduct(slug) {
    const product = products.find((p) => p.slug === slug)
    if (!product) {
      const err = new Error('Mahsulot topilmadi')
      err.status = 404
      return Promise.reject(err)
    }
    return Promise.resolve({ product })
  },

  getCategories() {
    return Promise.resolve({ categories: [...categories] })
  },

  // ---------- Admin: products ----------
  adminProducts() {
    return Promise.resolve({ products: [...products] })
  },

  adminCreateProduct(payload = {}) {
    const data = sanitizeProduct(payload)
    if (!categories.some((c) => c.id === data.category)) throw new Error('Kategoriya topilmadi')
    const product = {
      id: uid('p'),
      slug: uniqueSlug(payload.slug || data.name.uz),
      ...data,
      createdAt: Date.now(),
    }
    products = [product, ...products]
    persist(P_KEY, products)
    return Promise.resolve({ product })
  },

  adminUpdateProduct(id, payload = {}) {
    const existing = products.find((p) => p.id === id)
    if (!existing) throw new Error('Mahsulot topilmadi')
    const data = sanitizeProduct(payload, existing)
    if (!categories.some((c) => c.id === data.category)) throw new Error('Kategoriya topilmadi')
    const updated = { ...existing, ...data, slug: payload.slug ? uniqueSlug(payload.slug, id) : existing.slug }
    products = products.map((p) => (p.id === id ? updated : p))
    persist(P_KEY, products)
    return Promise.resolve({ product: updated })
  },

  adminDeleteProduct(id) {
    products = products.filter((p) => p.id !== id)
    persist(P_KEY, products)
    return Promise.resolve({ ok: true })
  },

  // ---------- Admin: categories ----------
  adminCreateCategory({ nameUz = '', nameRu = '', emoji = '' } = {}) {
    if (!nameUz.trim()) throw new Error('Kategoriya nomi kerak')
    const base = slugify(nameUz)
    let slug = base
    let i = 2
    while (categories.some((c) => c.slug === slug)) slug = `${base}-${i++}`
    const category = {
      id: uid('cat'),
      slug,
      name: { uz: nameUz.trim(), ru: nameRu.trim() || nameUz.trim() },
      emoji: emoji.trim() || '🎁',
    }
    categories = [...categories, category]
    persist(C_KEY, categories)
    return Promise.resolve({ category })
  },

  adminUpdateCategory(id, { nameUz = '', nameRu = '', emoji = '' } = {}) {
    const existing = categories.find((c) => c.id === id)
    if (!existing) throw new Error('Kategoriya topilmadi')
    const category = {
      ...existing,
      name: { uz: nameUz.trim() || existing.name.uz, ru: nameRu.trim() || existing.name.ru },
      emoji: emoji.trim() || existing.emoji,
    }
    categories = categories.map((c) => (c.id === id ? category : c))
    persist(C_KEY, categories)
    return Promise.resolve({ category })
  },

  adminDeleteCategory(id) {
    if (products.some((p) => p.category === id)) throw new Error('Bu kategoriyada mahsulot bor — avval ularni o‘chiring')
    categories = categories.filter((c) => c.id !== id)
    persist(C_KEY, categories)
    return Promise.resolve({ ok: true })
  },

  // ---------- Admin: orders (no orders are created locally; Telegram is direct) ----------
  adminOrders() {
    return Promise.resolve({ orders: [...orders] })
  },
  adminUpdateOrder(id, status) {
    orders = orders.map((o) => (o.id === id ? { ...o, status } : o))
    persist(O_KEY, orders)
    return Promise.resolve({ order: orders.find((o) => o.id === id) })
  },
  adminDeleteOrder(id) {
    orders = orders.filter((o) => o.id !== id)
    persist(O_KEY, orders)
    return Promise.resolve({ ok: true })
  },
  adminOverview() {
    return Promise.resolve({
      stats: {
        newOrders: orders.filter((o) => o.status === 'new').length,
        orders: orders.length,
        products: products.length,
        revenue: orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0),
      },
    })
  },

  // ---------- Admin: auth + image upload (demo/local mode) ----------
  adminLogin(login, password) {
    if (String(login).trim() !== 'admin' || password !== 'baxtmuhri2026') {
      throw new Error('Login yoki parol noto‘g‘ri')
    }
    const token = `local-${Date.now()}`
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* ignore */
    }
    return Promise.resolve({ token })
  },

  adminUpload(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('Rasm tanlanmadi'))
      if (file.size > 1.5 * 1024 * 1024) {
        return reject(new Error('Local rejimda rasm 1.5 MB dan kichik bo‘lishi kerak. URL ham ishlatishingiz mumkin.'))
      }
      const reader = new FileReader()
      reader.onload = () => resolve({ url: String(reader.result) })
      reader.onerror = () => reject(new Error('Rasm o‘qilmadi'))
      reader.readAsDataURL(file)
    })
  },
}
