import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { dataApi as api, getToken, setToken } from '../lib/data.js'
import { formatSum } from '../lib/format.js'
import Logo from '../components/ui/Logo.jsx'
import AdminOrders from '../components/admin/AdminOrders.jsx'
import AdminProducts from '../components/admin/AdminProducts.jsx'
import AdminCategories from '../components/admin/AdminCategories.jsx'

function Login({ onSuccess }) {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!login.trim() || !password) {
      setError('Login va parolni kiriting')
      return
    }
    setBusy(true)
    try {
      const res = await api.adminLogin(login.trim(), password)
      setToken(res.token)
      onSuccess()
    } catch (err) {
      setError(err.message || 'Kirish amalga oshmadi')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-ink px-5 py-12 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(45% 40% at 50% 35%, rgba(158,27,34,.18), transparent 70%)' }}
      />
      <div className="animate-fade-up relative w-full max-w-sm">
        <div className="mb-9 flex justify-center">
          <Logo chip={false} to={null} />
        </div>
        <form onSubmit={submit} noValidate className="border border-white/15 bg-ink-2 p-6 sm:p-8">
          <p className="eyebrow eyebrow-light text-white/45">Studio access</p>
          <h1 className="display mt-4 text-2xl text-white">Admin panel</h1>
          <p className="mt-4 text-xs leading-relaxed text-white/45">
            Boshqaruv paneliga kirish uchun login va parolni kiriting.
          </p>

          <div className="mt-7 space-y-5">
            <div>
              <label htmlFor="admin-login" className="label text-white/50">
                Login
              </label>
              <input
                id="admin-login"
                type="text"
                autoComplete="username"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                className="field !border-white/15 !bg-white/[0.04] !text-white placeholder:!text-white/25 focus:!border-red"
                placeholder="admin"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="label text-white/50">
                Parol
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field !border-white/15 !bg-white/[0.04] !text-white placeholder:!text-white/25 focus:!border-red"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-5 border-l-2 border-red bg-red/10 px-3 py-2 text-sm text-white/80">
              {error}
            </p>
          )}

          <button type="submit" disabled={busy} className="btn btn-primary btn-block mt-7">
            {busy ? 'Kirilmoqda...' : 'Kirish'}
          </button>
          <Link to="/" className="mt-6 block text-center text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 transition-colors hover:text-white">
            Saytga qaytish
          </Link>
        </form>
      </div>
    </div>
  )
}

const TABS = [
  { id: 'orders', label: 'Buyurtmalar' },
  { id: 'products', label: 'Mahsulotlar' },
  { id: 'categories', label: 'Kategoriyalar' },
]

export default function AdminPage() {
  const [authed, setAuthed] = useState(() => Boolean(getToken()))
  const [checking, setChecking] = useState(() => Boolean(getToken()))
  const [tab, setTab] = useState('orders')
  const [stats, setStats] = useState(null)
  const [toast, setToast] = useState('')

  const loadStats = useCallback(() => {
    api
      .adminOverview()
      .then((r) => setStats(r.stats))
      .catch(() => {})
  }, [])

  useEffect(() => {
    document.title = 'Admin panel — Baxt Muhri'
    if (!getToken()) {
      setChecking(false)
      return
    }
    api
      .adminOverview()
      .then((r) => {
        setStats(r.stats)
        setAuthed(true)
      })
      .catch(() => {
        setToken('')
        setAuthed(false)
      })
      .finally(() => setChecking(false))
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2800)
    return () => clearTimeout(timer)
  }, [toast])

  const notify = useCallback((msg) => setToast(msg), [])

  const logout = () => {
    setToken('')
    setAuthed(false)
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <p className="font-display text-[11px] font-bold uppercase tracking-[0.25em] text-white/50">Yuklanmoqda...</p>
      </div>
    )
  }

  if (!authed) {
    return (
      <Login
        onSuccess={() => {
          setAuthed(true)
          loadStats()
        }}
      />
    )
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink text-white">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <Logo onClick={() => {}} to={null} />
            <span className="hidden font-display text-[10px] font-bold uppercase tracking-[0.22em] text-white/45 sm:inline">
              Studio <span className="text-red-bright">/ Admin</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/" className="hidden text-[10px] font-bold uppercase tracking-[0.2em] text-white/45 transition-colors hover:text-white sm:inline">
              Sayt
            </Link>
            <button type="button" onClick={logout} className="btn btn-outline-light btn-sm">
              Chiqish
            </button>
          </div>
        </div>
      </header>

      <div className="shell py-8 sm:py-12">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Yangi buyurtmalar', value: stats?.newOrders ?? '—', accent: true },
            { label: 'Jami buyurtmalar', value: stats?.orders ?? '—' },
            { label: 'Mahsulotlar', value: stats?.products ?? '—' },
            { label: 'Tushum', value: stats ? formatSum(stats.revenue) : '—' },
          ].map((s) => (
            <div key={s.label} className={`border p-4 sm:p-5 ${s.accent ? 'border-red/30 bg-red/[0.04]' : 'border-line bg-white'}`}>
              <p className={`label ${s.accent ? 'text-red-bright' : 'text-ink/45'}`}>{s.label}</p>
              <p className={`mt-3 font-display text-xl font-extrabold tracking-tight sm:text-2xl ${s.accent ? 'text-red' : 'text-ink'}`}>
                {s.value}
              </p>
            </div>
          ))}
        </div>

        <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto border-b border-line pb-4" role="tablist" aria-label="Admin bo‘limlari">
          {TABS.map((tb) => (
            <button
              key={tb.id}
              type="button"
              role="tab"
              aria-selected={tab === tb.id}
              onClick={() => setTab(tb.id)}
              className={`shrink-0 border px-4 py-2.5 font-display text-[10px] font-bold uppercase tracking-[0.16em] transition-colors ${
                tab === tb.id ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink/55 hover:text-ink'
              }`}
            >
              {tb.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === 'orders' && <AdminOrders notify={notify} onChanged={loadStats} />}
          {tab === 'products' && <AdminProducts notify={notify} onChanged={loadStats} />}
          {tab === 'categories' && <AdminCategories notify={notify} onChanged={loadStats} />}
        </div>
      </div>

      {toast && (
        <div role="status" className="animate-fade-up fixed bottom-5 left-1/2 z-[80] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 bg-ink px-5 py-4 text-center font-display text-xs font-bold uppercase tracking-[0.14em] text-white shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  )
}
