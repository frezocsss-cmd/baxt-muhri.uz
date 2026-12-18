import { useCallback, useEffect, useState } from 'react'
import { dataApi as api } from '../../lib/data.js'
import { formatSum, formatDate } from '../../lib/format.js'

const STATUSES = [
  { id: 'new', label: 'Yangi', cls: 'bg-red text-white' },
  { id: 'processing', label: 'Jarayonda', cls: 'bg-ink text-white' },
  { id: 'ready', label: 'Tayyor', cls: 'bg-white text-ink' },
  { id: 'delivered', label: 'Yetkazildi', cls: 'bg-white text-ink' },
  { id: 'cancelled', label: 'Bekor qilingan', cls: 'bg-mist text-ink/60' },
]
const statusMeta = (id) => STATUSES.find((s) => s.id === id) || STATUSES[0]

export default function AdminOrders({ notify, onChanged }) {
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('loading')
  const [filter, setFilter] = useState('all')
  const [busyId, setBusyId] = useState('')

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setStatus('loading')
      try {
        const res = await api.adminOrders()
        setOrders(res.orders)
        setStatus('ready')
      } catch (err) {
        if (!silent) setStatus('error')
        if (err.status === 401) notify('Sessiya tugadi. Qayta kiring.')
      }
    },
    [notify],
  )

  useEffect(() => {
    load()
    const timer = setInterval(() => load(true), 20000)
    return () => clearInterval(timer)
  }, [load])

  const changeStatus = async (order, next) => {
    setBusyId(order.id)
    try {
      const res = await api.adminUpdateOrder(order.id, next)
      setOrders((list) => list.map((o) => (o.id === order.id ? res.order : o)))
      notify(`#${order.number} holati: ${statusMeta(next).label}`)
      onChanged?.()
    } catch (err) {
      notify(err.message || 'Holatni o‘zgartirib bo‘lmadi')
    } finally {
      setBusyId('')
    }
  }

  const remove = async (order) => {
    if (!window.confirm(`#${order.number} buyurtmasini o‘chirasizmi?`)) return
    setBusyId(order.id)
    try {
      await api.adminDeleteOrder(order.id)
      setOrders((list) => list.filter((o) => o.id !== order.id))
      notify(`#${order.number} o‘chirildi`)
      onChanged?.()
    } catch (err) {
      notify(err.message || 'O‘chirib bo‘lmadi')
    } finally {
      setBusyId('')
    }
  }

  if (status === 'loading') {
    return <p className="py-10 text-center font-display text-ink/60">BUYURTMALAR YUKLANMOQDA...</p>
  }
  if (status === 'error') {
    return (
      <div className="panel-sm mx-auto max-w-sm p-5 text-center">
        <p className="text-sm font-semibold text-ink">Buyurtmalarni yuklab bo‘lmadi.</p>
        <button type="button" onClick={() => load()} className="btn-manga btn-red mt-3 !py-2 !text-xs">
          QAYTA URINISH
        </button>
      </div>
    )
  }

  const counts = orders.reduce((acc, o) => ({ ...acc, [o.status]: (acc[o.status] || 0) + 1 }), {})
  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Holat bo‘yicha filtr">
          <button
            type="button"
            onClick={() => setFilter('all')}
            aria-pressed={filter === 'all'}
            className={`tag-manga shrink-0 ${filter === 'all' ? '!bg-red !text-white' : '!bg-white'}`}
          >
            Barchasi ({orders.length})
          </button>
          {STATUSES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setFilter(s.id)}
              aria-pressed={filter === s.id}
              className={`tag-manga shrink-0 ${filter === s.id ? '!bg-red !text-white' : '!bg-white'}`}
            >
              {s.label} ({counts[s.id] || 0})
            </button>
          ))}
        </div>
        <button type="button" onClick={() => load(true)} className="btn-manga !bg-white !px-3 !py-2 !text-[11px]">
          Yangilash
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="panel mt-5 p-8 text-center">
          <span className="display text-3xl text-ink/25">BO‘SH</span>
          <p className="mt-2 text-sm text-ink/65">Bu bo‘limda buyurtmalar yo‘q. Saytdan test buyurtma bering — shu yerda paydo bo‘ladi.</p>
        </div>
      ) : (
        <ul className="mt-4 space-y-4">
          {filtered.map((o) => {
            const meta = statusMeta(o.status)
            return (
              <li key={o.id}>
                <article className={`panel-sm ${o.status === 'new' ? 'panel-red !border-ink' : ''}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-[3px] border-ink bg-ink px-3 py-2.5 sm:px-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base text-red">#{o.number}</span>
                      <span className={`tag-manga !border-white !py-0.5 !text-[10px] ${meta.cls}`}>{meta.label}</span>
                      {o.notified ? (
                        <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-400">Telegramga yuborilgan</span>
                      ) : (
                        <span className="text-[10px] font-bold uppercase tracking-wide text-amber-400">Telegramga yuborilmagan</span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-white/65">{formatDate(o.createdAt)}</span>
                  </div>

                  <div className="grid gap-4 p-3 sm:p-4 md:grid-cols-[1.1fr_1fr_auto]">
                    {/* customer */}
                    <div className="text-sm">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-ink/50">Mijoz</p>
                      <p className="mt-1 font-display text-base text-ink">{o.name}</p>
                      <a href={`tel:${String(o.phone).replace(/[^\d+]/g, '')}`} className="mt-0.5 inline-block font-semibold text-red hover:underline">
                        {o.phone}
                      </a>
                      <p className="mt-2 text-xs text-ink/70">
                        <span className="font-bold">Izoh:</span> {o.comment || '—'}
                      </p>
                      <p className="mt-1 text-xs text-ink/70">
                        <span className="font-bold">Shaxsiylashtirish:</span> {o.personalization || '—'}
                      </p>
                    </div>

                    {/* product */}
                    <div className="text-sm">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-ink/50">Mahsulot</p>
                      <p className="mt-1 font-display text-base text-ink">{o.productName}</p>
                      <p className="text-xs text-ink/60">
                        {o.categoryName} · {formatSum(o.price)} × {o.quantity} ta
                      </p>
                      <p className="mt-1 font-display text-lg text-red">{formatSum(o.total)}</p>
                      {o.productSlug && (
                        <a
                          href={`/mahsulot/${o.productSlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-ink/60 underline decoration-red underline-offset-2 hover:text-red"
                        >
                          Mahsulot sahifasi →
                        </a>
                      )}
                    </div>

                    {/* actions */}
                    <div className="flex flex-col gap-2 md:w-44">
                      <label htmlFor={`status-${o.id}`} className="text-[11px] font-bold uppercase tracking-wider text-ink/50">
                        Holatni o‘zgartirish
                      </label>
                      <select
                        id={`status-${o.id}`}
                        value={o.status}
                        disabled={busyId === o.id}
                        onChange={(e) => changeStatus(o, e.target.value)}
                        className="input-manga !py-2 text-sm"
                      >
                        {STATUSES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => remove(o)}
                        className="btn-manga !px-3 !py-1.5 !text-[11px] hover:!bg-red hover:!text-white"
                      >
                        O‘CHIRISH
                      </button>
                    </div>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
