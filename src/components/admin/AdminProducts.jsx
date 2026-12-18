import { useCallback, useEffect, useRef, useState } from 'react'
import { dataApi as api } from '../../lib/data.js'
import { formatSum } from '../../lib/format.js'

function emptyForm(categories) {
  return {
    nameUz: '',
    nameRu: '',
    category: categories[0]?.id || '',
    price: '',
    oldPrice: '',
    image: '',
    images: [],
    shortUz: '',
    shortRu: '',
    descUz: '',
    descRu: '',
    optionsStr: '',
    inStock: true,
    featured: false,
    slug: '',
  }
}

function productToForm(p) {
  return {
    nameUz: p.name?.uz || '',
    nameRu: p.ru?.name || p.name?.ru || '',
    category: p.category || '',
    price: String(p.price ?? ''),
    oldPrice: p.oldPrice ? String(p.oldPrice) : '',
    image: p.image || '',
    images: p.images?.length ? p.images : p.image ? [p.image] : [],
    shortUz: p.shortDesc || '',
    shortRu: p.ru?.short || '',
    descUz: p.desc || '',
    descRu: p.ru?.desc || '',
    optionsStr: (p.options || []).join(', '),
    inStock: p.inStock !== false,
    featured: !!p.featured,
    slug: p.slug || '',
  }
}

const label = 'mb-1 block text-xs font-bold uppercase tracking-wide text-ink'
const field = 'input-manga text-base sm:text-sm'

function ProductForm({ initial, categories, onSave, onCancel, notify }) {
  const [form, setForm] = useState(() => (initial ? productToForm(initial) : emptyForm(categories)))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [key]: value }))
  }

  const uploadFiles = async (files) => {
    const list = Array.from(files || [])
    if (!list.length) return
    setUploading(true)
    try {
      const urls = []
      for (const file of list) {
        const res = await api.adminUpload(file)
        urls.push(res.url)
      }
      setForm((f) => ({
        ...f,
        image: f.image || urls[0],
        images: Array.from(new Set([...f.images, ...urls])),
      }))
      notify(urls.length > 1 ? `${urls.length} ta rasm yuklandi` : 'Rasm yuklandi')
    } catch (err) {
      notify(err.message || 'Rasmni yuklab bo‘lmadi')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const removeImage = (url) => {
    setForm((f) => {
      const images = f.images.filter((x) => x !== url)
      return { ...f, images, image: f.image === url ? images[0] || '' : f.image }
    })
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.nameUz.trim()) return setError('Mahsulot nomi (o‘zbekcha) kerak')
    if (!(Number(form.price) > 0)) return setError('Narxni to‘g‘ri kiriting')
    if (!form.image) return setError('Kamida bitta rasm yuklang yoki URL kiriting')
    if (!form.category) return setError('Kategoriyani tanlang')

    const payload = {
      name: { uz: form.nameUz.trim(), ru: form.nameRu.trim() },
      shortDesc: { uz: form.shortUz.trim(), ru: form.shortRu.trim() },
      desc: { uz: form.descUz.trim(), ru: form.descRu.trim() },
      price: Number(form.price),
      oldPrice: form.oldPrice === '' ? null : Number(form.oldPrice),
      category: form.category,
      image: form.image.trim(),
      images: form.images.length ? form.images : [form.image.trim()],
      options: form.optionsStr.split(',').map((s) => s.trim()).filter(Boolean),
      inStock: form.inStock,
      featured: form.featured,
      slug: form.slug.trim() || undefined,
    }
    setBusy(true)
    try {
      await onSave(payload)
    } catch (err) {
      setError(err.message || 'Saqlab bo‘lmadi')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="panel p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg uppercase text-ink sm:text-xl">
          {initial ? `Tahrirlash: ${initial.name?.uz}` : 'Yangi mahsulot'}
        </h2>
        <button type="button" onClick={onCancel} aria-label="Formani yopish" className="flex h-9 w-9 items-center justify-center border-2 border-ink bg-white font-display hover:bg-red hover:text-white">
          ✕
        </button>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="pf-name-uz" className={label}>
            Nomi (o‘zbekcha) *
          </label>
          <input id="pf-name-uz" value={form.nameUz} onChange={set('nameUz')} className={field} maxLength={80} />
        </div>
        <div>
          <label htmlFor="pf-name-ru" className={label}>
            Nomi (ruscha)
          </label>
          <input id="pf-name-ru" value={form.nameRu} onChange={set('nameRu')} className={field} maxLength={80} />
        </div>

        <div>
          <label htmlFor="pf-cat" className={label}>
            Kategoriya *
          </label>
          <select id="pf-cat" value={form.category} onChange={set('category')} className={field}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.name.uz}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pf-price" className={label}>
              Narx (so‘m) *
            </label>
            <input id="pf-price" type="number" min="0" step="1000" value={form.price} onChange={set('price')} className={field} placeholder="150000" />
          </div>
          <div>
            <label htmlFor="pf-old" className={label}>
              Eski narx
            </label>
            <input id="pf-old" type="number" min="0" step="1000" value={form.oldPrice} onChange={set('oldPrice')} className={field} placeholder="ixtiyoriy" />
          </div>
        </div>

        {/* images */}
        <div className="md:col-span-2">
          <span className={label}>Rasmlar *</span>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="h-28 w-28 shrink-0 overflow-hidden border-[3px] border-ink bg-mist">
              {form.image ? (
                <img src={form.image} alt="Asosiy rasm" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-3xl text-ink/30">BM</div>
              )}
            </div>
            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileRef}
                  id="pf-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  multiple
                  className="sr-only"
                  onChange={(e) => uploadFiles(e.target.files)}
                />
                <label
                  htmlFor="pf-upload"
                  className={`btn-manga !px-3 !py-2 !text-[11px] cursor-pointer ${uploading ? 'opacity-50' : ''}`}
                >
                  {uploading ? 'YUKLANMOQDA...' : 'RASM YUKLASH'}
                </label>
                <input
                  aria-label="Rasm URL"
                  value={form.image}
                  onChange={set('image')}
                  placeholder="yoki URL: /products/..."
                  className="input-manga min-w-0 flex-1 !py-2 text-sm"
                />
              </div>
              <p className="text-[11px] text-ink/55">JPG, PNG, WEBP · 6 MB gacha. Birinchi rasm asosiy rasm bo‘ladi.</p>
              {form.images.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {form.images.map((url) => (
                    <li key={url} className="relative">
                      <img src={url} alt="" className={`h-14 w-14 border-2 object-cover ${url === form.image ? 'border-red' : 'border-ink'}`} />
                      <button
                        type="button"
                        onClick={() => removeImage(url)}
                        aria-label="Rasmni o‘chirish"
                        className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-ink bg-red text-[10px] text-white"
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="pf-short-uz" className={label}>
            Qisqa tavsif (uz)
          </label>
          <input id="pf-short-uz" value={form.shortUz} onChange={set('shortUz')} className={field} maxLength={140} />
        </div>
        <div>
          <label htmlFor="pf-short-ru" className={label}>
            Qisqa tavsif (ru)
          </label>
          <input id="pf-short-ru" value={form.shortRu} onChange={set('shortRu')} className={field} maxLength={140} />
        </div>
        <div>
          <label htmlFor="pf-desc-uz" className={label}>
            To‘liq tavsif (uz)
          </label>
          <textarea id="pf-desc-uz" rows={3} value={form.descUz} onChange={set('descUz')} className={`${field} resize-none`} maxLength={1000} />
        </div>
        <div>
          <label htmlFor="pf-desc-ru" className={label}>
            To‘liq tavsif (ru)
          </label>
          <textarea id="pf-desc-ru" rows={3} value={form.descRu} onChange={set('descRu')} className={`${field} resize-none`} maxLength={1000} />
        </div>

        <div>
          <label htmlFor="pf-options" className={label}>
            Shaxsiylashtirish variantlari (vergul bilan)
          </label>
          <input id="pf-options" value={form.optionsStr} onChange={set('optionsStr')} className={field} placeholder="Juftlik ismlari, Sana" />
        </div>
        <div>
          <label htmlFor="pf-slug" className={label}>
            URL slug (ixtiyoriy)
          </label>
          <input id="pf-slug" value={form.slug} onChange={set('slug')} className={field} placeholder="avtomatik yaratiladi" />
        </div>

        <div className="flex flex-wrap gap-5 md:col-span-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-ink">
            <input type="checkbox" checked={form.inStock} onChange={set('inStock')} className="h-5 w-5 accent-[#E10600]" />
            Mavjud (sotuvda)
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-ink">
            <input type="checkbox" checked={form.featured} onChange={set('featured')} className="h-5 w-5 accent-[#E10600]" />
            Mashhur / bosh sahifada ko‘rsatish
          </label>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 border-2 border-red bg-red/10 px-3 py-2 text-sm font-semibold text-red-dark">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={busy || uploading} className="btn-manga btn-red !py-3 text-sm">
          {busy ? 'SAQLANMOQDA...' : 'SAQLASH'}
        </button>
        <button type="button" onClick={onCancel} className="btn-manga !py-3 text-sm">
          BEKOR QILISH
        </button>
      </div>
    </form>
  )
}

export default function AdminProducts({ notify, onChanged }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [status, setStatus] = useState('loading')
  const [editing, setEditing] = useState(null) // null | 'new' | product
  const [busyId, setBusyId] = useState('')
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const [p, c] = await Promise.all([api.adminProducts(), api.getCategories()])
      setProducts(p.products)
      setCategories(c.categories)
      setStatus('ready')
    } catch (err) {
      setStatus('error')
      if (err.status === 401) notify('Sessiya tugadi. Qayta kiring.')
    }
  }, [notify])

  useEffect(() => {
    load()
  }, [load])

  const catOf = (id) => categories.find((c) => c.id === id)

  const save = async (payload) => {
    if (editing === 'new') {
      const res = await api.adminCreateProduct(payload)
      setProducts((list) => [res.product, ...list])
      notify('Mahsulot qo‘shildi')
    } else {
      const res = await api.adminUpdateProduct(editing.id, payload)
      setProducts((list) => list.map((p) => (p.id === editing.id ? res.product : p)))
      notify('Mahsulot yangilandi')
    }
    setEditing(null)
    onChanged?.()
  }

  const toggleStock = async (p) => {
    setBusyId(p.id)
    try {
      const res = await api.adminUpdateProduct(p.id, {
        name: p.name,
        ru: p.ru,
        shortDesc: p.shortDesc,
        desc: p.desc,
        price: p.price,
        oldPrice: p.oldPrice,
        category: p.category,
        image: p.image,
        images: p.images,
        options: p.options,
        inStock: !(p.inStock !== false),
        featured: !!p.featured,
        slug: p.slug,
      })
      setProducts((list) => list.map((x) => (x.id === p.id ? res.product : x)))
      notify(`"${p.name.uz}" ${res.product.inStock ? 'sotuvda' : 'mavjud emas'}`)
    } catch (err) {
      notify(err.message || 'O‘zgartirib bo‘lmadi')
    } finally {
      setBusyId('')
    }
  }

  const remove = async (p) => {
    if (!window.confirm(`"${p.name.uz}" mahsulotini o‘chirasizmi?`)) return
    setBusyId(p.id)
    try {
      await api.adminDeleteProduct(p.id)
      setProducts((list) => list.filter((x) => x.id !== p.id))
      notify('Mahsulot o‘chirildi')
      onChanged?.()
    } catch (err) {
      notify(err.message || 'O‘chirib bo‘lmadi')
    } finally {
      setBusyId('')
    }
  }

  if (editing) {
    return (
      <ProductForm
        key={editing === 'new' ? 'new' : editing.id}
        initial={editing === 'new' ? null : editing}
        categories={categories}
        onSave={save}
        onCancel={() => setEditing(null)}
        notify={notify}
      />
    )
  }

  const q = search.toLowerCase().trim()
  const filtered = q ? products.filter((p) => `${p.name?.uz} ${p.name?.ru} ${p.slug}`.toLowerCase().includes(q)) : products

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <label htmlFor="ap-search" className="sr-only">
            Mahsulot qidirish
          </label>
          <input
            id="ap-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Mahsulot qidirish..."
            className="input-manga max-w-sm !py-2.5 text-base sm:text-sm"
          />
        </div>
        <button type="button" onClick={() => setEditing('new')} disabled={!categories.length} className="btn-manga btn-red !py-2.5 !text-xs">
          YANGI MAHSULOT
        </button>
      </div>

      {status === 'loading' ? (
        <p className="py-10 text-center font-display text-ink/60">MAHSULOTLAR YUKLANMOQDA...</p>
      ) : status === 'error' ? (
        <div className="panel-sm mx-auto mt-5 max-w-sm p-5 text-center">
          <p className="text-sm font-semibold">Mahsulotlarni yuklab bo‘lmadi.</p>
          <button type="button" onClick={load} className="btn-manga btn-red mt-3 !py-2 !text-xs">
            QAYTA URINISH
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="panel mt-5 p-8 text-center">
          <span className="display text-3xl text-ink/25">TOPILMADI</span>
          <p className="mt-2 text-sm text-ink/65">Mahsulot yo‘q. Yangi mahsulot qo‘shing.</p>
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 lg:grid-cols-2">
          {filtered.map((p) => {
            const cat = catOf(p.category)
            const inStock = p.inStock !== false
            return (
              <li key={p.id}>
                <article className="panel-sm flex gap-3 p-3">
                  <img src={p.image} alt={p.name.uz} className={`h-24 w-24 shrink-0 border-2 border-ink object-cover sm:h-28 sm:w-28 ${inStock ? '' : 'grayscale'}`} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-sm leading-tight text-ink sm:text-base">{p.name.uz}</h3>
                      <span className={`tag-manga shrink-0 !py-0.5 !text-[10px] ${inStock ? '!bg-white' : '!bg-ink !text-white'}`}>
                        {inStock ? 'Mavjud' : 'Mavjud emas'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-ink/60">
                      {cat ? `${cat.emoji} ${cat.name.uz}` : p.category} {p.featured ? '· Mashhur' : ''}
                    </p>
                    <p className="mt-1 font-display text-base text-red">
                      {formatSum(p.price)}
                      {p.oldPrice && <span className="ml-2 text-xs font-semibold text-ink/40 line-through">{formatSum(p.oldPrice)}</span>}
                    </p>
                    <div className="mt-auto flex flex-wrap gap-2 pt-2">
                      <button type="button" onClick={() => setEditing(p)} className="btn-manga !px-2.5 !py-1.5 !text-[10px]">
                        Tahrirlash
                      </button>
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={() => toggleStock(p)}
                        className="btn-manga !px-2.5 !py-1.5 !text-[10px]"
                      >
                        {inStock ? 'Mavjud emas qilish' : 'Mavjud qilish'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={() => remove(p)}
                        className="btn-manga !px-2.5 !py-1.5 !text-[10px] hover:!bg-red hover:!text-white"
                      >
                        O‘chirish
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
