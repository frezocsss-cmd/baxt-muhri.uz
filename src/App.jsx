import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { LangProvider } from './i18n.jsx'
import { useReducedMotion } from './hooks/useMotionPrefs.js'
import Preloader from './components/layout/Preloader.jsx'
import Header from './components/layout/Header.jsx'
import Footer from './components/layout/Footer.jsx'
import Home from './pages/Home.jsx'
import Catalog from './pages/Catalog.jsx'
import ProductPage from './pages/ProductPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import NotFound from './pages/NotFound.jsx'

gsap.registerPlugin(ScrollTrigger)

function Shell() {
  const location = useLocation()
  const reduced = useReducedMotion()
  const isAdmin = location.pathname.startsWith('/admin')
  const lenisRef = useRef(null)
  const prevPath = useRef(location.pathname)

  // Smooth scroll with Lenis (disabled for reduced motion and on the admin panel).
  useEffect(() => {
    if (reduced || isAdmin) return
    const lenis = new Lenis({ duration: 1.05, lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.6 })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reduced, isAdmin])

  // Scroll to top on route change (hash links handle their own scroll).
  useEffect(() => {
    if (prevPath.current === location.pathname) return
    prevPath.current = location.pathname
    if (location.hash) return
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true })
    window.scrollTo(0, 0)
    ScrollTrigger.refresh()
  }, [location.pathname, location.hash])

  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
      </Routes>
    )
  }

  return (
    <>
      <a
        href="#asosiy"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[120] focus:bg-red focus:px-4 focus:py-2 focus:font-display focus:text-sm focus:text-white"
      >
        Asosiy kontentga o‘tish
      </a>
      <Preloader />
      <Header />
      <main id="asosiy">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/katalog" element={<Catalog />} />
          <Route path="/mahsulot/:slug" element={<ProductPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <LangProvider>
      <Shell />
    </LangProvider>
  )
}
