import { useEffect, useState } from 'react'

// A single, quiet brand moment — no comic effects, no heavy animation.
export default function Preloader() {
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem('bm_preloaded')
    } catch {
      return true
    }
  })
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!show) return
    document.body.style.overflow = 'hidden'
    const leaveTimer = setTimeout(() => setLeaving(true), 900)
    const hideTimer = setTimeout(() => {
      setShow(false)
      document.body.style.overflow = ''
      try {
        sessionStorage.setItem('bm_preloaded', '1')
      } catch {
        /* ignore */
      }
    }, 1250)
    return () => {
      clearTimeout(leaveTimer)
      clearTimeout(hideTimer)
      document.body.style.overflow = ''
    }
  }, [show])

  if (!show) return null

  return (
    <div
      role="status"
      aria-label="Sahifa yuklanmoqda"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink transition-all duration-500 ${
        leaving ? 'pointer-events-none -translate-y-4 opacity-0' : ''
      }`}
    >
      <img src="/logo.jpg" alt="Baxt Muhri" className="h-16 w-auto object-contain sm:h-20" />
      <div className="mt-8 h-px w-44 overflow-hidden bg-white/15 sm:w-56">
        <div className="animate-line-grow h-full w-full bg-red" />
      </div>
      <p className="mt-5 text-[9px] uppercase tracking-[0.35em] text-white/35">Premium gift studio</p>
    </div>
  )
}
