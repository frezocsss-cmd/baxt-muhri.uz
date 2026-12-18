import { Link } from 'react-router-dom'
import { useLang } from '../i18n.jsx'

export default function NotFound() {
  const { t } = useLang()
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-ink px-6 pt-16 text-center text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(50% 50% at 50% 45%, rgba(158,27,34,.16), transparent 70%)' }}
      />
      <span className="display relative text-[clamp(6rem,22vw,15rem)] leading-none text-white/[0.07]">404</span>
      <h1 className="relative -mt-6 text-2xl font-bold uppercase tracking-[0.05em] text-white sm:text-4xl">
        {t('notFound.title')}
      </h1>
      <p className="relative mt-4 text-sm text-white/50">{t('notFound.text')}</p>
      <Link to="/" className="btn btn-primary btn-sm relative mt-8">
        {t('notFound.home')} <span aria-hidden="true">→</span>
      </Link>
    </div>
  )
}
