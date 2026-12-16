import { Banner } from "../models/bannerModel.js";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import mongoose from "mongoose";

// Fields sent to the storefront for each featured product. Kept narrow on purpose: this payload
// is inlined into the prerendered homepage HTML, so it is page weight on every first visit.
const PROMO_PRODUCT_FIELDS = "name slug price discountprice image status";

const MAX_PROMO_PRODUCTS = 4;

/**
 * Promo copy fields that arrive as plain strings on multipart form bodies.
 */
const PROMO_TEXT_FIELDS = ["badge", "subtitle", "headingPrimary", "headingSecondary", "ctaText"];

/**
 * Multipart bodies carry everything as strings, so `products` arrives either as a JSON array
 * string, as repeated fields (which multer collapses into an array), or as one bare id.
 * Returns clean, de-duplicated ObjectId strings, or null when the field was not sent at all.
 */
export const parseProductIds = (raw) => {
  if (raw === undefined) return null;

  let list = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed === "" || trimmed === "[]") return [];
    try {
      const parsed = JSON.parse(trimmed);
      list = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      list = trimmed.split(",");           // "id1,id2" fallback
    }
  }
  if (!Array.isArray(list)) list = [list];

  const ids = [...new Set(list.map((v) => String(v).trim()).filter(Boolean))];
  const invalid = ids.filter((id) => !mongoose.Types.ObjectId.isValid(id));
  if (invalid.length) {
    const err = new Error(`Not valid product ids: ${invalid.join(", ")}`);
    err.statusCode = 400;
    throw err;
  }
  if (ids.length > MAX_PROMO_PRODUCTS) {
    const err = new Error(`A promo banner can feature at most ${MAX_PROMO_PRODUCTS} products (received ${ids.length}).`);
    err.statusCode = 400;
    throw err;
  }
  return ids;
};

/**
 * Applies placement, promo copy and featured products from a request body onto a banner document.
 * Used by both create and update so the two cannot drift apart.
 */
export const applyPromoFields = (banner, body) => {
  if (body.placement !== undefined) {
    const placement = String(body.placement).trim();
    if (!["hero", "promo"].includes(placement)) {
      const err = new Error(`placement must be "hero" or "promo" (received "${placement}").`);
      err.statusCode = 400;
      throw err;
    }
    banner.placement = placement;
  }

  for (const field of PROMO_TEXT_FIELDS) {
    if (body[field] !== undefined) banner[field] = body[field];
  }

  const productIds = parseProductIds(body.products);
  if (productIds !== null) banner.products = productIds;

  // A hero banner has no product strip, so drop any that were left behind by a placement switch.
  if (banner.placement === "hero" && banner.products?.length) banner.products = [];

  return banner;
};

// 🟩 Get all banners (for admin)
export const getAllBanners = async (req, res) => {
  try {
    const banners = await Banner.find()
      .populate("products", PROMO_PRODUCT_FIELDS)
      .sort({ order: 1, createdAt: -1 });
    res.json({
      success: true,
      count: banners.length,
      data: banners,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching banners",
      error: error.message,
    });
  }
};

// 🟩 Get active banners (for frontend)
export const getActiveBanners = async (req, res) => {
  try {
    // Products are populated server-side on purpose: this response is what prerender.mjs bakes
    // into the static homepage, so fetching them in the browser would leave crawlers and AI bots
    // looking at an empty product strip.
    const query = { isActive: true };
    if (req.query.placement) query.placement = req.query.placement;

    const banners = await Banner.find(query)
      .populate("products", PROMO_PRODUCT_FIELDS)
      .sort({ order: 1, createdAt: -1 });

    // Never advertise a product that has since been unpublished or deleted.
    const data = banners.map((b) => {
      const banner = b.toObject();
      banner.products = (banner.products || []).filter((p) => p && p.status === "published");
      return banner;
    });

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching active banners",
      error: error.message,
    });
  }
};

// 🟩 Get banner by ID
export const getBannerById = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id).populate("products", PROMO_PRODUCT_FIELDS);
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }
    res.json({
      success: true,
      data: banner,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching banner",
      error: error.message,
    });
  }
};

// 🟩 Create banner - Both desktop and mobile images required
export const createBanner = async (req, res) => {
  try {
    const {
      title = "",
      linkUrl,
      openInNewTab = false,
      isActive = true,
      order = 0,
    } = req.body;

    console.log('Request files:', req.files);
    console.log('Request body:', req.body);

    // Check for both desktop and mobile images
    if (!req.files || !req.files.desktopImage || !req.files.mobileImage) {
      return res.status(400).json({
        success: false,
        message: "Both desktop and mobile images are required",
        receivedFiles: req.files ? Object.keys(req.files) : 'No files'
      });
    }

    // Validate both images exist
    const desktopImage = req.files.desktopImage[0];
    const mobileImage = req.files.mobileImage[0];
    
    if (!desktopImage || !mobileImage) {
      return res.status(400).json({
        success: false,
        message: "Both desktop and mobile images must be provided"
      });
    }

    let desktopImageUrl = "";
    let desktopImagePublicId = "";
    let mobileImageUrl = "";
    let mobileImagePublicId = "";

    // Upload desktop image - NO TRANSFORMATIONS, keep original dimensions
    if (process.env.FILE_STORAGE === "local") {
      desktopImageUrl = `/uploads/${desktopImage.filename}`;
    } else {
      try {
        console.log('Uploading desktop image to Cloudinary...');
        // Upload without any transformations - keep original dimensions
        const desktopResult = await cloudinary.uploader.upload(desktopImage.path, {
          folder: "banners/desktop"
          // NO transformations - keep original size and dimensions
        });
        desktopImageUrl = desktopResult.secure_url;
        desktopImagePublicId = desktopResult.public_id;
        fs.unlinkSync(desktopImage.path);
        console.log('Desktop image uploaded:', desktopResult.secure_url);
      } catch (error) {
        console.error('Desktop upload error:', error);
        throw new Error(`Desktop image upload failed: ${error.message}`);
      }
    }

    // Upload mobile image - NO TRANSFORMATIONS, keep original dimensions
    if (process.env.FILE_STORAGE === "local") {
      mobileImageUrl = `/uploads/${mobileImage.filename}`;
    } else {
      try {
        console.log('Uploading mobile image to Cloudinary...');
        // Upload without any transformations - keep original dimensions
        const mobileResult = await cloudinary.uploader.upload(mobileImage.path, {
          folder: "banners/mobile"
          // NO transformations - keep original size and dimensions
        });
        mobileImageUrl = mobileResult.secure_url;
        mobileImagePublicId = mobileResult.public_id;
        fs.unlinkSync(mobileImage.path);
        console.log('Mobile image uploaded:', mobileResult.secure_url);
      } catch (error) {
        console.error('Mobile upload error:', error);
        throw new Error(`Mobile image upload failed: ${error.message}`);
      }
    }

    const banner = new Banner({
      title,
      desktopImageUrl,
      desktopImagePublicId,
      mobileImageUrl,
      mobileImagePublicId,
      linkUrl: linkUrl || "",
      openInNewTab,
      isActive,
      order,
    });

    applyPromoFields(banner, req.body);   // placement, promo copy, featured products

    await banner.save();
    await banner.populate("products", PROMO_PRODUCT_FIELDS);

    res.status(201).json({
      success: true,
      message: "Banner created successfully with both images",
      data: banner,
    });
  } catch (error) {
    console.error('❌ Error creating banner:', error);
    
    // Clean up uploaded files if they exist
    if (req.files) {
      Object.values(req.files).flat().forEach(file => {
        if (fs.existsSync(file.path)) {
          try {
            fs.unlinkSync(file.path);
          } catch (cleanupError) {
            console.error('Error cleaning up file:', cleanupError);
          }
        }
      });
    }
    
    // Bad product ids, more than 4 products or an unknown placement are the caller's mistake.
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Error creating banner",
      error: error.message,
    });
  }
};

// 🟩 Update banner - Can update individual images or both
export const updateBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }

    const {
      title,
      linkUrl,
      openInNewTab,
      isActive,
      order,
    } = req.body;

    if (title !== undefined) banner.title = title;
    if (linkUrl !== undefined) banner.linkUrl = linkUrl;
    if (openInNewTab !== undefined) banner.openInNewTab = openInNewTab;
    if (isActive !== undefined) banner.isActive = isActive;
    if (order !== undefined) banner.order = order;

    applyPromoFields(banner, req.body);   // placement, promo copy, featured products

    // Update desktop image if provided
    if (req.files && req.files.desktopImage) {
      const desktopImage = req.files.desktopImage[0];
      
      // Delete old desktop image if exists
      if (banner.desktopImagePublicId && process.env.FILE_STORAGE !== "local") {
        await cloudinary.uploader.destroy(banner.desktopImagePublicId);
      }

      if (process.env.FILE_STORAGE === "local") {
        banner.desktopImageUrl = `/uploads/${desktopImage.filename}`;
      } else {
        // Upload new desktop image without transformations
        const desktopResult = await cloudinary.uploader.upload(desktopImage.path, {
          folder: "banners/desktop"
          // NO transformations - keep original dimensions
        });
        banner.desktopImageUrl = desktopResult.secure_url;
        banner.desktopImagePublicId = desktopResult.public_id;
        fs.unlinkSync(desktopImage.path);
      }
    }

    // Update mobile image if provided
    if (req.files && req.files.mobileImage) {
      const mobileImage = req.files.mobileImage[0];
      
      // Delete old mobile image if exists
      if (banner.mobileImagePublicId && process.env.FILE_STORAGE !== "local") {
        await cloudinary.uploader.destroy(banner.mobileImagePublicId);
      }

      if (process.env.FILE_STORAGE === "local") {
        banner.mobileImageUrl = `/uploads/${mobileImage.filename}`;
      } else {
        // Upload new mobile image without transformations
        const mobileResult = await cloudinary.uploader.upload(mobileImage.path, {
          folder: "banners/mobile"
          // NO transformations - keep original dimensions
        });
        banner.mobileImageUrl = mobileResult.secure_url;
        banner.mobileImagePublicId = mobileResult.public_id;
        fs.unlinkSync(mobileImage.path);
      }
    }

    await banner.save();
    await banner.populate("products", PROMO_PRODUCT_FIELDS);

    res.json({
      success: true,
      message: "Banner updated successfully",
      data: banner,
    });
  } catch (error) {
    console.error('❌ Error updating banner:', error);
    
    // Clean up uploaded files if they exist
    if (req.files) {
      Object.values(req.files).flat().forEach(file => {
        if (fs.existsSync(file.path)) {
          try {
            fs.unlinkSync(file.path);
          } catch (cleanupError) {
            console.error('Error cleaning up file:', cleanupError);
          }
        }
      });
    }
    
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Error updating banner",
      error: error.message,
    });
  }
};

// 🟩 Delete banner
export const deleteBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: "Banner not found",
      });
    }

    // Delete images from Cloudinary if using cloud storage
    if (process.env.FILE_STORAGE !== "local") {
      if (banner.desktopImagePublicId) {
        await cloudinary.uploader.destroy(banner.desktopImagePublicId);
      }
      if (banner.mobileImagePublicId) {
        await cloudinary.uploader.destroy(banner.mobileImagePublicId);
      }
    }

    await Banner.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Banner deleted successfully",
    });
  } catch (error) {
    console.error('❌ Error deleting banner:', error);
    res.status(500).json({
      success: false,
      message: "Error deleting banner",
      error: error.message,
    });
  }
};

// 🟩 Update banner order
export const updateBannerOrder = async (req, res) => {
  try {
    const { banners } = req.body; // array of { id, order }

    await Promise.all(
      banners.map((b) =>
        Banner.findByIdAndUpdate(b.id, { order: b.order }, { new: true })
      )
    );

    res.json({
      success: true,
      message: "Banner order updated successfully",
    });
  } catch (error) {
    console.error('❌ Error updating banner order:', error);
    res.status(500).json({
      success: false,
      message: "Error updating banner order",
      error: error.message,
    });
  }
};