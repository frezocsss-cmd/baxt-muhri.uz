import { useLang } from '../../i18n.jsx'
import Button from '../ui/Button.jsx'
import { generalOrderMessage, openTelegram } from '../../lib/telegram.js'

export default function Hero() {
  const { t } = useLang()
  const stats = [
    ['12+', t('hero.stat1')],
    ['1500+', t('hero.stat2')],
    ['24s', t('hero.stat3')],
  ]

  return (
    <section
      id="bosh"
      className="relative min-h-[100svh] overflow-hidden bg-ink pb-16 pt-28 text-white sm:pt-32 lg:pb-20 lg:pt-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(72% 62% at 78% 38%, rgba(158,27,34,.20), transparent 68%)' }}
      />
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-[0.16]" />

      <div className="shell relative grid items-center gap-14 lg:grid-cols-[1.06fr_0.94fr] lg:gap-20">
        <div data-hero-copy className="animate-fade-up relative z-10 max-w-2xl">
          <span className="eyebrow eyebrow-light text-white/55">{t('hero.badge')}</span>

          <p className="editorial mt-8 text-[clamp(1.5rem,3vw,2.3rem)] leading-none text-red-bright">
            {t('hero.kicker')}
          </p>

          <h1 className="display mt-4 text-[clamp(2.9rem,8.2vw,6.4rem)]">
            <span className="block">{t('hero.title1')}</span>
            <span className="mt-1 block text-red-bright">{t('hero.title2')}</span>
          </h1>

          <span aria-hidden="true" className="animate-line-grow mt-8 block h-px w-24 bg-red" />

          <p className="lead mt-7 max-w-lg text-white/60">{t('hero.sub')}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button to="/katalog" variant="primary" size="lg">
              {t('hero.ctaCatalog')} <span aria-hidden="true">→</span>
            </Button>
            <Button variant="outlineLight" size="lg" onClick={() => openTelegram(generalOrderMessage())}>
              {t('hero.ctaOrder')}
            </Button>
          </div>

          <dl className="mt-12 flex flex-wrap gap-x-8 gap-y-5 border-t border-white/10 pt-6 sm:gap-x-12">
            {stats.map(([num, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">{num}</dd>
                <dd className="mt-1 text-[10px] uppercase tracking-[0.18em] text-white/40">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative lg:pl-4">
          <div className="media aspect-[4/5] w-full lg:aspect-[3/4]">
            <img
              src="/products/toplam-1.jpg"
              alt={t('hero.alt3d')}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -left-2 hidden border-l-2 border-red bg-ink/90 px-5 py-4 backdrop-blur-sm sm:block lg:-left-6">
            <p className="text-[9px] uppercase tracking-[0.3em] text-white/40">01 / Collection</p>
            <p className="mt-1.5 font-display text-xs font-bold uppercase tracking-[0.16em] text-white">
              {t('hero.galleryCaption')}
            </p>
          </div>
          <div className="absolute -right-3 -top-4 hidden h-20 w-20 border-r border-t border-red/60 lg:block" aria-hidden="true" />
        </div>
      </div>

      <div className="shell relative mt-16 hidden lg:block">
        <div className="flex items-center gap-5 text-[9px] uppercase tracking-[0.35em] text-white/30">
          <span className="h-px flex-1 bg-white/10" />
          <a href="#kategoriyalar" className="transition-colors hover:text-white">
            {t('hero.scroll')}
          </a>
          <span className="h-px flex-1 bg-white/10" />
        </div>
      </div>
    </section>
  )
}
