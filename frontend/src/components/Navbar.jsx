import {useContext, useState, useEffect} from 'react'
import { assets } from '../assets/assets'
import {Link, NavLink } from 'react-router-dom'
import {ShopContext} from '../context/ShopContext'
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { getBusinessDetails } from "../services/businessService";
import { getOptimizedImageUrl } from "../utils/imageOptimizer";
import { getPreloadedData } from "../utils/preloadedData";
import { categoryPath } from "../utils/collections";
import { ChevronDown, ArrowRight } from "lucide-react";

// Import directly from environment variables
const backendUrl = import.meta.env.VITE_BACKEND_URL;

const FALLBACK_CATEGORIES = [
  {
    name: "Hair Oil",
    subcategories: [{ name: "804 Hairoil & Serum" }, { name: "Herbal Oil" }, { name: "Rosemary Oil" }]
  },
  {
    name: "Shampoo",
    subcategories: [{ name: "Keratin Shampoo" }, { name: "Herbal Shampoo" }]
  },
  {
    name: "Soap Bar",
    subcategories: [{ name: "Neem Soap" }, { name: "Rice Soap" }, { name: "Charcoal Soap" }]
  },
  {
    name: "Gluta Line",
    subcategories: [{ name: "Face wash" }, { name: "Night Cream" }, { name: "Face Lotion" }, { name: "Hand & Feet Cream" }]
  },
  {
    name: "Cold Pressed Oils",
    subcategories: [{ name: "Pure Oils" }, { name: "Cooking Oils" }, { name: "Skin Oils" }]
  },
  {
    name: "Honey & Ghee",
    subcategories: [{ name: "Honey" }, { name: "Desi Ghee" }, { name: "Olive Oil" }]
  }
];

const Navbar = () => {
  const [visible, setVisible] = useState(false)
  const [showAnnouncement, setShowAnnouncement] = useState(true)
  const [activeCategory, setActiveCategory] = useState(null)
  const [expandedMobileCat, setExpandedMobileCat] = useState(null)
  const [websiteLogo, setWebsiteLogo] = useState("")
  const [categories, setCategories] = useState(() => {
    const pre = getPreloadedData()?.categories;
    return Array.isArray(pre) && pre.length > 0 ? pre : [];
  });
  const {getCartCount,token,setToken,setCartItems} = useContext(ShopContext)
  const navigate = useNavigate();

  // Fetch website logo & categories
  useEffect(() => {
    const fetchWebsiteLogo = async () => {
      const data = await getBusinessDetails(backendUrl);
      if (data?.logos?.website?.url) {
        setWebsiteLogo(data.logos.website.url);
      }
    };

    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${backendUrl}/api/categories`);
        const list = res.data?.data || res.data?.categories || res.data || [];
        if (Array.isArray(list) && list.length > 0) {
          setCategories(list);
        }
      } catch {
        // Keep preloaded or fallback categories
      }
    };

    if (backendUrl) {
      fetchWebsiteLogo();
      fetchCategories();
    }
  }, []);

  const navCategories = (categories.length > 0 ? categories : FALLBACK_CATEGORIES)
    .map(c => {
      const name = (typeof c === 'string' ? c : (c.name || c.title || '')).trim();
      const rawSubs = Array.isArray(c?.subcategories) ? c.subcategories : (Array.isArray(c?.subCategories) ? c.subCategories : []);
      const subcategories = rawSubs
        .map(s => (typeof s === 'string' ? s : (s.name || s.subcategoryName || s.title || '')).trim())
        .filter(Boolean);
      return {
        name,
        image: c?.image || '',
        subcategories
      };
    })
    .filter(c => c.name);

  const activeCategoryObj = navCategories.find(c => c.name === activeCategory) || null;

  const logout = () => {
    localStorage.removeItem('token')
    setToken('')
    setCartItems({})
    toast.success("Logged out successfully")
    navigate('/login')
  }

  // Close mobile menu when navigating
  const handleMobileNavClick = () => {
    setVisible(false);
  };

  // Simple logo display with fixed dimensions to prevent layout shift
  const LogoDisplay = () => {
    const displayLogo = websiteLogo
      ? getOptimizedImageUrl(websiteLogo, { width: 160, quality: 'auto' })
      : assets.logo;

    return (
      <img 
        src={displayLogo} 
        alt="Natura Bliss Logo" 
        width="80"
        height="80"
        className='w-14 sm:w-20 h-14 sm:h-20 object-contain'
        onError={(e) => {
          e.target.src = assets.logo;
        }}
      />
    );
  };

  return (
    <div
      className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm"
      onMouseLeave={() => setActiveCategory(null)}
    >
      {/* Vince-style Top Announcement Bar in Natura Bliss Olive */}
      {showAnnouncement && (
        <div className="relative bg-[#587a3b] text-white text-[11px] sm:text-xs py-2 px-8 text-center font-medium tracking-wider uppercase flex items-center justify-center gap-2">
          <span>
            <strong>Cash on Delivery Across Pakistan</strong> &bull; 100% Pure &amp; Organic &bull; Fast Doorstep Delivery
          </span>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Close announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/80 hover:text-white text-sm leading-none p-1 cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* Single-Row Header: Logo Left | Nav Items Center | Action Icons Right */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-1.5 gap-4">
          {/* Left: Brand Logo */}
          <Link to='/' className="flex-shrink-0 flex items-center">
            <LogoDisplay />
          </Link>

          {/* Center: All Products & Category Links with Subcategory Mega-Menu (Desktop) */}
          <nav aria-label="Main Navigation" className='hidden lg:flex items-center justify-center gap-5 xl:gap-6 text-xs font-medium tracking-wide text-gray-700 flex-wrap'>
            <div
              className="relative flex items-center"
              onMouseEnter={() => setActiveCategory('__ALL__')}
            >
              <NavLink
                to='/collection'
                end
                onClick={() => setActiveCategory(null)}
                className={({ isActive }) =>
                  `whitespace-nowrap py-3 inline-flex items-center gap-1 transition-colors duration-200 ${isActive || activeCategory === '__ALL__' ? 'text-[#587a3b] font-semibold' : 'hover:text-[#587a3b]'}`
                }
              >
                <span>ALL PRODUCTS</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeCategory === '__ALL__' ? 'rotate-180 text-[#587a3b]' : 'text-gray-400'}`} />
              </NavLink>
            </div>
            {navCategories.map((cat) => {
              const hasSubs = cat.subcategories.length > 0;
              const isHovered = activeCategory === cat.name;
              return (
                <div
                  key={cat.name}
                  className="relative flex items-center"
                  onMouseEnter={() => setActiveCategory(hasSubs ? cat.name : null)}
                >
                  <NavLink
                    to={categoryPath(cat.name)}
                    onClick={() => setActiveCategory(null)}
                    className={({ isActive }) =>
                      `whitespace-nowrap py-3 inline-flex items-center gap-1 transition-colors duration-200 ${isActive || isHovered ? 'text-[#587a3b] font-semibold' : 'hover:text-[#587a3b]'}`
                    }
                  >
                    <span>{cat.name.toUpperCase()}</span>
                    {hasSubs && (
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isHovered ? 'rotate-180 text-[#587a3b]' : 'text-gray-400'}`} />
                    )}
                  </NavLink>
                </div>
              );
            })}
          </nav>

          {/* Right: Action Buttons */}
          <div className='flex items-center gap-4 sm:gap-5'>
            {/* Orders Icon */}
            <div className="relative cursor-pointer group" onClick={() => navigate('/orders')} title="Orders">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-800 group-hover:text-[#587a3b] transition-colors duration-200 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>

            {/* Account Icon */}
            <div className='group relative'>
              <div onClick={()=> token ? null: navigate('/login') } className="cursor-pointer flex items-center gap-1.5" title="Account">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-800 group-hover:text-[#587a3b] transition-colors duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              {token && (
                <div className='absolute right-0 z-10 hidden pt-4 group-hover:block'>
                  <div className='flex w-36 flex-col gap-2 rounded-lg bg-white border border-gray-200 px-5 py-3 text-gray-600 shadow-md'>
                    <p onClick={logout} className="cursor-pointer hover:text-[#587a3b] transition-colors text-sm">Logout</p>
                  </div>
                </div>
              )}
            </div>

            {/* Cart Icon */}
            <Link to='/cart' className='relative group' title="Cart">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-800 group-hover:text-[#587a3b] transition-colors duration-200 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p className='cart-badge absolute bottom-[-5px] right-[-5px] aspect-square w-4 rounded-full bg-[#587a3b] text-center text-[8px] leading-4 text-white font-bold'>{getCartCount()}</p>
            </Link>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setVisible(true)}
              className="cursor-pointer lg:hidden p-1 text-gray-800 hover:text-[#587a3b] transition-colors"
              aria-label="Menu"
              title="Menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Full-Width All Products Mega-Menu Dropdown (All Categories & Subcategories) */}
      {activeCategory === '__ALL__' && (
        <div className="hidden lg:block absolute left-0 right-0 top-full w-full bg-white border-t border-gray-100 border-b border-[#D2DEC5] shadow-xl z-40">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-5">
              <h3 className="prata-regular text-lg text-[#17220E]">
                All Categories
              </h3>
              <Link
                to="/collection"
                onClick={() => setActiveCategory(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#587a3b] hover:text-[#3b5327] underline underline-offset-4"
              >
                Browse All Products
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
              {navCategories.map((cat) => (
                <div key={cat.name} className="flex flex-col">
                  <Link
                    to={categoryPath(cat.name)}
                    onClick={() => setActiveCategory(null)}
                    className="group flex items-center gap-2.5 pb-2.5 mb-2.5 border-b border-[#E8EFE2]"
                  >
                    {cat.image && (
                      <img
                        src={getOptimizedImageUrl(cat.image, { width: 80, quality: 'auto' })}
                        alt={cat.name}
                        className="w-8 h-8 rounded-full object-cover bg-[#F5F8F2] border border-[#E8EFE2] flex-shrink-0"
                      />
                    )}
                    <span className="text-xs font-bold uppercase tracking-wider text-[#17220E] group-hover:text-[#587a3b] transition-colors">
                      {cat.name}
                    </span>
                  </Link>
                  {cat.subcategories.length > 0 && (
                    <ul className="space-y-1.5">
                      {cat.subcategories.map((subName) => (
                        <li key={subName}>
                          <Link
                            to={`/collection?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(subName)}`}
                            onClick={() => setActiveCategory(null)}
                            className="text-xs text-gray-600 hover:text-[#587a3b] hover:translate-x-0.5 inline-block transition-all"
                          >
                            {subName}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full-Width Subcategory Mega-Menu Dropdown below Navbar */}
      {activeCategoryObj && activeCategoryObj.subcategories.length > 0 && (
        <div className="hidden lg:block absolute left-0 right-0 top-full w-full bg-white border-t border-gray-100 border-b border-[#D2DEC5] shadow-xl z-40">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <div className="flex items-center gap-3">
                {activeCategoryObj.image && (
                  <img
                    src={getOptimizedImageUrl(activeCategoryObj.image, { width: 80, quality: 'auto' })}
                    alt={activeCategoryObj.name}
                    className="w-9 h-9 rounded-full object-cover bg-[#F5F8F2] border border-[#E8EFE2]"
                  />
                )}
                <h3 className="prata-regular text-lg text-[#17220E]">
                  {activeCategoryObj.name}
                </h3>
              </div>
              <Link
                to={categoryPath(activeCategoryObj.name)}
                onClick={() => setActiveCategory(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#587a3b] hover:text-[#3b5327] underline underline-offset-4"
              >
                View All {activeCategoryObj.name}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {activeCategoryObj.subcategories.map((subName) => (
                <Link
                  key={subName}
                  to={`/collection?category=${encodeURIComponent(activeCategoryObj.name)}&subcategory=${encodeURIComponent(subName)}`}
                  onClick={() => setActiveCategory(null)}
                  className="group flex items-center justify-between rounded-xl bg-[#F5F8F2] hover:bg-[#E8EFE2] border border-[#E8EFE2] hover:border-[#587a3b] px-4 py-3 text-sm font-medium text-[#17220E] hover:text-[#3b5327] transition-all duration-150"
                >
                  <span>{subName}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#587a3b] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile menu - Fixed */}
        <div className={`fixed inset-0 z-50 bg-white transition-transform duration-300 ease-in-out ${visible ? "translate-x-0" : "translate-x-full"}`}>
          <div className='flex h-full flex-col'>
            <div onClick={()=>setVisible(false)} className='flex items-center gap-4 border-b p-4 cursor-pointer text-gray-700 hover:text-[#587a3b] transition-colors'>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
              <p className="font-semibold text-sm">Close</p>
            </div>
            <div className="flex-1 overflow-y-auto">
              <NavLink
                to='/collection'
                end
                onClick={handleMobileNavClick}
                className={({ isActive }) =>
                  `block border-b py-4 pl-6 transition-colors ${isActive ? 'text-[#587a3b] bg-olive-50/60 font-semibold' : 'text-gray-700 hover:text-[#587a3b] hover:bg-gray-50'}`
                }
              >
                ALL PRODUCTS
              </NavLink>
              {navCategories.map((cat) => {
                const hasSubs = cat.subcategories.length > 0;
                const isExpanded = expandedMobileCat === cat.name;
                return (
                  <div key={cat.name} className="border-b">
                    <div className="flex items-center justify-between pr-4">
                      <NavLink
                        to={categoryPath(cat.name)}
                        onClick={handleMobileNavClick}
                        className={({ isActive }) =>
                          `flex-1 block py-4 pl-6 transition-colors ${isActive ? 'text-[#587a3b] bg-olive-50/60 font-semibold' : 'text-gray-600 hover:text-[#587a3b]'}`
                        }
                      >
                        {cat.name.toUpperCase()}
                      </NavLink>
                      {hasSubs && (
                        <button
                          type="button"
                          onClick={() => setExpandedMobileCat(isExpanded ? null : cat.name)}
                          aria-label={`Toggle ${cat.name} subcategories`}
                          className="p-2 text-gray-500 hover:text-[#587a3b]"
                        >
                          <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180 text-[#587a3b]' : ''}`} />
                        </button>
                      )}
                    </div>
                    {hasSubs && isExpanded && (
                      <div className="bg-[#F5F8F2] border-t border-[#E8EFE2] py-2 pl-10 pr-4 space-y-1">
                        {cat.subcategories.map((subName) => (
                          <Link
                            key={subName}
                            to={`/collection?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(subName)}`}
                            onClick={handleMobileNavClick}
                            className="block py-2 text-xs font-medium text-[#3b5327] hover:text-[#587a3b]"
                          >
                            {subName}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              {/* Secondary Links */}
              <div
                onClick={() => {
                  navigate('/orders');
                  handleMobileNavClick();
                }}
                className="block border-b py-4 pl-6 text-gray-600 cursor-pointer hover:text-[#587a3b] hover:bg-gray-50 transition-colors"
              >
                ORDERS
              </div>
              <NavLink
                to='/about'
                onClick={handleMobileNavClick}
                className={({ isActive }) =>
                  `block border-b py-4 pl-6 transition-colors ${isActive ? 'text-[#587a3b] bg-olive-50/60 font-semibold' : 'text-gray-600 hover:text-[#587a3b] hover:bg-gray-50'}`
                }
              >
                ABOUT
              </NavLink>
              <NavLink
                to='/blog'
                onClick={handleMobileNavClick}
                className={({ isActive }) =>
                  `block border-b py-4 pl-6 transition-colors ${isActive ? 'text-[#587a3b] bg-olive-50/60 font-semibold' : 'text-gray-600 hover:text-[#587a3b] hover:bg-gray-50'}`
                }
              >
                BLOG
              </NavLink>
              <NavLink
                to='/contact'
                onClick={handleMobileNavClick}
                className={({ isActive }) =>
                  `block border-b py-4 pl-6 transition-colors ${isActive ? 'text-[#587a3b] bg-olive-50/60 font-semibold' : 'text-gray-600 hover:text-[#587a3b] hover:bg-gray-50'}`
                }
              >
                CONTACT
              </NavLink>
            </div>
          </div>
        </div>
    </div>
  )
}

export default Navbar