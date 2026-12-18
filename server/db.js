// Simple JSON file database. Swap this module for SQLite/Postgres later
// without touching routes: it exposes the same small data-access API.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { seedCategories, seedProducts } from './seed.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
const DB_FILE = path.join(DATA_DIR, 'db.json')

function emptyDb() {
  return { products: [], categories: [], orders: [], counter: 0 }
}

function load() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))
      if (raw && Array.isArray(raw.products)) return { ...emptyDb(), ...raw }
    }
  } catch (err) {
    console.error('[db] Could not read db.json, reseeding:', err.message)
  }
  const fresh = {
    ...emptyDb(),
    categories: seedCategories(),
    products: seedProducts(),
  }
  save(fresh)
  return fresh
}

let data = load()

function save(next = data) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const tmp = `${DB_FILE}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(next, null, 2), 'utf8')
  fs.renameSync(tmp, DB_FILE)
}

export const db = {
  get products() {
    return data.products
  },
  get categories() {
    return data.categories
  },
  get orders() {
    return data.orders
  },

  save: () => save(),

  nextOrderNumber() {
    data.counter = (data.counter || 0) + 1
    return `BM-${String(data.counter).padStart(4, '0')}`
  },

  findProduct(id) {
    return data.products.find((p) => p.id === id) || null
  },
  findProductBySlug(slug) {
    return data.products.find((p) => p.slug === slug) || null
  },
  findOrder(id) {
    return data.orders.find((o) => o.id === id) || null
  },
}
