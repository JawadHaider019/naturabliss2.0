/**
 * Create the two homepage category banners as real, editable records.
 *
 *   node scripts/create-category-banners.mjs            # dry run: report only, writes nothing
 *   node scripts/create-category-banners.mjs --apply    # insert them
 *
 * These replicate the two sections hardcoded in frontend/src/pages/Home.jsx ("Skincare
 * Essentials" and "Hair Care Remedies"), which were never database records and so never appeared
 * in the admin. Once both exist, PromoBanners renders these instead of the hardcoded fallback,
 * and all the copy, images and product choices become editable from Content → Banners.
 *
 * Inserts only. It refuses to run if any category banner already exists, so it can never
 * overwrite one you have since edited in the admin.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { Banner } from '../models/bannerModel.js';
import productModel from '../models/productModel.js';

const APPLY = process.argv.includes('--apply');

// Hosted on Cloudinary, the same place the admin uploads to. These started as local files under
// frontend/public/banners, but a root-relative path resolves against whichever origin asks, so
// the admin (a different origin) 404'd on them. Desktop and mobile share one image, as the
// hardcoded sections did: the art already has copy space on the left.
const BANNERS = [
  {
    placement: 'promo',
    order: 10,
    isActive: true,
    title: 'Glow Naturally, Every Day.',
    badge: 'Skincare Ritual',
    subtitle: 'Pure botanical cleansers, brightening creams, and handmade herbal soaps crafted without harsh chemicals.',
    headingPrimary: 'SKINCARE',
    headingSecondary: 'ESSENTIALS',
    ctaText: 'Shop Skincare',
    linkUrl: '/collection/glutathione-skincare',
    desktopImageUrl: 'https://res.cloudinary.com/dymvz3pmd/image/upload/v1797447657/banners/promo/xz70sju4pqaxjzxs2lyg.jpg',
    mobileImageUrl: 'https://res.cloudinary.com/dymvz3pmd/image/upload/v1797447657/banners/promo/xz70sju4pqaxjzxs2lyg.jpg',
    productSlugs: ['gluta-wash', 'gluta-shine-cream', 'gluta-fair-night-cream', 'gluta-care-lotion'],
  },
  {
    placement: 'promo',
    order: 11,
    isActive: true,
    title: 'Stronger Roots, Glossy Hair.',
    badge: 'Hair Care Ritual',
    subtitle: 'Cold-pressed rosemary, kalonji, and herbal hair therapies formulated to nourish your scalp and reduce hair fall.',
    headingPrimary: 'HAIR CARE',
    headingSecondary: 'REMEDIES',
    ctaText: 'Shop Hair Care',
    linkUrl: '/collection/hair-fall-oils',
    desktopImageUrl: 'https://res.cloudinary.com/dymvz3pmd/image/upload/v1797447658/banners/promo/ghsuzponrkmlb3thm2j9.jpg',
    mobileImageUrl: 'https://res.cloudinary.com/dymvz3pmd/image/upload/v1797447658/banners/promo/ghsuzponrkmlb3thm2j9.jpg',
    // The same four the old category match produced, in the same order.
    productSlugs: ['herbal-shampoo', 'onion-hair-oil', 'kre-bio-shampoo-conditioner', '804-hairoil-serum'],
  },
];

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI not set (backend/.env)');
await mongoose.connect(`${process.env.MONGODB_URI}/e-commerce`);

const already = await Banner.countDocuments({ placement: 'promo' });
if (already > 0) {
  console.error(
    `Refusing to write: ${already} category banner(s) already exist.\n` +
    `Edit them in the admin instead, so this script cannot overwrite your changes.`
  );
  await mongoose.disconnect();
  process.exit(1);
}

// Resolve slugs to ids here rather than hardcoding ObjectIds, so the script stays correct if the
// catalogue is ever reseeded.
const prepared = [];
for (const { productSlugs, ...fields } of BANNERS) {
  const products = await productModel.find({ slug: { $in: productSlugs } }, 'slug name status').lean();
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  const missing = productSlugs.filter((s) => !bySlug.has(s));
  if (missing.length) throw new Error(`[${fields.title}] products not found: ${missing.join(', ')}`);

  const unpublished = productSlugs.filter((s) => bySlug.get(s).status !== 'published');
  if (unpublished.length) console.warn(`  ! not published, will be hidden on the site: ${unpublished.join(', ')}`);

  // Keep the author's order, not MongoDB's.
  const doc = new Banner({ ...fields, products: productSlugs.map((s) => bySlug.get(s)._id) });
  await doc.validate();

  prepared.push({ doc, names: productSlugs.map((s) => bySlug.get(s).name) });
}

for (const { doc, names } of prepared) {
  console.log(`${APPLY ? 'INSERT' : 'would insert'}  ${doc.title}`);
  console.log(`  badge    : ${doc.badge}`);
  console.log(`  heading  : ${doc.headingPrimary} ${doc.headingSecondary}`);
  console.log(`  button   : "${doc.ctaText}" -> ${doc.linkUrl}`);
  console.log(`  image    : ${doc.desktopImageUrl}`);
  console.log(`  products : ${names.join(', ')}`);
  if (APPLY) await doc.save();
  console.log('');
}

console.log(
  APPLY
    ? `Inserted ${prepared.length} category banners. They now replace the hardcoded sections.\nNext: rebuild the frontend so the homepage and its crawlable product links update.`
    : `Dry run OK for ${prepared.length} banners. Re-run with --apply to insert.`
);

await mongoose.disconnect();
