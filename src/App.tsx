import { MotionConfig } from 'framer-motion'
import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CustomCursor } from './components/CustomCursor'
import { FloatingCTA } from './components/FloatingCTA'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { ScrollManager } from './components/ScrollManager'
import { initAnalytics } from './lib/analytics'
import { NavigationProvider } from './lib/navigation'
import Home from './pages/Home'

const AboutPage = lazy(() => import('./pages/AboutPage'))
const TreatmentPage = lazy(() => import('./pages/TreatmentPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  useEffect(() => {
    initAnalytics()
  }, [])
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <NavigationProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <ScrollManager />
          <Navbar />
          <main id="main" tabIndex={-1} className="outline-none">
            <Suspense fallback={<div className="min-h-screen" />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/treatments/:slug" element={<TreatmentPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <FloatingCTA />
          <CustomCursor />
        </NavigationProvider>
      </MotionConfig>
    </BrowserRouter>
  )
}
