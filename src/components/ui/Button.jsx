import { Link } from 'react-router-dom'

const VARIANTS = {
  primary: 'btn-primary',
  light: 'btn-light',
  dark: 'btn-dark',
  outline: 'btn-outline',
  outlineLight: 'btn-outline-light',
}

// One button primitive for links, external URLs and actions.
export default function Button({
  children,
  variant = 'primary',
  to,
  href,
  className = '',
  type = 'button',
  size = 'md',
  block = false,
  ...rest
}) {
  const sizeCls = size === 'lg' ? 'btn-lg' : size === 'sm' ? 'btn-sm' : ''
  const cls = `btn ${VARIANTS[variant] || VARIANTS.primary} ${sizeCls} ${block ? 'btn-block' : ''} ${className}`

  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {children}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} className={cls} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <button type={type} className={cls} {...rest}>
      {children}
    </button>
  )
}
