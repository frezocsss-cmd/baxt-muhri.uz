import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { dataApi as api } from '../lib/data.js'
import { useLang } from '../i18n.jsx'
import { useReducedMotion } from '../hooks/useMotionPrefs.js'
import Hero from '../components/home/Hero.jsx'
import Ticker from '../components/home/Ticker.jsx'
import CategoriesSection from '../components/home/CategoriesSection.jsx'
import PopularSection from '../components/home/PopularSection.jsx'
import StepsSection from '../components/home/StepsSection.jsx'
import ReviewsSection from '../components/home/ReviewsSection.jsx'
import ContactSection from '../components/home/ContactSection.jsx'

gsap.registerPlugin(ScrollTrigger)

export default function Home() {
  const { lang } = useLang()
  const location = useLocation()
  const reduced = useReducedMotion()
  const [data, setData] = useState({ products: [], categories: [], loading: true })

  useEffect(() => {
    let alive = true
    Promise.all([api.getProducts(), api.getCategories()])
      .then(([p, c]) => {
        if (!alive) return
        setData({ products: p.products, categories: c.categories, loading: false })
      })
      .catch(() => alive && setData((d) => ({ ...d, loading: false })))
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    document.title =
      lang === 'ru'
        ? 'Baxt Muhri — Незабываемые подарки | Ташкент'
        : "Baxt Muhri — Unutilmas sovg'alar | Toshkent"
  }, [lang])

  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.slice(1)
    const timer = setTimeout(() => {
      const el = document.getElementById(id)
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 80
        window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [location.hash, reduced])

  // Restrained cinematic scroll: a very slight image scale settle and hero fade.
  useEffect(() => {
    if (reduced || data.loading) return
    const ctx = gsap.context(() => {
      const heroCopy = document.querySelector('[data-hero-copy]')
      if (heroCopy) {
        gsap.to(heroCopy, {
          y: -36,
          autoAlpha: 0.25,
          ease: 'none',
          scrollTrigger: { trigger: '#bosh', start: 'top top', end: 'bottom top', scrub: true },
        })
      }
      gsap.utils.toArray('[data-cine-img]').forEach((img) => {
        gsap.fromTo(
          img,
          { scale: 1.08 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })
    })
    return () => ctx.revert()
  }, [reduced, data.loading, lang])

  return (
    <>
      <Hero />
      <Ticker />
      <CategoriesSection categories={data.categories} products={data.products} />
      <PopularSection products={data.products} categories={data.categories} />
      <StepsSection />
      <ReviewsSection />
      <ContactSection />
    </>
  )
}
