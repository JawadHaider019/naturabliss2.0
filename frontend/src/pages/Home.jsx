import { lazy } from "react"
import Hero from "../components/Hero"
import ShopByCategory from "../components/ShopByCategory"
import LazySection from "../components/LazySection"
import ScrollToTop from "../components/ScrollToTop"
import WhatsApp from "../components/WhatsApp"
import SEO from "../components/SEO"
import {
  ProductCarouselSkeleton,
  PromoBannerSkeleton,
  FaqSkeleton,
  TestimonialSkeleton,
  PolicySkeleton,
} from "../components/SectionSkeleton"

// Below-the-fold sections: separate chunks, rendered only when scrolled near
const LatestCollection = lazy(() => import("../components/LatestCollection"))
const BestSeller = lazy(() => import("../components/BestSeller"))
const PromoBanners = lazy(() => import("../components/PromoBanners"))
// const WhyChooseUs = lazy(() => import("../components/WhyChooseUs"))
const FAQ = lazy(() => import("../components/FAQ"))
const Testimonial = lazy(() => import("../components/Testimonial"))
const OurPolicy = lazy(() => import("../components/OurPolicy"))

const Home = () => {
  return (
    <div>
      <SEO
        title="Natura Bliss | Cold-Pressed Oils & Herbal Skincare in Pakistan"
        description="Cold-pressed oils, handmade soaps and herbal hair & skin care made in Talagang, Pakistan. No parabens, sulfates or mineral oil. Cash on delivery nationwide."
        canonical="https://naturabliss.pk/"
      />
      <Hero />
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-1 text-center">
        <h1 className="prata-regular text-2xl sm:text-3xl md:text-4xl text-[#17220E] tracking-tight">
          Pure Cold-Pressed Oils &amp; Herbal Skincare in Pakistan
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-gray-600 max-w-2xl mx-auto">
          Small-batch oils, handmade soaps &amp; sulfate-free care from Talagang, Punjab. No parabens, sulfates or mineral oil &bull; Cash on Delivery nationwide.
        </p>
      </section>
      <ShopByCategory />
      <LazySection minHeight={480} fallback={<ProductCarouselSkeleton />}><LatestCollection /></LazySection>
      <LazySection minHeight={480} fallback={<ProductCarouselSkeleton />}><BestSeller /></LazySection>
      {/*
        Category banners, managed in the admin (Banners → placement "Category banner"): image,
        copy, CTA and up to 4 chosen products each. Deactivating them all hides this section.
      */}
      <LazySection minHeight={520} fallback={<PromoBannerSkeleton />}>
        <PromoBanners />
      </LazySection>
      {/* <LazySection minHeight={480}><WhyChooseUs /></LazySection> */}
      <LazySection minHeight={420} fallback={<FaqSkeleton />}><FAQ /></LazySection>
      <LazySection minHeight={380} fallback={<TestimonialSkeleton />}><Testimonial /></LazySection>
      <LazySection minHeight={220} fallback={<PolicySkeleton />}><OurPolicy /></LazySection>
      <WhatsApp />
      <ScrollToTop />
    </div>
  )
}

export default Home
