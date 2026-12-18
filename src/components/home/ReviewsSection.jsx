import { useLang } from '../../i18n.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import Reveal from '../ui/Reveal.jsx'

export default function ReviewsSection() {
  const { t } = useLang()
  const items = t('reviews.items')
  const list = Array.isArray(items) ? items : []

  return (
    <section id="fikrlar" className="section bg-red-dark text-white">
      <div className="shell">
        <Reveal>
          <SectionHeading kicker={t('reviews.kicker')} title={t('reviews.title')} light index="04 — 04" />
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2">
          {list.map((r, i) => (
            <Reveal key={r.name} delay={(i % 2) * 0.07}>
              <figure className="flex h-full flex-col border border-white/20 p-6 transition-colors duration-500 hover:border-white/45 sm:p-8">
                <span aria-hidden="true" className="editorial block text-6xl leading-none text-white/25">
                  “
                </span>
                <div className="mt-2 flex gap-1 text-[11px] tracking-[0.2em] text-white/70" aria-label="5 / 5">
                  ★★★★★
                </div>
                <blockquote className="mt-5 flex-1 text-sm leading-relaxed text-white/85 sm:text-base">
                  {r.text}
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3 border-t border-white/15 pt-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/40 font-display text-xs font-bold text-white">
                    {r.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-display text-xs font-bold uppercase tracking-wide text-white">
                      {r.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-white/50">{r.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
