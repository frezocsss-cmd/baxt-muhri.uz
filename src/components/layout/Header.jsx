import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { useLang, CONTACTS } from '../../i18n.jsx'
import Logo from '../ui/Logo.jsx'
import Button from '../ui/Button.jsx'
import { generalOrderMessage, openTelegram } from '../../lib/telegram.js'

function LangSwitcher({ className = '' }) {
  const { lang, setLang } = useLang()
  return (
    <div className={`flex items-center gap-2 ${className}`} role="group" aria-label="Til tanlash">
      {['uz', 'ru'].map((code, i) => (
        <span key={code} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true" className="h-3 w-px bg-white/25" />}
          <button
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={lang === code}
            className={`font-display text-[10px] font-bold uppercase tracking-[0.16em] transition-colors ${
              lang === code ? 'text-white' : 'text-white/40 hover:text-white/80'
            }`}
          >
            {code}
          </button>
        </span>
      ))}
    </div>
  )
}

export default function Header() {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const overflowRef = useRef('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the overlay whenever the route (path or hash) changes.
  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.hash])

  // Never leave the overlay open if the viewport becomes desktop-sized.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = () => {
      if (mq.matches) setOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Lock page scroll while the mobile navigation is visible.
  useEffect(() => {
    if (!open) return
    overflowRef.current = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflowRef.current
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const links = [
    { to: '/', label: t('nav.home') },
    { to: '/katalog', label: t('nav.catalog') },
    { to: '/#qadamlar', label: t('nav.steps') },
    { to: '/#fikrlar', label: t('nav.reviews') },
    { to: '/#kontakt', label: t('nav.contact') },
  ]

  const closeMenu = () => setOpen(false)

  // Explicit scroll for hash links so it also works when the hash is already active.
  const onNavClick = (to) => {
    closeMenu()
    const hash = to.includes('#') ? to.slice(to.indexOf('#') + 1) : ''
    if (!hash) return
    setTimeout(() => {
      const el = document.getElementById(hash)
      if (!el) return
      const top = el.getBoundingClientRect().top + window.scrollY - 84
      window.scrollTo({ top, behavior: 'smooth' })
    }, 420)
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
          scrolled || open ? 'border-white/10 bg-ink' : 'border-white/[0.07] bg-transparent'
        }`}
      >
        <div className="shell flex h-[72px] items-center justify-between gap-4 lg:h-20">
          <Logo onClick={closeMenu} />

          <nav aria-label="Asosiy menyu" className="hidden items-center gap-8 lg:flex">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => onNavClick(l.to)}
                className="py-2 font-display text-[10px] font-bold uppercase tracking-[0.18em] text-white/55 transition-colors hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-5">
            <LangSwitcher className="hidden sm:flex" />
            <Button
              variant="primary"
              size="sm"
              className="hidden md:inline-flex"
              onClick={() => openTelegram(generalOrderMessage())}
            >
              {t('nav.order')}
            </Button>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Menyuni yopish' : 'Menyuni ochish'}
              className="flex h-10 w-10 flex-col items-center justify-center gap-[6px] lg:hidden"
            >
              <span
                className={`block h-px w-6 bg-white transition-transform duration-300 ${open ? 'translate-y-[3.5px] rotate-45' : ''}`}
              />
              <span className={`block h-px w-6 bg-white transition-opacity duration-300 ${open ? 'opacity-0' : ''}`} />
              <span
                className={`block h-px w-6 bg-white transition-transform duration-300 ${open ? '-translate-y-[3.5px] -rotate-45' : ''}`}
              />
            </button>
          </div>
        </div>
      </header>

      {open &&
        createPortal(
          <div
            id="mobile-menu"
            className="animate-fade-in fixed inset-0 z-[45] overflow-y-auto bg-ink pt-[72px] lg:hidden"
          >
            <nav aria-label="Mobil menyu" className="shell flex flex-col pb-10 pt-6">
              {links.map((l, i) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => onNavClick(l.to)}
                  className="animate-fade-up flex items-center justify-between border-b border-white/10 py-5"
                  style={{ animationDelay: `${i * 45}ms` }}
                >
                  <span className="display text-2xl text-white sm:text-3xl">{l.label}</span>
                  <span aria-hidden="true" className="font-display text-xs text-red-bright">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </Link>
              ))}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
                <LangSwitcher />
                <a href={CONTACTS.phoneHref} className="font-display text-sm font-bold text-white/80">
                  {CONTACTS.phone}
                </a>
              </div>

              <Button
                variant="primary"
                block
                className="mt-8"
                onClick={() => {
                  closeMenu()
                  openTelegram(generalOrderMessage())
                }}
              >
                {t('nav.order')} <span aria-hidden="true">→</span>
              </Button>

              <div className="mt-6 flex gap-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
                <a href={CONTACTS.instagram} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
                <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer">
                  Telegram
                </a>
              </div>
            </nav>
          </div>,
          document.body,
        )}
    </>
  )
}
