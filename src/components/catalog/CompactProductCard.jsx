import { Link } from 'react-router-dom'
import { useLang } from '../../i18n.jsx'
import { formatSum } from '../../lib/format.js'
import { openTelegram, orderMessage } from '../../lib/telegram.js'

// Compact, image-first editorial card used across catalog-style grids.
export default function CompactProductCard({ product, categoryMap = {}, index = 0, priority = false }) {
  const { t, lang, productName } = useLang()
  const cat = categoryMap[product.category]
  const categoryName = cat?.name?.[lang] || cat?.name?.uz || product.category || ''
  const soldOut = product.inStock === false
  const number = String(index + 1).padStart(2, '0')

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
    <article className="group">
      <Link
        to={`/mahsulot/${product.slug}`}
        className="media relative block aspect-square w-full border border-line"
        aria-label={productName(product)}
      >
        <img
          src={product.image}
          alt={productName(product)}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          width="600"
          height="600"
          className={`h-full w-full object-cover ${soldOut ? 'opacity-60' : ''}`}
        />
        {product.featured && !soldOut && (
          <span className="absolute left-2 top-2 bg-white/95 px-1.5 py-1 text-[8px] font-bold uppercase tracking-[0.16em] text-ink">
            {t('card.hot')}
          </span>
        )}
        {soldOut && (
          <span className="absolute bottom-2 left-2 bg-ink/85 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.2em] text-white">
            {t('card.out')}
          </span>
        )}
      </Link>

      <div className="pt-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-[9px] font-extrabold tracking-[0.22em] text-red">{number}</span>
          {product.oldPrice && !soldOut && (
            <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-ink/35">
              −{Math.round((1 - product.price / product.oldPrice) * 100)}%
            </span>
          )}
        </div>

        <h3 className="mt-1 truncate font-display text-[11px] font-bold uppercase tracking-tight text-ink transition-colors duration-300 group-hover:text-red sm:text-[13px]">
          <Link to={`/mahsulot/${product.slug}`}>{productName(product)}</Link>
        </h3>

        <p className="mt-1 truncate text-[9px] uppercase tracking-[0.12em] text-ink/40 sm:text-[10px]">
          {categoryName} · {formatSum(product.price, lang)}
        </p>

        <button
          type="button"
          disabled={soldOut}
          onClick={order}
          className="mt-2 text-[9px] font-bold uppercase tracking-[0.18em] text-red transition-colors duration-300 hover:text-ink disabled:cursor-not-allowed disabled:text-ink/30 sm:text-[10px]"
        >
          {soldOut ? t('card.out') : `${t('card.order')} →`}
        </button>
      </div>
    </article>
  )
}
