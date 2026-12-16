import { Link } from 'react-router-dom'
import SEO from '../components/SEO'

const NotFound = () => (
  <div className="w-full bg-white border-t border-gray-100">
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 min-h-[55vh] flex flex-col items-center justify-center text-center py-20">
      <SEO title="Page not found" description="This page doesn't exist." canonical={false} noindex />
      <span className="inline-block rounded-full bg-[#F5F8F2] border border-[#D2DEC5] px-4 py-1 text-xs font-semibold tracking-widest text-[#3b5327] mb-4">404</span>
      <h1 className="prata-regular text-3xl sm:text-4xl text-[#17220E] mb-3">Page not found</h1>
      <p className="text-gray-600 text-sm sm:text-base mb-8 max-w-md">Sorry, we couldn&apos;t find that page.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/collection" className="rounded-xl bg-[#587a3b] hover:bg-[#486530] text-white px-6 py-3 text-sm font-semibold transition-colors">Shop products</Link>
        <Link to="/blog" className="rounded-xl border border-[#587a3b] text-[#3b5327] hover:bg-[#F5F8F2] px-6 py-3 text-sm font-semibold transition-colors">Read our guides</Link>
      </div>
    </div>
  </div>
)

export default NotFound
