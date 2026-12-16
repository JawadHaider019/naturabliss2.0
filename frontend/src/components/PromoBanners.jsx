import { useEffect, useState } from "react";
import axios from "axios";
import PromoCategoryShowcase from "./PromoCategoryShowcase";
import { getPreloadedData } from "../utils/preloadedData";

/**
 * Admin-managed promotional banners (Banner documents with placement: "promo").
 *
 * Each one renders as a banner image with copy and a CTA, plus up to 4 products chosen in the
 * admin. The products come back already populated from /api/banners/active, and prerender.mjs
 * embeds the same payload in the static homepage, so the product links are in the HTML that
 * crawlers and AI bots read rather than appearing only after hydration.
 *
 * If no category banner is active, the section simply does not render.
 */

const normalize = (list) =>
  (Array.isArray(list) ? list : [])
    .filter((b) => b && b.placement === "promo" && b.desktopImageUrl)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

const getPreloadedPromos = () => {
  const banners = getPreloadedData()?.promoBanners ?? getPreloadedData()?.banners;
  const promos = normalize(banners);
  return promos.length > 0 ? promos : null;
};

const bannerKey = (list) =>
  list.map((b) => `${b._id}|${b.desktopImageUrl}|${(b.products || []).map((p) => p?._id).join("~")}`).join(",");

const PromoBanners = () => {
  // Start from the prerendered payload so the first paint matches the static HTML exactly.
  const preloaded = getPreloadedPromos();
  const [banners, setBanners] = useState(() => preloaded || []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const api = axios.create({ baseURL: import.meta.env.VITE_BACKEND_URL, timeout: 4000 });
        const res = await api.get("/api/banners/active?placement=promo");
        const next = normalize(res?.data?.data);
        if (cancelled) return;

        // Same banners the page was prerendered with: swapping would only cause a reflow.
        if (preloaded && bannerKey(preloaded) === bannerKey(next)) return;
        setBanners(next);
      } catch {
        // Keep whatever was prerendered; if that was nothing, the section stays hidden.
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (banners.length === 0) return null;

  return (
    <>
      {banners.map((banner, i) => (
        <PromoCategoryShowcase
          key={banner._id}
          badge={banner.badge}
          bannerTitle={banner.title}
          bannerSubtitle={banner.subtitle}
          bannerImage={banner.desktopImageUrl}
          bannerImageMobile={banner.mobileImageUrl}
          title1={banner.headingPrimary}
          title2={banner.headingSecondary}
          ctaText={banner.ctaText || "Shop Collection"}
          ctaLink={banner.linkUrl || "/collection"}
          products={banner.products}
          priority={i === 0}
        />
      ))}
    </>
  );
};

export default PromoBanners;
