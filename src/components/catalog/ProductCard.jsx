import { Link } from 'react-router-dom'
import { useLang } from '../../i18n.jsx'
import { formatSum } from '../../lib/format.js'
import { openTelegram, orderMessage } from '../../lib/telegram.js'

export default function ProductCard({ product, categoryMap = {}, priority = false }) {
  const { t, lang, productName, productShort } = useLang()
  const cat = categoryMap[product.category]
  const categoryName = cat?.name?.[lang] || cat?.name?.uz || product.category || ''
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0
  const soldOut = product.inStock === false

  const order = () => {
    if (soldOut) return
    openTelegram(
      orderMessage({
        name: productName(product),
        category: categoryName,
        price: formatSum(product.price, lang),
      }),
    )
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden border border-line bg-white transition-all duration-500 hover:-translate-y-1 hover:border-red/45 hover:shadow-[0_26px_55px_-32px_rgba(0,0,0,0.45)]">
      <Link
        to={`/mahsulot/${product.slug}`}
        className="media relative block aspect-[4/5] overflow-hidden"
        aria-label={productName(product)}
      >
        <img
          src={product.image}
          alt={`${productName(product)} — Baxt Muhri`}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          width="600"
          height="600"
          className={`h-full w-full object-cover ${soldOut ? 'opacity-60' : ''}`}
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.featured && !soldOut && (
            <span className="bg-white/95 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-ink backdrop-blur-sm">
              {t('card.hot')}
            </span>
          )}
          {discount > 0 && !soldOut && (
            <span className="bg-red px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-white">
              −{discount}%
            </span>
          )}
        </div>
        {cat?.name && (
          <span className="absolute bottom-3 left-3 bg-white/95 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink/70 backdrop-blur-sm">
            {cat.name[lang] || cat.name.uz}
          </span>
        )}
        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/55">
            <span className="border border-white/40 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.25em] text-white">
              {t('card.out')}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="font-display text-[15px] font-bold leading-snug tracking-tight text-ink sm:text-base">
          <Link to={`/mahsulot/${product.slug}`} className="transition-colors hover:text-red">
            {productName(product)}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink/55 sm:text-[13px]">{productShort(product)}</p>

        <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl">
            {formatSum(product.price, lang)}
          </span>
          {product.oldPrice && (
            <span className="text-xs font-medium text-ink/35 line-through">{formatSum(product.oldPrice, lang)}</span>
          )}
        </div>

        <div className="mt-auto pt-5">
          <button
            type="button"
            disabled={soldOut}
            onClick={order}
            className="btn btn-primary btn-sm btn-block"
          >
            {soldOut ? t('card.out') : t('card.order')}
          </button>
        </div>
      </div>
    </article>
  )
}
