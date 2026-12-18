import { useLang, CONTACTS } from '../../i18n.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import Reveal from '../ui/Reveal.jsx'
import Button from '../ui/Button.jsx'

export default function ContactSection() {
  const { t } = useLang()
  const rows = [
    { label: t('contact.phone'), value: CONTACTS.phone, href: CONTACTS.phoneHref },
    { label: t('contact.address'), value: t('contact.addressVal') },
    { label: t('contact.hours'), value: t('contact.hoursVal') },
    { label: t('contact.instagram'), value: CONTACTS.instagramLabel, href: CONTACTS.instagram, external: true },
    { label: t('contact.telegram'), value: CONTACTS.telegramLabel, href: CONTACTS.telegram, external: true },
  ]

  return (
    <section id="kontakt" className="section bg-ink text-white">
      <div className="shell grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24">
        <Reveal>
          <SectionHeading
            kicker={t('contact.kicker')}
            title={t('contact.title')}
            sub={t('contact.ctaText')}
            light
            index="05 — 05"
          />
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" variant="primary">
              {t('contact.writeUs')} <span aria-hidden="true">→</span>
            </Button>
            <Button href={CONTACTS.phoneHref} variant="outlineLight">
              {t('contact.call')}
            </Button>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="border-t border-white/15">
            {rows.map((row, i) => (
              <div
                key={row.label}
                className="flex flex-col gap-2 border-b border-white/10 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="flex items-center gap-4">
                  <span className="font-display text-[10px] font-bold tracking-[0.2em] text-red-bright">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45">
                    {row.label}
                  </span>
                </div>
                {row.href ? (
                  <a
                    href={row.href}
                    {...(row.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="font-display text-base font-bold tracking-tight text-white transition-colors hover:text-red-bright sm:text-lg"
                  >
                    {row.value}
                  </a>
                ) : (
                  <p className="font-display text-base font-bold tracking-tight text-white sm:text-lg">{row.value}</p>
                )}
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
