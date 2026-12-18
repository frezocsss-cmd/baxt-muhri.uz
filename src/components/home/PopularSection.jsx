import { useMemo } from 'react'
import { useLang } from '../../i18n.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import Reveal from '../ui/Reveal.jsx'
import Button from '../ui/Button.jsx'
import CompactProductCard from '../catalog/CompactProductCard.jsx'

export default function PopularSection({ products, categories }) {
  const { t } = useLang()
  const categoryMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories])
  const popular = useMemo(() => {
    const featured = products.filter((p) => p.featured)
    return (featured.length ? featured : products).slice(0, 6)
  }, [products])

  return (
    <section id="mashhur" className="section bg-ink text-white">
      <div className="shell">
        <Reveal className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            kicker={t('popular.kicker')}
            title={t('popular.title')}
            sub={t('popular.sub')}
            light
            index={`02 — ${String(popular.length).padStart(2, '0')}`}
          />
          <Button to="/katalog" variant="outlineLight" className="shrink-0">
            {t('popular.viewAll')} <span aria-hidden="true">→</span>
          </Button>
        </Reveal>

        {popular.length === 0 ? (
          <p className="mt-12 text-center text-sm text-white/50">{t('catalog.loading')}</p>
        ) : (
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {popular.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 0.05}>
                <CompactProductCard product={p} categoryMap={categoryMap} index={i} priority={i < 4} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
