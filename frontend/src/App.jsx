import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Clarity from "@microsoft/clarity"
import Loader from './components/Loader' // Import your custom loader

import Navbar from './components/Navbar'
import SearchBar from './components/SearchBar'
import Footer from './components/Footer'
import Favicon from './components/Favicon'
import Home from './pages/Home'

import FacebookPixel from './components/FacebookPixel'
import TikTokPixel from './components/TiktokPixel'
import { initSlickAriaObserver, sanitizeSlickAria } from './utils/slickAriaFix'
import { markAppReady } from './utils/appReady'
import { runAfterInteraction } from './utils/thirdParty'

// Pages without their own "ready" condition: swap the static HTML for the app as soon as the
// route has rendered. Home, product and blog-post pages call markAppReady() themselves once
// their main content is painted.
const Ready = () => {
  useEffect(() => { markAppReady() }, [])
  return null
}
const withReady = (el) => <>{el}<Ready /></>

// Google Analytics (gtag), loaded after the first interaction; index.html queues the config
const loadGoogleAnalytics = () => {
  if (document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) return
  const s = document.createElement('script')
  s.async = true
  s.src = 'https://www.googletagmanager.com/gtag/js?id=G-JM0ETEQWHD'
  document.head.appendChild(s)
}

// Lazy load secondary pages
const Collection = lazy(() => import('./pages/Collection'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Login = lazy(() => import('./pages/Login'))
const Product = lazy(() => import('./pages/Product'))
const Deal = lazy(() => import('./pages/Deal'))
const Cart = lazy(() => import('./pages/Cart'))
const Orders = lazy(() => import('./pages/Orders'))
const PlaceOrder = lazy(() => import('./pages/PlaceOrder'))
const Blog = lazy(() => import('./pages/Blog'))
const BlogPost = lazy(() => import('./pages/BlogPost'))
const NotFound = lazy(() => import('./pages/NotFound'))

// Loading Spinner - Using loader
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-white/50 backdrop-blur-sm">
    <Loader
      text="Loading"
      size="xl"
      color="rgb(84 119 55)"

    />
  </div>
)

// Scroll To Top
const ScrollToTop = () => {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    })
  }, [pathname])

  return null
}

// Preload Routes
const preloadRoutes = () => {
  const routes = [
    () => import('./pages/Collection'),
    () => import('./pages/Cart')
  ]

  runAfterInteraction(() => routes.forEach(preload => preload()))
}

const App = () => {
  const location = useLocation()

  // Initialize Clarity + Preload non-blocking after idle
  useEffect(() => {
    preloadRoutes()

    // Analytics after the first interaction, so they don't compete with the page load
    runAfterInteraction(() => {
      loadGoogleAnalytics()
      try {
        Clarity.init("vmajox80q2")
      } catch {
        // Silent error
      }
    })
  }, [])

  // Initialize Slick Carousel ARIA Sanitizer for Agentic Accessibility
  useEffect(() => {
    const cleanup = initSlickAriaObserver();
    return () => cleanup();
  }, [])

  // Track SPA page navigation & re-sanitize accessibility tree
  useEffect(() => {
    sanitizeSlickAria();
    try {
      Clarity.event("page_view", {
        path: location.pathname
      })
    } catch {
      // Silent error
    }
  }, [location])

  return (
    <div className="px-4 sm:px-[1vw] md:px-[3vw] lg:px-[5vw] flex flex-col min-h-screen">
      <Favicon />

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        theme="colored"
        style={{
          '--toastify-color-success': '#587a3b',
          '--toastify-text-color-success': '#ffffff',
          '--toastify-color-error': '#dc2626',
          '--toastify-text-color-error': '#ffffff',
          '--toastify-color-info': '#587a3b',
          '--toastify-text-color-info': '#ffffff',
          '--toastify-color-warning': '#d97706',
          '--toastify-text-color-warning': '#ffffff',
        }}
        toastStyle={{
          fontSize: '14px',
          fontWeight: '500',
          borderRadius: '0px',
        }}
      />

      <ScrollToTop />

      <FacebookPixel />
      <TikTokPixel />

      <Navbar />
      <SearchBar />

      <main id="main-content" role="main" className="flex-grow min-h-[100svh]">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/collection' element={withReady(<Collection />)} />
            {/* Keyword-targeted category pages (src/utils/collections.js). Declared after
                /collection/product/:slug below is irrelevant: React Router ranks the static
                "product" segment above this dynamic one regardless of order. */}
            <Route path='/collection/:collectionSlug' element={withReady(<Collection />)} />
            <Route path='/about' element={withReady(<About />)} />
            <Route path='/contact' element={withReady(<Contact />)} />
            <Route path='/product/:slug' element={<Product />} />
            <Route path="/deal/:dealId" element={withReady(<Deal />)} />
            <Route path="/collection/product/:slug" element={<Product />} />
            <Route path='/login' element={withReady(<Login />)} />
            <Route path='/cart' element={withReady(<Cart />)} />
            <Route path='/blog' element={withReady(<Blog />)} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path='/orders' element={withReady(<Orders />)} />
            <Route path='/place-order' element={withReady(<PlaceOrder />)} />
            <Route path='*' element={withReady(<NotFound />)} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
    </div>
  )
}

export default App