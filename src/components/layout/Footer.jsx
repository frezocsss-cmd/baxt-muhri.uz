import { Link } from 'react-router-dom'
import { useLang, CONTACTS } from '../../i18n.jsx'
import Logo from '../ui/Logo.jsx'

export default function Footer() {
  const { t } = useLang()
  const year = new Date().getFullYear()

  return (
    <footer className="overflow-hidden border-t border-white/10 bg-ink text-white">
      <div className="shell grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:py-20">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-white/50">{t('footer.about')}</p>
          <p className="editorial mt-5 text-xl text-white/35">{t('tagline')}</p>
        </div>

        <div>
          <p className="label text-white/40">{t('nav.catalog')}</p>
          <ul className="mt-5 space-y-3 text-sm text-white/65">
            <li>
              <Link to="/katalog" className="transition-colors hover:text-white">
                {t('catalog.title')}
              </Link>
            </li>
            <li>
              <Link to="/#qadamlar" className="transition-colors hover:text-white">
                {t('nav.steps')}
              </Link>
            </li>
            <li>
              <Link to="/#fikrlar" className="transition-colors hover:text-white">
                {t('nav.reviews')}
              </Link>
            </li>
            <li>
              <Link to="/admin" className="transition-colors hover:text-white">
                {t('footer.admin')}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="label text-white/40">{t('nav.contact')}</p>
          <ul className="mt-5 space-y-3 text-sm text-white/65">
            <li>
              <a href={CONTACTS.phoneHref} className="transition-colors hover:text-white">
                {CONTACTS.phone}
              </a>
            </li>
            <li>{t('contact.addressVal')}</li>
            <li>{t('contact.hoursVal')}</li>
          </ul>
        </div>

        <div>
          <p className="label text-white/40">Social</p>
          <ul className="mt-5 space-y-3 text-sm text-white/65">
            <li>
              <a href={CONTACTS.instagram} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
                Instagram — {CONTACTS.instagramLabel}
              </a>
            </li>
            <li>
              <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
                Telegram — {CONTACTS.telegramLabel}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="shell overflow-hidden border-t border-white/10 pt-8">
        <p
          aria-hidden="true"
          className="display -mb-[0.14em] select-none whitespace-nowrap text-[clamp(3.4rem,13.5vw,12rem)] leading-none text-white/[0.055]"
        >
          BAXT MUHRI
        </p>
      </div>

      <div className="shell flex flex-col gap-3 py-7 text-[11px] uppercase tracking-[0.16em] text-white/35 sm:flex-row sm:items-center sm:justify-between">
        <span>
          © {year} — {t('footer.made')}. {t('footer.rights')}
        </span>
        <span className="text-white/25">Tashkent · Uzbekistan</span>
      </div>
    </footer>
  )
}
