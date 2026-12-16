import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    desktopImageUrl: {
      type: String,
      required: true,
    },
    desktopImagePublicId: {
      type: String,
      default: "",
    },
    mobileImageUrl: {
      type: String,
      required: true,
    },
    mobileImagePublicId: {
      type: String,
      default: "",
    },
    linkUrl: {
      type: String,
      trim: true,
      default: "",
    },
    openInNewTab: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },

    // ── Placement ────────────────────────────────────────────────────────────────────────────
    // "hero"  the top carousel on the homepage (image + link only, as before)
    // "promo" a promotional section lower down: image, copy, CTA and up to 4 chosen products
    // Existing banners default to "hero", so nothing changes for them.
    placement: {
      type: String,
      enum: ["hero", "promo"],
      default: "hero",
      index: true,
    },

    // ── Promo-only fields (ignored when placement is "hero") ──────────────────────────────────
    // `title` above is reused as the promo headline.
    badge: { type: String, trim: true, maxlength: 60, default: "" },
    subtitle: { type: String, trim: true, maxlength: 300, default: "" },
    headingPrimary: { type: String, trim: true, maxlength: 40, default: "" },
    headingSecondary: { type: String, trim: true, maxlength: 40, default: "" },
    ctaText: { type: String, trim: true, maxlength: 40, default: "Shop Collection" },

    // Up to 4 products shown beneath the promo banner. These render as real links with the
    // product name as anchor text, so the homepage passes link equity to them; an image-only
    // banner passes none. Order is the display order.
    products: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "product" }],
      default: [],
      validate: {
        validator: (v) => !v || v.length <= 4,
        message: "A promo banner can feature at most 4 products.",
      },
    },
  },
  { timestamps: true }
);

// Active banners are always read by placement + order.
bannerSchema.index({ isActive: 1, placement: 1, order: 1 });

export const Banner = mongoose.model("Banner", bannerSchema);