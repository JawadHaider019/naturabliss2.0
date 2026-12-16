/**
 * Upload the two category banner images to Cloudinary and point the banners at the hosted URLs.
 *
 *   node scripts/upload-category-banner-images.mjs            # dry run
 *   node scripts/upload-category-banner-images.mjs --apply    # upload + update the banners
 *
 * Why: create-category-banners.mjs stored root-relative paths ("/banners/promo-skincare.jpg").
 * Those resolve against whatever origin is asking, so they work on the storefront but break in
 * the admin, which runs on a different origin and 404s. Every other banner image is a Cloudinary
 * URL, uploaded through the admin, so this brings these two in line.
 *
 * Only touches banners whose image URL is still root-relative, so re-running after someone has
 * uploaded a replacement through the admin does nothing.
 */
import 'dotenv/config';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import { Banner } from '../models/bannerModel.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APPLY = process.argv.includes('--apply');

const PUBLIC_DIR = path.resolve(__dirname, '../../frontend/public');

for (const k of ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_SECRET_KEY']) {
  if (!process.env[k]) throw new Error(`${k} not set (backend/.env)`);
}
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_SECRET_KEY,
});

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI not set (backend/.env)');
await mongoose.connect(`${process.env.MONGODB_URI}/e-commerce`);

const banners = await Banner.find({ placement: 'promo' });
if (banners.length === 0) {
  console.error('No category banners found. Run create-category-banners.mjs first.');
  await mongoose.disconnect();
  process.exit(1);
}

let changed = 0;
for (const banner of banners) {
  // A hosted URL is already absolute; only local paths need uploading.
  const needs = ['desktopImageUrl', 'mobileImageUrl'].filter((f) => (banner[f] || '').startsWith('/'));
  if (needs.length === 0) {
    console.log(`SKIP  "${banner.title}" — images are already hosted`);
    continue;
  }

  console.log(`${APPLY ? 'UPLOAD' : 'would upload'}  "${banner.title}"`);

  // Desktop and mobile usually point at the same file; upload it once and reuse the result.
  const uploaded = new Map();
  for (const field of needs) {
    const rel = banner[field];
    const file = path.join(PUBLIC_DIR, rel.replace(/^\//, ''));
    if (!fs.existsSync(file)) throw new Error(`[${banner.title}] file not found: ${file}`);

    if (!uploaded.has(rel)) {
      if (APPLY) {
        const res = await cloudinary.uploader.upload(file, { folder: 'banners/promo' });
        uploaded.set(rel, { url: res.secure_url, id: res.public_id });
      } else {
        uploaded.set(rel, { url: `(cloudinary url for ${rel})`, id: '' });
      }
    }

    const { url, id } = uploaded.get(rel);
    console.log(`  ${field}: ${rel}  ->  ${url}`);
    if (APPLY) {
      banner[field] = url;
      banner[field.replace('Url', 'PublicId')] = id;
    }
  }

  if (APPLY) await banner.save();
  changed++;
}

console.log(
  changed === 0
    ? '\nNothing to do.'
    : APPLY
      ? `\nUpdated ${changed} banner(s). Images now load in the admin and the storefront.\nNext: rebuild the frontend.`
      : `\nDry run OK for ${changed} banner(s). Re-run with --apply.`
);

await mongoose.disconnect();
