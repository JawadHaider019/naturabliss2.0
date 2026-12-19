import { useContext, useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import Title from './Title';
import ProductItem from "./ProductItem";
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { sanitizeSlickAria } from "../utils/slickAriaFix";
import { ProductCarouselSkeleton } from "./SectionSkeleton";

const LatestCollection = () => {
  const { products, isLoading } = useContext(ShopContext);
  const [latestProducts, setLatestProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const sliderRef = useRef(null);

  // Use useMemo to filter and process products
  const processedProducts = useMemo(() => {
    if (!products || !Array.isArray(products)) return [];

    try {
      // Filter out draft products and only show published products
      const publishedProducts = products.filter(product => {
        const isPublished = product.status === 'published' || !product.status;
        return isPublished;
      });

      // Remove duplicate products by ID and get latest 8 from published products
      const uniqueProducts = publishedProducts.filter((product, index, self) =>
        index === self.findIndex(p => p._id === product._id)
      );

      const latestUniqueProducts = uniqueProducts.slice(0, 100);

      return latestUniqueProducts;

    } catch (err) {
      return [];
    }
  }, [products]);

  useEffect(() => {
    setLatestProducts(processedProducts);
  }, [processedProducts]);

  // Custom Next Arrow Component - Vince Care circular style in Natura Bliss olive
  const NextArrow = ({ onClick }) => {
    return (
      <button
        className="absolute right-0 sm:right-1 top-1/2 z-10 -translate-y-1/2 bg-white hover:bg-[#587a3b] text-[#3b5327] hover:text-white rounded-full w-9 h-9 md:w-10 md:h-10 flex items-center justify-center shadow-md transition-all duration-200 border border-[#D2DEC5] hidden sm:flex cursor-pointer"
        onClick={onClick}
        aria-label="Next products"
      >
        <FaChevronRight size={13} />
      </button>
    );
  };

  // Custom Previous Arrow Component - Vince Care circular style in Natura Bliss olive
  const PrevArrow = ({ onClick }) => {
    return (
      <button
        className="absolute left-0 sm:left-1 top-1/2 z-10 -translate-y-1/2 bg-white hover:bg-[#587a3b] text-[#3b5327] hover:text-white rounded-full w-9 h-9 md:w-10 md:h-10 flex items-center justify-center shadow-md transition-all duration-200 border border-[#D2DEC5] hidden sm:flex cursor-pointer"
        onClick={onClick}
        aria-label="Previous products"
      >
        <FaChevronLeft size={13} />
      </button>
    );
  };

  // Fixed grid columns with consistent sizing
  const getGridColumns = () => {
    const count = latestProducts.length;
    if (count === 1) return "grid-cols-1 max-w-sm mx-auto";
    if (count === 2) return "grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto";
    if (count === 3) return "grid-cols-2 sm:grid-cols-3 max-w-4xl mx-auto";
    return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-w-6xl mx-auto";
  };

  // Enhanced Slick Slider settings with max 4 products
  const sliderSettings = {
    dots: true,
    infinite: latestProducts.length > 1,
    speed: 500,
    slidesToShow: Math.min(4, latestProducts.length),
    slidesToScroll: 1,
    autoplay: latestProducts.length > Math.min(4, latestProducts.length),
    autoplaySpeed: 4000,
    pauseOnHover: true,
    swipe: true,
    swipeToSlide: true,
    // Default (5). At 10, slick needs only half the drag distance to call it a swipe, so a
    // thumb tap that drifts a couple of pixels gets swallowed instead of opening the card.
    touchThreshold: 5,
    arrows: false,
    variableWidth: false,
    centerMode: false,
    adaptiveHeight: false,
    accessibility: false,
    onInit: sanitizeSlickAria,
    onReInit: sanitizeSlickAria,
    afterChange: sanitizeSlickAria,
    responsive: [
      {
        breakpoint: 1280,
        settings: {
          slidesToShow: Math.min(4, latestProducts.length),
          slidesToScroll: 1,
          infinite: latestProducts.length > 4,
          autoplay: latestProducts.length > 4,
        }
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: Math.min(3, latestProducts.length),
          slidesToScroll: 1,
          infinite: latestProducts.length > 3,
          autoplay: latestProducts.length > 3,
        }
      },
      {
        // Tablets (641px to 768px): 3 across, not 2. Slick breakpoints are max-width.
        breakpoint: 768,
        settings: {
          slidesToShow: Math.min(3, latestProducts.length),
          slidesToScroll: 1,
          infinite: latestProducts.length > 3,
          autoplay: latestProducts.length > 3,
          dots: true
        }
      },
      {
        // Large phones: 3 cards would be too narrow to read, so drop back to 2 at Tailwind's sm.
        breakpoint: 640,
        settings: {
          slidesToShow: Math.min(2, latestProducts.length),
          slidesToScroll: 1,
          infinite: latestProducts.length > 2,
          autoplay: latestProducts.length > 2,
          dots: true
        }
      },
      {
        breakpoint: 480, // Changed from 640 to 480 for better mobile targeting
        settings: {
          slidesToShow: Math.min(2, latestProducts.length), // Changed from 1 to 2
          slidesToScroll: 1,
          infinite: latestProducts.length > 2, // Updated condition for 2 slides
          autoplay: latestProducts.length > 2, // Updated condition for 2 slides
          dots: latestProducts.length > 2, // Updated condition for 2 slides
          arrows: false,
          swipe: true,
          touchMove: true,
          adaptiveHeight: false
        }
      }
    ],
    appendDots: dots => (
      <div className="mt-4">
        <ul className="flex justify-center items-center gap-1.5 m-0 p-0">{dots}</ul>
      </div>
    ),
    customPaging: i => (
      <button
        className="p-2 inline-flex items-center justify-center focus:outline-none"
        aria-label={`Go to slide ${i + 1}`}
      >
        <span className="w-2 h-2 rounded-full bg-gray-300 transition-colors duration-200 hover:bg-gray-400 block" />
      </button>
    )
  };

  // Determine if we should show slider based on current screen size logic
  const shouldShowSlider = () => {
    // Slide only when there are more products than the row can show at that width,
    // so the counts here must track the grid/slider columns above: 2, then 3, then 4.
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      return latestProducts.length > 2;
    }
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      return latestProducts.length > 3;
    }
    return latestProducts.length > 4;
  };

  const [showSlider, setShowSlider] = useState(false);

  // Update slider visibility on mount and resize
  useEffect(() => {
    const updateSliderVisibility = () => {
      setShowSlider(shouldShowSlider());
    };

    updateSliderVisibility();
    window.addEventListener('resize', updateSliderVisibility);

    return () => {
      window.removeEventListener('resize', updateSliderVisibility);
    };
  }, [latestProducts.length]);

  if (loading || (isLoading && latestProducts.length === 0)) {
    return <ProductCarouselSkeleton />;
  }

  if (error) {
    return (
      <div className="my-16 md:my-24">
        <div className="py-4 text-center text-2xl md:text-3xl">
          <Title text1={'LATEST'} text2={'COLLECTIONS'} />
          <p className="text-[14px] md:text-[16px] text-gray-600 font-light px-2">
            Experience the Beauty of Nature with Natura Bliss's Newest Organic Skincare Collection
          </p>
        </div>
        <div className="text-center text-red-500 py-8">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="my-12 md:my-14 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between pb-3 mb-5">
        <Title text1={'LATEST'} text2={'COLLECTIONS'} />
        <Link
          to="/collection"
          className="text-xs sm:text-sm font-medium text-[#3b5327] underline underline-offset-4 hover:text-[#587a3b] flex-shrink-0 ml-4"
        >
          View All
        </Link>
      </div>

      {latestProducts.length === 0 ? (
        <div className="text-center text-gray-500 py-8 px-4">
          No products available at the moment.
        </div>
      ) : showSlider ? (
        <div className="latest-collection-slider relative px-2 sm:px-4">
          <Slider ref={sliderRef} {...sliderSettings}>
            {latestProducts.map((item) => (
              <div key={item._id} className="px-1 sm:px-2">
                <div className="mx-0.5 sm:mx-1.5 h-full">
                  <div className="h-full flex">
                    <ProductItem
                      id={item._id}
                      slug={item.slug}
                      image={item.image && item.image.length > 0 ? item.image[0] : "/images/fallback-image.jpg"}
                      name={item.name}
                      price={item.price}
                      discount={item.discountprice}
                      rating={item.rating || 0}
                      status={item.status}
                      className="h-full w-full"
                    />
                  </div>
                </div>
              </div>
            ))}
          </Slider>

          {latestProducts.length > Math.min(4, latestProducts.length) && (
            <>
              <PrevArrow onClick={() => sliderRef.current?.slickPrev()} />
              <NextArrow onClick={() => sliderRef.current?.slickNext()} />
            </>
          )}
        </div>
      ) : (
        <div className={`grid ${getGridColumns()} gap-4 sm:gap-6 gap-y-8 px-4 sm:px-6`}>
          {latestProducts.map((item) => (
            <div key={item._id} className="flex justify-center">
              <ProductItem
                id={item._id}
                slug={item.slug}
                image={item.image && item.image.length > 0 ? item.image[0] : "/images/fallback-image.jpg"}
                name={item.name}
                price={item.price}
                discount={item.discountprice}
                rating={item.rating || 0}
                status={item.status}
                className="w-full max-w-xs sm:max-w-sm"
              />
            </div>
          ))}
        </div>
      )}

      {/* Scoped style tag */}
      <style>
        {`
          .latest-collection-slider .slick-slide > div {
            height: 100%;
          }
          .latest-collection-slider .slick-track {
            display: flex !important;
          }
          .latest-collection-slider .slick-slide {
            height: inherit !important;
          }
          .latest-collection-slider .slick-dots {
            position: static !important;
            margin-top: 0.75rem !important;
          }
          .latest-collection-slider .slick-dots li {
            margin: 0 !important;
            width: auto !important;
            height: auto !important;
            display: inline-flex !important;
            align-items: center !important;
          }
          .latest-collection-slider .slick-dots li button:before {
            display: none !important;
          }
          .latest-collection-slider .slick-dots li button {
            padding: 0 !important;
            width: 7px !important;
            height: 7px !important;
            border-radius: 9999px !important;
            background-color: #d1d5db !important;
            transition: all 0.2s ease !important;
          }
          .latest-collection-slider .slick-dots li.slick-active button {
            background-color: #587a3b !important;
            width: 16px !important;
            border-radius: 9999px !important;
          }
          /* Tight, balanced spacing for 2 items on mobile */
          @media (max-width: 640px) {
            .latest-collection-slider .slick-slide {
              padding: 0 2px;
            }
            .latest-collection-slider .slick-list {
              margin: 0 -2px;
            }
          }
        `}
      </style>
    </div>
  );
};

export default LatestCollection;