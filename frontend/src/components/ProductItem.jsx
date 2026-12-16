import { useContext, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { useNavigate } from "react-router-dom";
import { FaStar, FaStarHalf, FaRegStar, FaShoppingCart } from 'react-icons/fa';
import { getOptimizedImageUrl } from "../utils/imageOptimizer";

const ProductItem = ({ id, slug, image, name, price, discount, rating, status = 'published', className = '', onClick }) => {
  const { currency, addToCart } = useContext(ShopContext);
  const [qty, setQty] = useState(1);
  const navigate = useNavigate();

  // Don't render if product is not published
  if (status !== 'published') {
    return null;
  }

  const numPrice = Number(price) || 0;
  const numDiscount = Number(discount);
  const hasDiscount = !isNaN(numDiscount) && numDiscount > 0 && numDiscount < numPrice;
  const actualPrice = hasDiscount ? numDiscount : numPrice;
  const discountPercentage = hasDiscount ? Math.round(((numPrice - numDiscount) / numPrice) * 100) : 0;

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
    }

    // Facebook Pixel: Track product view
    if (window.fbq) {
      window.fbq('track', 'ViewContent', {
        content_ids: [id],
        content_name: name,
        content_type: 'product',
        value: actualPrice,
        currency: 'PKR',
        content_category: 'Product',
        has_discount: hasDiscount,
        discount_percentage: discountPercentage > 0 ? discountPercentage : undefined
      });

      console.log('📊 Facebook Pixel: Product view tracked', {
        product: name,
        price: actualPrice,
        id: id
      });
    }

    // Navigate to product page
    navigate(`/product/${slug || id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDecrement = (e) => {
    e.stopPropagation();
    setQty((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = (e) => {
    e.stopPropagation();
    setQty((prev) => Math.min(99, prev + 1));
  };

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    addToCart(id, qty);
  };

  const renderRating = (ratingValue = 0) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= ratingValue) {
        stars.push(
          <span key={i} className="text-yellow-400">
            <FaStar size={12} />
          </span>
        );
      } else if (i - 0.5 <= ratingValue) {
        stars.push(
          <span key={i} className="text-yellow-400">
            <FaStarHalf size={12} />
          </span>
        );
      } else {
        stars.push(
          <span key={i} className="text-yellow-400">
            <FaRegStar size={12} />
          </span>
        );
      }
    }
    return stars;
  };

  return (
    <div onClick={handleClick} className={`group cursor-pointer text-gray-700 flex flex-col h-full w-full bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-[#B2C79E] hover:shadow-md transition-all duration-200 ${className}`}>
      {/* Fixed aspect ratio container with soft olive-50 backdrop */}
      <div className="relative overflow-hidden w-full aspect-square bg-[#F5F8F2] flex items-center justify-center">
        {hasDiscount && discountPercentage > 0 && (
          <div className="absolute right-2.5 top-2.5 z-10 bg-[#587a3b] px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white shadow-sm">
            Save {discountPercentage}%
          </div>
        )}
        <img
          className="w-full h-full object-contain mix-blend-multiply transition-transform duration-300 ease-in-out group-hover:scale-105"
          src={getOptimizedImageUrl(image, { width: 350, quality: 'auto' })}
          alt={name}
          width="300"
          height="300"
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "/images/fallback-image.jpg";
          }}
        />
      </div>

      <div className="flex flex-col flex-grow p-2.5 sm:p-4">
        {/* Title */}
        <h3 className="text-sm sm:text-base font-medium text-[#17220E] line-clamp-1 group-hover:text-[#587a3b] transition-colors leading-snug" title={name}>
          {name}
        </h3>

        {/* Rating directly below title */}
        <div className="mt-1.5 min-h-[18px] flex items-center">
          {rating > 0 ? (
            <div className="flex items-center gap-0.5">
              {renderRating(rating)}
              <span className="text-xs font-medium text-gray-500 ml-1">({rating.toFixed(1)})</span>
            </div>
          ) : (
            <span className="text-[11px] text-gray-400">100% Pure Organic</span>
          )}
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-2 mb-3 flex-wrap">
          <span className="text-base sm:text-lg font-bold text-[#17220E]">
            {currency} {actualPrice}
          </span>
          {hasDiscount && (
            <span className="text-xs sm:text-sm text-gray-400 line-through font-normal">
              {currency} {numPrice}
            </span>
          )}
        </div>

        {/* Vince-style Inline Quantity Counter + ADD TO CART button */}
        <div className="mt-auto flex items-center gap-1 sm:gap-1.5">
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between bg-[#F5F8F2] border border-[#E8EFE2] rounded-lg h-8 sm:h-9 px-0.5 sm:px-1 flex-shrink-0"
          >
            <button
              type="button"
              onClick={handleDecrement}
              aria-label={`Decrease quantity for ${name}`}
              className="w-5 sm:w-6 h-full flex items-center justify-center text-[#3b5327] hover:text-[#17220E] font-semibold text-xs sm:text-sm cursor-pointer select-none"
            >
              &minus;
            </button>
            <span className="w-4 sm:w-5 text-center text-xs font-semibold text-[#17220E] select-none">
              {qty}
            </span>
            <button
              type="button"
              onClick={handleIncrement}
              aria-label={`Increase quantity for ${name}`}
              className="w-5 sm:w-6 h-full flex items-center justify-center text-[#3b5327] hover:text-[#17220E] font-semibold text-xs sm:text-sm cursor-pointer select-none"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            title="Add to cart"
            className="flex-1 min-w-0 bg-[#587a3b] hover:bg-[#486530] active:bg-[#3b5327] text-white text-[11px] sm:text-xs font-semibold uppercase tracking-wider h-8 sm:h-9 px-2 rounded-lg transition-colors cursor-pointer shadow-sm whitespace-nowrap flex items-center justify-center gap-1.5"
            aria-label={`Add ${qty} ${name} to cart`}
          >
            {/*
              The icon always shows, so the control reads as "cart" at a glance even when the
              card is narrow. The label shortens instead of disappearing: narrow cards keep a
              word ("Add"), and only roomy ones spell out "Add to Cart".
            */}
            <FaShoppingCart size={13} className="flex-shrink-0" />
            <span className="lg:hidden">Add</span>
            <span className="hidden lg:inline">Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductItem;