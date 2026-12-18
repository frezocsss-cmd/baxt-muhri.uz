// Single switch for the data source.
// true  -> products & categories come from localStorage (frontend-only demo).
// false -> everything goes through the Express API again.
const USE_LOCAL = true

import { api, getToken, setToken } from './api.js'
import { localStore } from './localStore.js'

export { getToken, setToken } from './api.js'

const isLocalSession = () => String(getToken()).startsWith('local-')

async function withServerFallback(method, args, fallback) {
  if (isLocalSession()) return fallback(...args)
  try {
    return await api[method](...args)
  } catch (err) {
    if (err.network) return fallback(...args)
    throw err
  }
}

const source = (name) => (...args) => (USE_LOCAL ? localStore[name](...args) : api[name](...args))

export const dataApi = {
  // Products and categories are always local while USE_LOCAL is true.
  getProducts: source('getProducts'),
  getProduct: source('getProduct'),
  getCategories: source('getCategories'),
  adminProducts: source('adminProducts'),
  adminCreateProduct: source('adminCreateProduct'),
  adminUpdateProduct: source('adminUpdateProduct'),
  adminDeleteProduct: source('adminDeleteProduct'),
  adminCreateCategory: source('adminCreateCategory'),
  adminUpdateCategory: source('adminUpdateCategory'),
  adminDeleteCategory: source('adminDeleteCategory'),

  // Auth, upload and stats: use the server when it is available, otherwise local.
  adminLogin: async (...args) => {
    try {
      return await api.adminLogin(...args)
    } catch (err) {
      if (err.network) return localStore.adminLogin(...args)
      throw err
    }
  },
  adminUpload: (...args) => withServerFallback('adminUpload', args, localStore.adminUpload),
  adminOverview: (...args) => withServerFallback('adminOverview', args, localStore.adminOverview),
  adminOrders: (...args) => withServerFallback('adminOrders', args, localStore.adminOrders),
  adminUpdateOrder: (...args) => withServerFallback('adminUpdateOrder', args, localStore.adminUpdateOrder),
  adminDeleteOrder: (...args) => withServerFallback('adminDeleteOrder', args, localStore.adminDeleteOrder),

  // Order creation endpoint is kept for later API mode; checkout is direct Telegram now.
  createOrder: (...args) => api.createOrder(...args),
}
