import { useContext, useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import Title from "./Title";
import ProductItem from "./ProductItem";
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { sanitizeSlickAria } from "../utils/slickAriaFix";
import { ProductCarouselSkeleton } from "./SectionSkeleton";

const BestSeller = () => {
  const { products, isLoading } = useContext(ShopContext);
  const [bestSeller, setBestSeller] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const sliderRef = useRef(null);

  // Use useMemo to filter and process bestseller products
  const processedBestSellers = useMemo(() => {
    if (!products || !Array.isArray(products)) return [];

    try {
      // Filter out draft products and only show published products
      const publishedProducts = products.filter(product => {
        const isPublished = product.status === 'published' || !product.status;
        return isPublished;
      });

      // Remove duplicate products by ID
      const uniqueProducts = publishedProducts.filter((product, index, self) =>
        index === self.findIndex(p => (p._id || p.id) === (product._id || product.id))
      );

      // Filtering for products explicitly marked as bestsellers
      const explicitBestSellers = uniqueProducts.filter((item) => {
        return (
          item.bestseller === true || item.bestseller === "true" ||
          item.bestSeller === true || item.bestSeller === "true" ||
          item.best_seller === true || item.best_seller === "true" ||
          item.isBestseller === true || item.isBestseller === "true" ||
          item.isBestSeller === true || item.isBestSeller === "true"
        );
      });

      // If fewer than 8 bestsellers, fill with other published products (sorted by rating)
      // so the slider matches Latest Collection with full slides across screens
      if (explicitBestSellers.length < 8) {
        const remainingProducts = uniqueProducts.filter(
          p => !explicitBestSellers.some(b => (b._id || b.id) === (p._id || p.id))
        );
        const sortedRemaining = [...remainingProducts].sort((a, b) => (b.rating || 0) - (a.rating || 0));
        return [...explicitBestSellers, ...sortedRemaining].slice(0, 10);
      }

      return explicitBestSellers.slice(0, 20);

    } catch (err) {
      return [];
    }
  }, [products]);

  useEffect(() => {
    setBestSeller(processedBestSellers);
  }, [processedBestSellers]);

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
    const count = bestSeller.length;
    if (count === 1) return "grid-cols-1 max-w-sm mx-auto";
    if (count === 2) return "grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto";
    if (count === 3) return "grid-cols-2 sm:grid-cols-3 max-w-4xl mx-auto";
    return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-w-6xl mx-auto";
  };

  // Enhanced Slick Slider settings with max 4 products
  const sliderSettings = {
    dots: true,
    infinite: bestSeller.length > 1,
    speed: 500,
    slidesToShow: Math.min(4, bestSeller.length),
    slidesToScroll: 1,
    autoplay: bestSeller.length > Math.min(4, bestSeller.length),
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
          slidesToShow: Math.min(4, bestSeller.length),
          slidesToScroll: 1,
          infinite: bestSeller.length > 4,
          autoplay: bestSeller.length > 4,
        }
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: Math.min(3, bestSeller.length),
          slidesToScroll: 1,
          infinite: bestSeller.length > 3,
          autoplay: bestSeller.length > 3,
        }
      },
      {
        // Tablets (641px to 768px): 3 across, not 2. Slick breakpoints are max-width.
        breakpoint: 768,
        settings: {
          slidesToShow: Math.min(3, bestSeller.length),
          slidesToScroll: 1,
          infinite: bestSeller.length > 3,
          autoplay: bestSeller.length > 3,
          dots: true
        }
      },
      {
        // Large phones: 3 cards would be too narrow to read, so drop back to 2 at Tailwind's sm.
        breakpoint: 640,
        settings: {
          slidesToShow: Math.min(2, bestSeller.length),
          slidesToScroll: 1,
          infinite: bestSeller.length > 2,
          autoplay: bestSeller.length > 2,
          dots: true
        }
      },
      {
        breakpoint: 480, // Changed from 640 to 480 for better mobile targeting
        settings: {
          slidesToShow: Math.min(2, bestSeller.length), // Changed from 1 to 2
          slidesToScroll: 1,
          infinite: bestSeller.length > 2, // Updated from > 1 to > 2
          autoplay: bestSeller.length > 2, // Updated from > 1 to > 2
          dots: bestSeller.length > 2, // Updated from > 1 to > 2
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
      return bestSeller.length > 2;
    }
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      return bestSeller.length > 3;
    }
    return bestSeller.length > 4;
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
  }, [bestSeller.length]);

  if (loading || (isLoading && bestSeller.length === 0)) {
    return <ProductCarouselSkeleton />;
  }

  if (error) {
    return (
      <div className="my-16 md:my-24">
        <div className="py-4 text-center text-2xl md:text-3xl">
          <Title text1={"BEST"} text2={"SELLERS"} />
          <p className="text-[14px] md:text-[16px] text-gray-600 font-light px-4">
            From Nature to Your Shelf. Discover the Organic Skincare Products Everyone's Talking About.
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
        <Title text1={"OUR BEST"} text2={"SELLING"} />
        <Link
          to="/collection"
          className="text-xs sm:text-sm font-medium text-[#3b5327] underline underline-offset-4 hover:text-[#587a3b] flex-shrink-0 ml-4"
        >
          View All
        </Link>
      </div>

      {bestSeller.length === 0 ? (
        <div className="text-center text-gray-500 py-8 px-4">
          No best sellers available at the moment. Check back soon!
        </div>
      ) : showSlider ? (
        <div className="bestseller-slider relative px-2 sm:px-4">
          <Slider ref={sliderRef} {...sliderSettings}>
            {bestSeller.map((item) => (
              <div key={item._id || item.id} className="px-1 sm:px-2">
                <div className="mx-0.5 sm:mx-1.5 h-full">
                  <div className="h-full flex">
                    <ProductItem
                      id={item._id || item.id}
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

          {bestSeller.length > Math.min(4, bestSeller.length) && (
            <>
              <PrevArrow onClick={() => sliderRef.current?.slickPrev()} />
              <NextArrow onClick={() => sliderRef.current?.slickNext()} />
            </>
          )}
        </div>
      ) : (
        <div className={`grid ${getGridColumns()} gap-4 sm:gap-6 gap-y-8 px-4 sm:px-6`}>
          {bestSeller.map((item) => (
            <div key={item._id || item.id} className="flex justify-center">
              <ProductItem
                id={item._id || item.id}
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
          .bestseller-slider .slick-slide > div {
            height: 100%;
          }
          .bestseller-slider .slick-track {
            display: flex !important;
          }
          .bestseller-slider .slick-slide {
            height: inherit !important;
          }
          .bestseller-slider .slick-dots {
            position: static !important;
            margin-top: 0.75rem !important;
          }
          .bestseller-slider .slick-dots li {
            margin: 0 !important;
            width: auto !important;
            height: auto !important;
            display: inline-flex !important;
            align-items: center !important;
          }
          .bestseller-slider .slick-dots li button:before {
            display: none !important;
          }
          .bestseller-slider .slick-dots li button {
            padding: 0 !important;
            width: 7px !important;
            height: 7px !important;
            border-radius: 9999px !important;
            background-color: #d1d5db !important;
            transition: all 0.2s ease !important;
          }
          .bestseller-slider .slick-dots li.slick-active button {
            background-color: #587a3b !important;
            width: 16px !important;
            border-radius: 9999px !important;
          }
          /* Tight, balanced spacing for 2 items on mobile */
          @media (max-width: 640px) {
            .bestseller-slider .slick-slide {
              padding: 0 2px;
            }
            .bestseller-slider .slick-list {
              margin: 0 -2px;
            }
          }
        `}
      </style>
    </div>
  );
};

export default BestSeller;