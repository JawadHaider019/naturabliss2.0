import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { sanitizeSlickAria } from '../utils/slickAriaFix';
import { assets } from '../assets/assets';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getOptimizedImageUrl } from '../utils/imageOptimizer';
import { getPreloadedData } from '../utils/preloadedData';
import { markAppReady } from '../utils/appReady';

// Banners embedded in the prerendered home page (same order and URLs as the static hero), so the
// first render needs no API round trip and the hero image is already in the browser cache.
// Promo banners (placement: "promo") belong to PromoBanners lower down the page, never to this
// carousel. Banners saved before the placement field existed have no placement and count as hero.
const isHeroBanner = (b) => b && b.placement !== 'promo';
const getPreloadedBanners = () => {
  const banners = getPreloadedData()?.banners;
  const hero = Array.isArray(banners) ? banners.filter(isHeroBanner) : [];
  return hero.length > 0 ? hero : null;
};
const bannerKey = (list) => list.map(b => `${b._id}|${b.desktopImageUrl}|${b.mobileImageUrl}|${b.linkUrl || ''}`).join(',');

// Pre-loaded default banner from local assets - ALWAYS AVAILABLE INSTANTLY
const defaultBanner = {
  _id: 'default-banner',
  desktopImageUrl: assets.desktopBanner,
  mobileImageUrl: assets.mobileBanner,
  linkUrl: '/product/gluta-wash',
  altText: 'Natura Bliss Gluta Wash Brightening Facial Cleanser'
};

// Helper to preload an image into browser cache
const preloadImage = (url) => {
  return new Promise((resolve) => {
    if (!url) return resolve();
    const img = new Image();
    img.src = url;
    if (img.complete) {
      resolve();
    } else {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    }
  });
};

const Hero = () => {
  const [banners, setBanners] = useState(() => getPreloadedBanners() || [defaultBanner]);
  const [isDbLoaded, setIsDbLoaded] = useState(() => !!getPreloadedBanners());
  const [screenSize, setScreenSize] = useState(() =>
    (typeof window !== 'undefined' && window.innerWidth < 1024) ? 'mobile' : 'desktop'
  );
  const sliderRef = useRef(null);
  const hasFetchedRef = useRef(false);
  const navigate = useNavigate();

  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  // Fetch banners from backend and PRELOAD before swapping
  const fetchBanners = async () => {
    if (hasFetchedRef.current) return;

    try {
      hasFetchedRef.current = true;

      const api = axios.create({
        baseURL: backendUrl,
        timeout: 4000,
      });

      const response = await api.get('/api/banners/active');

      if (response.data?.success) {
        const data = response.data.data;

        if (Array.isArray(data) && data.length > 0) {
          const validBanners = data.filter(banner =>
            isHeroBanner(banner) && banner.desktopImageUrl && banner.mobileImageUrl
          );

          if (validBanners.length > 0) {
            const sortedBanners = validBanners.sort((a, b) => a.order - b.order);

            // Same banners as the prerendered page: nothing to do
            const preloaded = getPreloadedBanners();
            if (preloaded && bannerKey(preloaded) === bannerKey(sortedBanners)) return;

            // PRELOAD all banner images into browser cache first!
            // This prevents ANY blank / white / black gap during state switch
            const preloadPromises = sortedBanners.map(b => [
              preloadImage(b.desktopImageUrl),
              preloadImage(b.mobileImageUrl)
            ]).flat();

            await Promise.all(preloadPromises);

            // Now that images are 100% in browser memory, update state
            setBanners(sortedBanners);
            setIsDbLoaded(true);
            return;
          }
        }
      }
    } catch (err) {
      console.log('Using local fallback banner:', err.message);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  // Screen resize listener
  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      setScreenSize(width < 1024 ? 'mobile' : 'desktop');
    };

    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Handle banner click
  const handleBannerClick = (banner) => {
    if (banner?.linkUrl) {
      if (banner.openInNewTab) {
        window.open(banner.linkUrl, '_blank', 'noopener,noreferrer');
      } else {
        navigate(banner.linkUrl);
      }
    }
  };

  // Get image URL based on screen size with Cloudinary optimization
  const getImageUrl = (banner) => {
    const fallbackImage = screenSize === 'mobile' ? assets.mobileBanner : assets.desktopBanner;
    if (!banner) return fallbackImage;

    // Prerendered pages copy the first banner to our own origin (localMobileUrl/localDesktopUrl)
    if (screenSize === 'mobile' && banner.localMobileUrl) return banner.localMobileUrl;
    if (screenSize !== 'mobile' && banner.localDesktopUrl) return banner.localDesktopUrl;

    if (screenSize === 'mobile' && banner.mobileImageUrl) {
      return getOptimizedImageUrl(banner.mobileImageUrl, { width: 750, quality: 'auto' });
    }

    if (screenSize !== 'mobile' && banner.desktopImageUrl) {
      return getOptimizedImageUrl(banner.desktopImageUrl, { width: 1400, quality: 'auto' });
    }

    const fallback = banner.desktopImageUrl || banner.mobileImageUrl || fallbackImage;
    return getOptimizedImageUrl(fallback, { width: screenSize === 'mobile' ? 750 : 1400, quality: 'auto' });
  };

  // Bottom-centered horizontal pill/dash indicators (Vince Care style in Natura Bliss olive palette)
  const CustomDots = ({ dots }) => (
    <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-20">
      <ul className="flex flex-row items-center gap-2 m-0 p-0">
        {dots}
      </ul>
    </div>
  );

  // Slider settings
  const settings = {
    dots: true,
    infinite: banners.length > 1,
    speed: 600,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: banners.length > 1,
    autoplaySpeed: 8000,
    pauseOnHover: true,
    arrows: false,
    fade: true,
    accessibility: false,
    onInit: sanitizeSlickAria,
    onReInit: sanitizeSlickAria,
    afterChange: sanitizeSlickAria,
    appendDots: dots => <CustomDots dots={dots} />,
    customPaging: i => (
      <button
        type="button"
        className="py-2 px-0.5 inline-flex items-center justify-center focus:outline-none"
        aria-label={`Go to slide ${i + 1}`}
      >
        <span className="nb-hero-pill block h-1.5 w-6 rounded-full bg-white/70 border border-[#587a3b]/30 transition-all duration-300 hover:bg-[#587a3b]/80 shadow-sm" />
      </button>
    ),
    dotsClass: "slick-dots !flex !flex-row !static !w-auto !m-0 justify-center",
  };

  // Banner Item Component
  const BannerItem = ({ banner, index }) => {
    const imageUrl = getImageUrl(banner);
    const fallbackImage = screenSize === 'mobile' ? assets.mobileBanner : assets.desktopBanner;
    const targetUrl = banner?.linkUrl || '/collection';
    const isClickable = Boolean(targetUrl);

    const isExternal = /^https?:\/\//i.test(targetUrl);
    const slideContent = (
      <div
        className="relative w-full overflow-hidden bg-gradient-to-r from-[#F5F8F2] to-[#E8EFE2]"
        style={{
          height: screenSize === 'mobile' ? 'auto' : '85vh',
          aspectRatio: screenSize === 'mobile' ? '3 / 4' : 'auto'
        }}
      >
        <img
          src={imageUrl || fallbackImage}
          alt={banner?.altText || "Natura Bliss Banner"}
          width={screenSize === 'mobile' ? 750 : 1400}
          height={screenSize === 'mobile' ? 1000 : 750}
          draggable={false}
          className={`w-full pointer-events-none select-none ${screenSize === 'mobile' ? 'h-auto aspect-[3/4] object-cover block' : 'h-full object-cover'}`}
          loading={index === 0 ? "eager" : "lazy"}
          fetchpriority={index === 0 ? "high" : "low"}
          decoding={index === 0 ? "sync" : "async"}
          onLoad={index === 0 ? markAppReady : undefined}
          onError={(e) => {
            if (index === 0) markAppReady();
            e.currentTarget.onerror = null;
            e.currentTarget.src = fallbackImage;
          }}
        />
      </div>
    );

    return (
      <div
        className="relative w-full select-none group"
        role="group"
        aria-roledescription="slide"
        aria-label={`${index + 1} of ${banners.length}`}
      >
        {isClickable ? (
          isExternal || banner?.openInNewTab ? (
            <a
              href={targetUrl}
              target={banner?.openInNewTab ? '_blank' : undefined}
              rel={banner?.openInNewTab ? 'noopener noreferrer' : undefined}
              aria-label={banner?.altText || 'View featured collection'}
              className="block w-full"
            >
              {slideContent}
            </a>
          ) : (
            <Link
              to={targetUrl}
              aria-label={banner?.altText || 'View featured collection'}
              className="block w-full"
            >
              {slideContent}
            </Link>
          )
        ) : (
          slideContent
        )}
      </div>
    );
  };

  const displayBanners = banners.length > 0 ? banners : [defaultBanner];

  return (
    <div
      className="hero-slider-container group relative w-full overflow-hidden"
      aria-label="Featured banners"
      role="region"
      aria-roledescription="carousel"
      style={{
        backgroundColor: '#F5F8F2'
      }}
    >
      <style>{`
        .hero-slider-container {
          background-color: #F5F8F2 !important;
          touch-action: pan-y !important;
        }
        .hero-slider-container .slick-dots li.slick-active button .nb-hero-pill {
          width: 2.5rem !important;
          background-color: #587a3b !important;
          border-color: #587a3b !important;
          box-shadow: 0 2px 8px rgba(88, 122, 59, 0.45);
        }
        .hero-slider-container .slick-slider,
        .hero-slider-container .slick-list,
        .hero-slider-container .slick-track {
          height: auto !important;
          background: transparent !important;
        }
        .hero-slider-container .slick-slide > div {
          height: auto !important;
          background: transparent !important;
        }
        .hero-slider-container .slick-slide {
          background: transparent !important;
          display: block !important;
        }
        .hero-slider-container .slick-track {
          background: transparent !important;
          display: flex !important;
        }
        .hero-slider-container .slick-list {
          background: transparent !important;
          overflow: hidden !important;
        }

        /* Desktop specific styles */
        @media (min-width: 1024px) {
          .hero-slider-container .slick-slider,
          .hero-slider-container .slick-list,
          .hero-slider-container .slick-track {
            height: 85vh !important;
          }
          .hero-slider-container .slick-slide > div {
            height: 85vh !important;
          }
        }

        /* Hide dots if only one banner */
        .hero-slider-container .slick-dots[style*="display: none !important"] {
          display: none !important;
        }
      `}</style>

      {/* Fallback Image Layer: Always immediately rendered underneath until DB banners are ready */}
      {!isDbLoaded && (
        <div className="w-full">
          <BannerItem banner={defaultBanner} index={0} />
        </div>
      )}

      {/* Main Banner Slider Layer */}
      {isDbLoaded && (
        <div className="relative w-full transition-opacity duration-500 ease-in opacity-100">
          {displayBanners.length === 1 ? (
            <BannerItem banner={displayBanners[0]} index={0} />
          ) : (
            <>
              <Slider ref={sliderRef} {...settings}>
                {displayBanners.map((banner, index) => (
                  <BannerItem
                    key={`${banner._id || 'banner'}-${index}`}
                    banner={banner}
                    index={index}
                  />
                ))}
              </Slider>

              {/* Circular left/right navigation arrows on desktop */}
              <button
                type="button"
                aria-label="Previous slide"
                onClick={(e) => {
                  e.stopPropagation();
                  sliderRef.current?.slickPrev();
                }}
                className="hidden lg:flex items-center justify-center absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/85 backdrop-blur-sm border border-[#D2DEC5] text-[#3b5327] shadow-md opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-[#587a3b] hover:text-white hover:border-[#587a3b]"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={(e) => {
                  e.stopPropagation();
                  sliderRef.current?.slickNext();
                }}
                className="hidden lg:flex items-center justify-center absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/85 backdrop-blur-sm border border-[#D2DEC5] text-[#3b5327] shadow-md opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-[#587a3b] hover:text-white hover:border-[#587a3b]"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Hero;