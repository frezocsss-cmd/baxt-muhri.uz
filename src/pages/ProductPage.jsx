import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { dataApi as api } from '../lib/data.js'
import { useLang } from '../i18n.jsx'
import { formatSum } from '../lib/format.js'
import { openTelegram, orderMessage } from '../lib/telegram.js'
import CompactProductCard from '../components/catalog/CompactProductCard.jsx'
import Reveal from '../components/ui/Reveal.jsx'

function setMeta(name, content, attr = 'name') {
  let el = document.head.querySelector(`meta[${attr}="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export default function ProductPage() {
  const { slug } = useParams()
  const { t, lang, productName, productShort, productDesc } = useLang()
  const [state, setState] = useState({ status: 'loading', product: null, categories: [], all: [] })
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    let alive = true
    setState((s) => ({ ...s, status: 'loading' }))
    setActiveImage(0)
    window.scrollTo({ top: 0, behavior: 'auto' })
    Promise.all([api.getProduct(slug), api.getCategories(), api.getProducts().catch(() => ({ products: [] }))])
      .then(([p, c, all]) => {
        if (!alive) return
        setState({ status: 'ready', product: p.product, categories: c.categories, all: all.products })
      })
      .catch(() => alive && setState((s) => ({ ...s, status: 'error' })))
    return () => {
      alive = false
    }
  }, [slug])

  const product = state.product
  const categoryMap = Object.fromEntries(state.categories.map((c) => [c.id, c]))
  const category = product ? categoryMap[product.category] : null
  const categoryName = category ? category.name[lang] || category.name.uz : ''

  useEffect(() => {
    if (!product) return
    const name = productName(product)
    document.title = `${name} — Baxt Muhri`
    setMeta('description', productShort(product))
    setMeta('og:title', `${name} — Baxt Muhri`, 'property')
    setMeta('og:description', productShort(product), 'property')
    setMeta('og:image', product.image, 'property')
    setMeta('og:type', 'product', 'property')
  }, [product, lang, productName, productShort])

  if (state.status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper pt-16">
        <p className="font-display text-xs font-bold uppercase tracking-[0.25em] text-ink/50">{t('product.loading')}</p>
      </div>
    )
  }

  if (state.status === 'error' || !product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-4 pt-16 text-center">
        <span className="display text-6xl text-red sm:text-8xl">404</span>
        <h1 className="mt-5 text-2xl text-ink sm:text-3xl">{t('product.notFound')}</h1>
        <Link to="/katalog" className="btn btn-primary btn-sm mt-7">
          {t('product.back')}
        </Link>
      </div>
    )
  }

  const images = product.images?.length ? product.images : [product.image]
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0
  const soldOut = product.inStock === false
  const related = state.all.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 3)
  const relatedFill = related.length < 3 ? state.all.filter((p) => p.id !== product.id && !related.some((r) => r.id === p.id)).slice(0, 3 - related.length) : []
  const relatedList = [...related, ...relatedFill]

  return (
    <div className="min-h-screen bg-paper pb-24 pt-[72px] text-ink lg:pt-20">
      <div className="shell pt-9 sm:pt-14">
        <nav aria-label="Navigatsiya" className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/45">
          <Link to="/" className="transition-colors hover:text-ink">
            {t('nav.home')}
          </Link>
          <span className="mx-2.5 text-ink/20">/</span>
          <Link to="/katalog" className="transition-colors hover:text-ink">
            {t('nav.catalog')}
          </Link>
          <span className="mx-2.5 text-ink/20">/</span>
          <span className="text-ink/80">{productName(product)}</span>
        </nav>

        <div className="mt-9 grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <div className="media aspect-square w-full">
              <img
                src={images[activeImage] || product.image}
                alt={`${productName(product)} — ${activeImage + 1}`}
                className={`h-full w-full object-cover ${soldOut ? 'opacity-60' : ''}`}
                width="900"
                height="900"
              />
              {discount > 0 && !soldOut && (
                <span className="absolute left-4 top-4 bg-red px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                  −{discount}%
                </span>
              )}
              {category && (
                <span className="absolute bottom-4 left-4 bg-white/95 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-ink/70 backdrop-blur-sm">
                  {category.name[lang] || category.name.uz}
                </span>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {images.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    aria-label={`${productName(product)} — ${i + 1}`}
                    aria-pressed={activeImage === i}
                    className={`h-20 w-20 overflow-hidden border transition-all ${
                      activeImage === i ? 'border-red ring-1 ring-red' : 'border-line opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:pt-3">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`border px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.2em] ${
                  soldOut ? 'border-line bg-mist text-ink/50' : 'border-red/30 bg-red/5 text-red'
                }`}
              >
                {soldOut ? t('product.outStock') : t('product.inStock')}
              </span>
              {product.featured && (
                <span className="border border-ink/15 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-ink/60">
                  {t('card.hot')}
                </span>
              )}
            </div>

            <h1 className="display mt-6 text-[clamp(2rem,4.5vw,3.3rem)]">{productName(product)}</h1>
            <span aria-hidden="true" className="mt-6 block h-px w-20 bg-red" />
            <p className="lead mt-6 text-ink/60">{productShort(product)}</p>

            <div className="mt-8 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-y border-line py-5">
              <span className="label mb-0 text-ink/45">{t('product.price')}</span>
              <span className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {formatSum(product.price, lang)}
              </span>
              {product.oldPrice && (
                <span className="text-base font-medium text-ink/35 line-through">{formatSum(product.oldPrice, lang)}</span>
              )}
            </div>

            <div className="mt-8">
              <h2 className="label text-ink/45">{t('product.about')}</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/70 sm:text-base">{productDesc(product)}</p>
            </div>

            {product.options?.length > 0 && (
              <div className="mt-8">
                <h2 className="label text-ink/45">{t('product.personalize')}</h2>
                <p className="mt-2 text-xs text-ink/50">{t('product.personalizeHint')}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {product.options.map((opt) => (
                    <li key={opt} className="border border-line px-3 py-1.5 text-[11px] font-medium text-ink/65">
                      {opt}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={soldOut}
                onClick={() =>
                  openTelegram(
                    orderMessage({
                      name: productName(product),
                      category: categoryName,
                      price: formatSum(product.price, lang),
                    }),
                  )
                }
                className="btn btn-primary btn-lg flex-1"
              >
                {soldOut ? t('card.out') : t('product.order')} <span aria-hidden="true">→</span>
              </button>
              <Link to="/katalog" className="btn btn-outline btn-lg text-ink">
                {t('product.back')}
              </Link>
            </div>
            <p className="mt-5 text-xs text-ink/45">+998 90 329-69-19 · Toshkent · Telegram</p>
          </div>
        </div>

        {relatedList.length > 0 && (
          <section className="mt-24 sm:mt-28" aria-labelledby="related-title">
            <div className="flex items-end justify-between border-b border-line pb-5">
              <h2 id="related-title" className="display text-2xl text-ink sm:text-3xl">
                {t('product.related')}
              </h2>
              <Link to="/katalog" className="link-arrow text-red">
                {t('popular.viewAll')} <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
              {relatedList.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.05} y={16}>
                  <CompactProductCard product={p} categoryMap={categoryMap} index={i} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
