import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../../hooks/useMotionPrefs.js'

gsap.registerPlugin(ScrollTrigger)

// Subtle, lightweight entrance: a short rise and fade. Never animates for reduced motion.
export default function Reveal({ children, className = '', y = 24, delay = 0, as: Tag = 'div' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || reduced) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.75,
          delay,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        },
      )
    }, el)
    return () => ctx.revert()
  }, [reduced, y, delay])

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}
