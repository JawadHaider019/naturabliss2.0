/**
 * Renumber banner `order` from 0 within each placement.
 *
 *   node scripts/normalize-banner-order.mjs            # dry run
 *   node scripts/normalize-banner-order.mjs --apply
 *
 * Hero and category banners are ordered independently in the admin, so each list should start at
 * 0. Existing records had gaps (heroes at 0 and 2) and the category banners were parked at 10/11
 * to sit after them, which is no longer meaningful now the lists are separate.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { Banner } from '../models/bannerModel.js';

const APPLY = process.argv.includes('--apply');
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI not set (backend/.env)');
await mongoose.connect(`${process.env.MONGODB_URI}/e-commerce`);

let changed = 0;
for (const placement of ['hero', 'promo']) {
  const group = await Banner.find({ placement: placement === 'hero' ? { $ne: 'promo' } : 'promo' })
    .sort({ order: 1, createdAt: 1 });

  console.log(`${placement === 'hero' ? 'Hero slider' : 'Category banners'} (${group.length}):`);
  for (const [i, b] of group.entries()) {
    const label = b.title || '(untitled)';
    if (b.order === i) { console.log(`  ok    ${i}  ${label}`); continue; }
    console.log(`  ${APPLY ? 'set  ' : 'would'} ${b.order} -> ${i}  ${label}`);
    if (APPLY) { b.order = i; await b.save(); }
    changed++;
  }
}

console.log(changed === 0 ? '\nAlready normalised.' : APPLY ? `\nRenumbered ${changed}.` : `\nDry run: ${changed} would change.`);
await mongoose.disconnect();
