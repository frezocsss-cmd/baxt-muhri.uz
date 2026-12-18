// Small fetch wrapper for the Baxt Muhri API.
const TOKEN_KEY = 'bm_admin_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY) || ''
export const setToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

async function request(path, { method = 'GET', body, auth = false, isForm = false } = {}) {
  const headers = {}
  if (!isForm && body !== undefined) headers['Content-Type'] = 'application/json'
  if (auth) headers.Authorization = `Bearer ${getToken()}`
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    const err = new Error("Server bilan aloqa yo'q. Internetni tekshirib, qayta urinib ko'ring.")
    err.network = true
    throw err
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || `Xatolik (${res.status})`)
    err.status = res.status
    err.errors = data.errors || null
    if (res.status === 401 && auth) setToken('')
    throw err
  }
  return data
}

export const api = {
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString()
    return request(`/products${qs ? `?${qs}` : ''}`)
  },
  getProduct: (slug) => request(`/products/${slug}`),
  getCategories: () => request('/categories'),
  createOrder: (payload) => request('/orders', { method: 'POST', body: payload }),

  adminLogin: (login, password) => request('/admin/login', { method: 'POST', body: { login, password } }),
  adminOverview: () => request('/admin/overview', { auth: true }),
  adminProducts: () => request('/admin/products', { auth: true }),
  adminCreateProduct: (payload) => request('/admin/products', { method: 'POST', body: payload, auth: true }),
  adminUpdateProduct: (id, payload) => request(`/admin/products/${id}`, { method: 'PUT', body: payload, auth: true }),
  adminDeleteProduct: (id) => request(`/admin/products/${id}`, { method: 'DELETE', auth: true }),
  adminOrders: () => request('/admin/orders', { auth: true }),
  adminUpdateOrder: (id, status) => request(`/admin/orders/${id}`, { method: 'PATCH', body: { status }, auth: true }),
  adminDeleteOrder: (id) => request(`/admin/orders/${id}`, { method: 'DELETE', auth: true }),
  adminCreateCategory: (payload) => request('/admin/categories', { method: 'POST', body: payload, auth: true }),
  adminUpdateCategory: (id, payload) => request(`/admin/categories/${id}`, { method: 'PUT', body: payload, auth: true }),
  adminDeleteCategory: (id) => request(`/admin/categories/${id}`, { method: 'DELETE', auth: true }),
  adminUpload: (file) => {
    const fd = new FormData()
    fd.append('image', file)
    return request('/admin/upload', { method: 'POST', body: fd, auth: true, isForm: true })
  },
}
