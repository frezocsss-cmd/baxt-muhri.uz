import { Link } from 'react-router-dom'
import { useLang } from '../../i18n.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function CategoriesSection({ categories, products }) {
  const { t, lang } = useLang()
  const countFor = (id) => products.filter((p) => p.category === id).length

  return (
    <section id="kategoriyalar" className="section bg-mist text-ink">
      <div className="shell">
        <Reveal>
          <SectionHeading
            kicker={t('categories.kicker')}
            title={t('categories.title')}
            sub={t('categories.sub')}
            index={`01 — ${String(categories.length).padStart(2, '0')}`}
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
          {categories.map((cat, i) => (
            <Reveal key={cat.id} delay={(i % 4) * 0.04}>
              <Link to={`/katalog?cat=${cat.slug}`} className="group block">
                <div className="media relative aspect-square w-full border border-line">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name[lang] || cat.name.uz}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-ink-2 text-white/40">
                      <span className="font-editorial text-3xl">BM</span>
                    </div>
                  )}
                </div>
                <div className="pt-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[9px] font-extrabold tracking-[0.22em] text-red">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="font-display text-[11px] text-ink/25 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-red">
                      ↗
                    </span>
                  </div>
                  <h3 className="mt-1 truncate font-display text-[11px] font-bold uppercase tracking-tight text-ink transition-colors duration-300 group-hover:text-red sm:text-[13px]">
                    {cat.name[lang] || cat.name.uz}
                  </h3>
                  <p className="mt-1 truncate text-[9px] uppercase tracking-[0.12em] text-ink/40 sm:text-[10px]">
                    {countFor(cat.id)} {t('categories.items')}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
