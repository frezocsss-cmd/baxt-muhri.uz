import { useCallback, useEffect, useState } from 'react'
import { dataApi as api } from '../../lib/data.js'

export default function AdminCategories({ notify, onChanged }) {
  const [categories, setCategories] = useState([])
  const [status, setStatus] = useState('loading')
  const [form, setForm] = useState({ nameUz: '', nameRu: '', emoji: '🎁' })
  const [editingId, setEditingId] = useState('')
  const [edit, setEdit] = useState({ nameUz: '', nameRu: '', emoji: '' })
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const res = await api.getCategories()
      setCategories(res.categories)
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const add = async (e) => {
    e.preventDefault()
    if (!form.nameUz.trim()) {
      notify('Kategoriya nomini kiriting')
      return
    }
    setBusy(true)
    try {
      const res = await api.adminCreateCategory({
        nameUz: form.nameUz.trim(),
        nameRu: form.nameRu.trim(),
        emoji: form.emoji.trim() || '🎁',
      })
      setCategories((list) => [...list, res.category])
      setForm({ nameUz: '', nameRu: '', emoji: '🎁' })
      notify('Kategoriya qo‘shildi')
      onChanged?.()
    } catch (err) {
      notify(err.message || 'Qo‘shib bo‘lmadi')
    } finally {
      setBusy(false)
    }
  }

  const startEdit = (c) => {
    setEditingId(c.id)
    setEdit({ nameUz: c.name.uz, nameRu: c.name.ru || '', emoji: c.emoji || '🎁' })
  }

  const saveEdit = async (id) => {
    if (!edit.nameUz.trim()) {
      notify('Kategoriya nomini kiriting')
      return
    }
    setBusy(true)
    try {
      const res = await api.adminUpdateCategory(id, { nameUz: edit.nameUz.trim(), nameRu: edit.nameRu.trim(), emoji: edit.emoji.trim() || '🎁' })
      setCategories((list) => list.map((c) => (c.id === id ? res.category : c)))
      setEditingId('')
      notify('Kategoriya yangilandi')
    } catch (err) {
      notify(err.message || 'Yangilab bo‘lmadi')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (c) => {
    if (!window.confirm(`"${c.name.uz}" kategoriyasini o‘chirasizmi?`)) return
    setBusy(true)
    try {
      await api.adminDeleteCategory(c.id)
      setCategories((list) => list.filter((x) => x.id !== c.id))
      notify('Kategoriya o‘chirildi')
      onChanged?.()
    } catch (err) {
      notify(err.message || 'O‘chirib bo‘lmadi')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div>
        <h2 className="font-display text-lg uppercase text-ink">Kategoriyalar ro‘yxati</h2>
        {status === 'loading' ? (
          <p className="py-8 font-display text-ink/60">YUKLANMOQDA...</p>
        ) : status === 'error' ? (
          <p className="py-8 text-sm font-semibold text-red-dark">Kategoriyalarni yuklab bo‘lmadi.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {categories.map((c) =>
              editingId === c.id ? (
                <li key={c.id} className="panel-sm p-3">
                  <div className="grid gap-3 sm:grid-cols-[70px_1fr_1fr_auto] sm:items-end">
                    <div>
                      <label htmlFor={`ce-emoji-${c.id}`} className="mb-1 block text-[11px] font-bold uppercase text-ink/55">
                        Emoji
                      </label>
                      <input id={`ce-emoji-${c.id}`} value={edit.emoji} onChange={(e) => setEdit((s) => ({ ...s, emoji: e.target.value }))} className="input-manga !px-2 !py-2 text-center text-base" maxLength={4} />
                    </div>
                    <div>
                      <label htmlFor={`ce-uz-${c.id}`} className="mb-1 block text-[11px] font-bold uppercase text-ink/55">
                        Nomi (uz)
                      </label>
                      <input id={`ce-uz-${c.id}`} value={edit.nameUz} onChange={(e) => setEdit((s) => ({ ...s, nameUz: e.target.value }))} className="input-manga !py-2 text-base sm:text-sm" />
                    </div>
                    <div>
                      <label htmlFor={`ce-ru-${c.id}`} className="mb-1 block text-[11px] font-bold uppercase text-ink/55">
                        Nomi (ru)
                      </label>
                      <input id={`ce-ru-${c.id}`} value={edit.nameRu} onChange={(e) => setEdit((s) => ({ ...s, nameRu: e.target.value }))} className="input-manga !py-2 text-base sm:text-sm" />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" disabled={busy} onClick={() => saveEdit(c.id)} className="btn-manga btn-red !px-3 !py-2 !text-[11px]">
                        SAQLASH
                      </button>
                      <button type="button" onClick={() => setEditingId('')} className="btn-manga !px-3 !py-2 !text-[11px]">
                        ✕
                      </button>
                    </div>
                  </div>
                </li>
              ) : (
                <li key={c.id} className="panel-sm flex items-center gap-3 p-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-mist text-2xl">{c.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm text-ink sm:text-base">{c.name.uz}</p>
                    <p className="text-xs text-ink/55">
                      {c.name.ru} · <span className="font-mono">{c.slug}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button type="button" onClick={() => startEdit(c)} className="btn-manga !px-2.5 !py-1.5 !text-[10px]" aria-label={`${c.name.uz} ni tahrirlash`}>
                      Tahrirlash
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => remove(c)}
                      aria-label={`${c.name.uz} ni o‘chirish`}
                      className="btn-manga !px-2.5 !py-1.5 !text-[10px] hover:!bg-red hover:!text-white"
                    >
                      O‘chirish
                    </button>
                  </div>
                </li>
              ),
            )}
          </ul>
        )}
      </div>

      <form onSubmit={add} noValidate className="panel h-fit p-4 sm:p-5">
        <h2 className="font-display text-lg uppercase text-ink">Yangi kategoriya</h2>
        <span className="mt-1.5 block h-1.5 w-16 -skew-x-12 bg-red" aria-hidden="true" />
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-[80px_1fr] gap-3">
            <div>
              <label htmlFor="nc-emoji" className="mb-1 block text-[11px] font-bold uppercase text-ink/55">
                Emoji
              </label>
              <input id="nc-emoji" value={form.emoji} onChange={(e) => setForm((f) => ({ ...f, emoji: e.target.value }))} className="input-manga !px-2 !py-2.5 text-center text-base" maxLength={4} />
            </div>
            <div>
              <label htmlFor="nc-uz" className="mb-1 block text-[11px] font-bold uppercase text-ink/55">
                Nomi (o‘zbekcha) *
              </label>
              <input id="nc-uz" value={form.nameUz} onChange={(e) => setForm((f) => ({ ...f, nameUz: e.target.value }))} className="input-manga !py-2.5 text-base sm:text-sm" placeholder="Masalan: Qo‘l izi" maxLength={40} />
            </div>
          </div>
          <div>
            <label htmlFor="nc-ru" className="mb-1 block text-[11px] font-bold uppercase text-ink/55">
              Nomi (ruscha)
            </label>
            <input id="nc-ru" value={form.nameRu} onChange={(e) => setForm((f) => ({ ...f, nameRu: e.target.value }))} className="input-manga !py-2.5 text-base sm:text-sm" placeholder="Например: Отпечаток руки" maxLength={40} />
          </div>
        </div>
        <button type="submit" disabled={busy} className="btn-manga btn-red mt-4 w-full !py-3 text-sm">
          QO‘SHISH
        </button>
        <p className="mt-3 text-[11px] leading-relaxed text-ink/55">
          Kategoriya o‘chirilishi uchun unda mahsulot bo‘lmasligi kerak.
        </p>
      </form>
    </div>
  )
}
