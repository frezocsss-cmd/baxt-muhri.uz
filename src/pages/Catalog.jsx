import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { dataApi as api } from '../lib/data.js'
import { useLang } from '../i18n.jsx'
import CompactProductCard from '../components/catalog/CompactProductCard.jsx'
import Reveal from '../components/ui/Reveal.jsx'

const SORTS = ['new', 'price-asc', 'price-desc']

export default function Catalog() {
  const { t, lang } = useLang()
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat') || 'all'
  const q = params.get('q') || ''
  const sort = SORTS.includes(params.get('sort')) ? params.get('sort') : 'new'

  const [searchInput, setSearchInput] = useState(q)
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [reloadKey, setReloadKey] = useState(0)
  const debounceRef = useRef(null)

  const categoryMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories])

  useEffect(() => {
    document.title = `${t('catalog.title')} — Baxt Muhri`
    api
      .getCategories()
      .then((r) => setCategories(r.categories))
      .catch(() => {})
  }, [t])

  useEffect(() => {
    setSearchInput(q)
  }, [q])

  const onSearch = (value) => {
    setSearchInput(value)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const next = new URLSearchParams(params)
      if (value.trim()) next.set('q', value.trim())
      else next.delete('q')
      setParams(next, { replace: true })
    }, 300)
  }

  useEffect(() => () => clearTimeout(debounceRef.current), [])

  useEffect(() => {
    let alive = true
    setStatus('loading')
    api
      .getProducts({ category: cat, q, sort })
      .then((r) => {
        if (!alive) return
        setProducts(r.products)
        setStatus('ready')
      })
      .catch(() => alive && setStatus('error'))
    return () => {
      alive = false
    }
  }, [cat, q, sort, reloadKey])

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value === null || value === 'all' || value === '') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const resetFilters = () => {
    setSearchInput('')
    setParams(new URLSearchParams(), { replace: true })
  }

  const activeCat = categories.find((c) => c.slug === cat)

  return (
    <div className="min-h-screen bg-paper pb-24 pt-[72px] text-ink lg:pt-20">
      <section className="relative overflow-hidden bg-ink py-10 text-white sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(60% 80% at 85% 0%, rgba(158,27,34,.22), transparent 65%)' }}
        />
        <div className="shell relative">
          <nav aria-label="Navigatsiya" className="mb-7 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
            <Link to="/" className="transition-colors hover:text-white">
              {t('nav.home')}
            </Link>
            <span className="mx-2.5 text-white/20">/</span>
            <span className="text-white/80">
              {activeCat ? activeCat.name[lang] || activeCat.name.uz : t('catalog.title')}
            </span>
          </nav>
          <span className="eyebrow eyebrow-light text-white/50">{t('catalog.kicker')}</span>
          <h1 className="display mt-5 text-[clamp(2.3rem,6vw,4.2rem)]">
            {t('catalog.title')}
            {activeCat && <span className="text-red-bright"> · {activeCat.name[lang] || activeCat.name.uz}</span>}
          </h1>
          <p className="lead mt-6 max-w-xl text-white/55">{t('catalog.sub')}</p>
        </div>
      </section>

      <div className="shell pt-10 sm:pt-14">
        <div className="flex flex-col gap-4 border border-line bg-white p-4 sm:flex-row sm:items-center sm:gap-8 sm:p-5">
          <div className="relative flex-1">
            <label htmlFor="catalog-search" className="sr-only">
              {t('catalog.search')}
            </label>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              id="catalog-search"
              type="search"
              value={searchInput}
              onChange={(e) => onSearch(e.target.value)}
              placeholder={t('catalog.search')}
              className="field !border-0 !bg-transparent !py-1 pl-7 !shadow-none focus:!border-0 focus:!shadow-none"
            />
          </div>
          <div className="flex items-center gap-3 sm:border-l sm:border-line sm:pl-8">
            <label htmlFor="catalog-sort" className="shrink-0 label mb-0 text-ink/45">
              {t('catalog.sortLabel')}
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(e) => setParam('sort', e.target.value)}
              className="field !w-auto min-w-[150px] flex-1 !py-2 text-sm"
            >
              {SORTS.map((s) => (
                <option key={s} value={s}>
                  {t(`catalog.sort.${s}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label={t('categories.title')}>
          {[{ id: 'all', slug: 'all', name: { uz: t('categories.all'), ru: t('categories.all') } }, ...categories].map((c) => {
            const active = (c.slug || 'all') === cat
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setParam('cat', c.slug === 'all' ? 'all' : c.slug)}
                className={`shrink-0 border px-4 py-2.5 font-display text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
                  active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink/60 hover:border-ink hover:text-ink'
                }`}
              >
                {c.name[lang] || c.name.uz}
              </button>
            )
          })}
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
          <p className="text-sm text-ink/55" aria-live="polite">
            {status === 'ready' && (
              <>
                <span className="font-display font-extrabold text-ink">{products.length}</span> {t('catalog.found')}
              </>
            )}
            {status === 'loading' && t('catalog.loading')}
          </p>
          {(cat !== 'all' || q || sort !== 'new') && (
            <button type="button" onClick={resetFilters} className="link-arrow text-red">
              {t('catalog.emptyBtn')}
            </button>
          )}
        </div>

        {status === 'error' ? (
          <div className="mx-auto mt-12 max-w-md border border-line p-8 text-center">
            <p className="font-display text-lg font-bold text-ink">{t('catalog.error')}</p>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="btn btn-primary btn-sm mt-6">
              {t('catalog.retry')}
            </button>
          </div>
        ) : status === 'loading' ? (
          <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square border border-line bg-mist" />
                <div className="space-y-2 pt-3">
                  <div className="h-2 w-8 bg-mist" />
                  <div className="h-3 w-2/3 bg-mist" />
                  <div className="h-2 w-1/2 bg-mist" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mx-auto mt-12 max-w-lg border border-line p-10 text-center">
            <span className="editorial text-5xl text-red">—</span>
            <p className="mt-4 text-sm leading-relaxed text-ink/60">{t('catalog.empty')}</p>
            <button type="button" onClick={resetFilters} className="btn btn-primary btn-sm mt-6">
              {t('catalog.emptyBtn')}
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
            {products.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 0.04} y={16}>
                <CompactProductCard product={p} categoryMap={categoryMap} index={i} priority={i < 4} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
