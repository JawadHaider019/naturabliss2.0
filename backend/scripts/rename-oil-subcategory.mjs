/**
 * Rename the "Hair Oils" subcategory of Cold Pressed Oils back to "Pure Oils".
 *
 *   node scripts/rename-oil-subcategory.mjs            # dry run
 *   node scripts/rename-oil-subcategory.mjs --apply
 *
 * Cold Pressed Oils sat beside a separate top-level "Hair Oil" category, so a "Hair Oils"
 * subcategory under it read as a duplicate of that category in the navbar. Only the label
 * changes: the subcategory keeps its _id, so no product document is touched and the four
 * cold-pressed hair oils stay inside Cold Pressed Oils. Skin Oils and Cooking Oils are left
 * exactly as they are.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import categoryModel from '../models/categoryModel.js';
import productModel from '../models/productModel.js';

const APPLY = process.argv.includes('--apply');
const CATEGORY = 'Cold Pressed Oils';
const FROM = 'Hair Oils';
const TO = 'Pure Oils';

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI not set (backend/.env)');
await mongoose.connect(`${process.env.MONGODB_URI}/e-commerce`);

const category = await categoryModel.findOne({ name: CATEGORY });
if (!category) throw new Error(`Category "${CATEGORY}" not found`);

const sub = category.subcategories.find((s) => s.name === FROM);
if (!sub) {
  const names = category.subcategories.map((s) => s.name).join(', ');
  throw new Error(`No "${FROM}" subcategory under ${CATEGORY}. Current: ${names || '(none)'}`);
}
if (category.subcategories.some((s) => s.name === TO)) {
  throw new Error(`"${TO}" already exists under ${CATEGORY}; renaming would create a duplicate.`);
}

const affected = await productModel
  .find({ category: category._id, subcategory: sub._id })
  .select('name')
  .lean();

console.log(`${CATEGORY}: "${FROM}" -> "${TO}"  (id ${sub._id}, unchanged)`);
console.log(`Subcategories after: ${category.subcategories.map((s) => (s.name === FROM ? TO : s.name)).join(', ')}`);
console.log(`Products keeping this subcategory (${affected.length}): ${affected.map((p) => p.name).join(', ')}`);

if (APPLY) {
  sub.name = TO;
  await category.save();
  const check = await categoryModel.findById(category._id).lean();
  console.log(`\nAPPLIED. Now: ${check.subcategories.map((s) => s.name).join(', ')}`);
} else {
  console.log('\nDry run. Re-run with --apply to write.');
}

await mongoose.disconnect();
