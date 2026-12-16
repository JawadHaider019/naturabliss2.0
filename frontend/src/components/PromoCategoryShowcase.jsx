import { useContext, useMemo } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import ProductItem from "./ProductItem";
import DraggableRow from "./DraggableRow";
import Title from "./Title";

const PromoCategoryShowcase = ({
  badge,
  title1,
  title2,
  bannerTitle,
  bannerSubtitle,
  bannerImage,
  bannerImageMobile,
  ctaText = "Shop Collection",
  ctaLink = "/collection",
  categoryMatches = [],
  limit = 4,
  // Products chosen in the admin for this banner. When provided, they are shown in the order the
  // admin arranged them and no category matching happens. Falling back to categoryMatches keeps
  // the two hardcoded showcases on the homepage working unchanged.
  products: featuredProducts,
  priority = false,
}) => {
  const { products } = useContext(ShopContext);

  const matchedProducts = useMemo(() => {
    if (Array.isArray(featuredProducts) && featuredProducts.length > 0) {
      return featuredProducts
        .filter((item) => item && (!item.status || item.status === "published"))
        .slice(0, limit);
    }

    if (!products || products.length === 0) return [];
    const normalizedMatches = categoryMatches.map((m) => String(m).toLowerCase().trim());

    return products
      .filter((item) => {
        if (item.status && item.status !== "published") return false;
        const catId = String(typeof item.category === "object" ? item.category?._id : item.category || "").toLowerCase();
        const catName = String(typeof item.category === "object" ? item.category?.name : item.category || "").toLowerCase();
        return normalizedMatches.includes(catId) || normalizedMatches.includes(catName);
      })
      .slice(0, limit);
  }, [featuredProducts, products, categoryMatches, limit]);

  return (
    <section className="my-10 md:my-14 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
      {/* Promotional Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-[#E8EFE2] bg-[#EDF3E7] min-h-[240px] sm:min-h-[320px] lg:min-h-[380px] flex items-center shadow-xs">
        <picture>
          {bannerImageMobile && <source media="(max-width: 639px)" srcSet={bannerImageMobile} />}
          <img
            src={bannerImage}
            alt={bannerTitle || badge || "Natura Bliss promotion"}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={priority ? "high" : undefined}
            className="absolute inset-0 w-full h-full object-cover object-right"
          />
        </picture>
        {/* Soft left-side readability gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#EDF3E7]/95 via-[#EDF3E7]/80 sm:via-[#EDF3E7]/55 to-transparent" />

        <div className="relative z-10 w-full sm:w-3/5 lg:w-1/2 p-6 sm:p-10 lg:p-14">
          {badge && (
            <span className="inline-block rounded-full bg-white/90 border border-[#D2DEC5] px-3.5 py-1 text-[10px] sm:text-xs font-semibold uppercase tracking-widest text-[#3b5327] mb-3">
              {badge}
            </span>
          )}
          <h2 className="prata-regular text-2xl sm:text-4xl lg:text-5xl text-[#17220E] leading-tight">
            {bannerTitle}
          </h2>
          <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm lg:text-base text-[#3b5327] max-w-md leading-relaxed">
            {bannerSubtitle}
          </p>
          <div className="mt-5 sm:mt-6">
            <Link
              to={ctaLink}
              className="inline-flex items-center justify-center rounded-xl bg-[#587a3b] hover:bg-[#486530] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider px-6 py-3 shadow-sm transition-colors"
            >
              {ctaText}
            </Link>
          </div>
        </div>
      </div>

      {/* Related Category Products Below Banner */}
      {matchedProducts.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-5">
            <Title text1={title1 || "FEATURED"} text2={title2 || "PRODUCTS"} />
            <Link
              to={ctaLink}
              className="text-xs sm:text-sm font-semibold text-[#587a3b] hover:text-[#3b5327] transition-colors"
            >
              View All →
            </Link>
          </div>

          {/*
            One row at every width: never wraps, scrolls on touch, drags with the mouse.
            Card widths decide how many are visible: ~2.3 on phones, 3 on tablets, 4 from lg.
            With 4 products the desktop row fits exactly, so there is nothing to drag there.
            The negative margin lets cards bleed to the screen edge so the row reads as scrollable.
          */}
          <DraggableRow className="-mx-4 px-4 pb-2 sm:mx-0 sm:px-0">
            {matchedProducts.map((item) => (
              <div
                key={item._id}
                className="shrink-0 basis-[44%] min-[420px]:basis-[38%] sm:basis-[31.5%] lg:basis-[23.5%]"
              >
                <ProductItem
                  id={item._id}
                  slug={item.slug}
                  image={item.image?.[0]}
                  name={item.name}
                  price={item.price}
                  discount={item.discountprice}
                  rating={item.rating || 0}
                  status={item.status}
                />
              </div>
            ))}
          </DraggableRow>
        </div>
      )}
    </section>
  );
};

export default PromoCategoryShowcase;
