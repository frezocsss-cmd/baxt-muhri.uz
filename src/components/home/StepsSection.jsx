import { useLang } from '../../i18n.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import Reveal from '../ui/Reveal.jsx'

const STEP_IMAGES = ['/products/toplam-1.jpg', '/products/bokal-1.jpg', '/products/ramka-1.jpg']

export default function StepsSection() {
  const { t } = useLang()
  const items = t('steps.items')
  const list = Array.isArray(items) ? items : []

  return (
    <section id="qadamlar" className="section bg-paper text-ink">
      <div className="shell">
        <Reveal>
          <SectionHeading kicker={t('steps.kicker')} title={t('steps.title')} index="03 — 03" />
        </Reveal>

        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-7">
          {list.map((step, i) => (
            <Reveal key={step.n} delay={i * 0.08} as="li">
              <div className="group h-full border-t border-ink/20 pt-5 transition-colors hover:border-red">
                <div className="flex items-start justify-between">
                  <span className="editorial text-[4rem] leading-none text-red/85 sm:text-[5rem]">{step.n}</span>
                  <span className="mt-2 h-px w-12 bg-ink/20 transition-all duration-500 group-hover:w-20 group-hover:bg-red" />
                </div>

                <div className="media mt-6 aspect-[16/10] w-full">
                  <img
                    src={STEP_IMAGES[i % STEP_IMAGES.length]}
                    alt={step.title}
                    loading="lazy"
                    decoding="async"
                    data-cine-img
                    className="h-full w-full object-cover will-change-transform"
                  />
                </div>

                <h3 className="mt-6 font-display text-base font-bold uppercase tracking-tight text-ink sm:text-lg">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/60">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}
