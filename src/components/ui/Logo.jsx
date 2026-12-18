import { Link } from 'react-router-dom'

// The brand mark is kept unchanged; presentation is clean — no comic chip or shadow.
export default function Logo({ className = '', to = '/', onClick }) {
  const img = (
    <img
      src="/logo.jpg"
      alt="Baxt Muhri — premium sovg'a studiyasi"
      width="1664"
      height="928"
      className="h-full w-auto object-contain transition-opacity duration-300 hover:opacity-80"
      loading="eager"
      decoding="async"
    />
  )
  if (!to) return <span className={`inline-flex h-10 items-center ${className}`}>{img}</span>
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`inline-flex h-10 shrink-0 items-center sm:h-11 ${className}`}
      aria-label="Baxt Muhri — bosh sahifa"
    >
      {img}
    </Link>
  )
}
