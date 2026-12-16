/**
 * Apply blog-title-fixes-2026-12 (SERP title + description CTR pass) to the database.
 *
 *   node scripts/run-blog-title-fixes.mjs            # dry run: backup + before/after table, writes nothing
 *   node scripts/run-blog-title-fixes.mjs --apply    # backup + write changes
 *   node scripts/run-blog-title-fixes.mjs --restore backups/blogs-XXXX.json   # roll back
 *
 * Always writes a full JSON backup of every blog to backend/backups/ before doing anything.
 * After --apply, rebuild the frontend so the prerendered <title> tags pick the new values up.
 */
import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { Blog } from '../models/blogModel.js';
import { fixTitles, TITLE_FIXES, MAX_TITLE } from './blog-title-fixes-2026-12.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const RESTORE = args.includes('--restore') ? args[args.indexOf('--restore') + 1] : null;

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI not set (backend/.env)');
await mongoose.connect(`${process.env.MONGODB_URI}/e-commerce`);

const all = await Blog.find({}).lean();
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupDir = path.resolve(__dirname, '../backups');
await fs.mkdir(backupDir, { recursive: true });
const backupFile = path.join(backupDir, `blogs-${stamp}.json`);
await fs.writeFile(backupFile, JSON.stringify(all, null, 1));
console.log(`Backup of ${all.length} blogs -> ${backupFile}\n`);

if (RESTORE) {
  const docs = JSON.parse(await fs.readFile(path.resolve(RESTORE), 'utf8'));
  for (const d of docs) {
    const { _id, __v, ...rest } = d;
    await Blog.updateOne({ _id }, { $set: rest }, { timestamps: false });
  }
  console.log(`Restored ${docs.length} blogs from ${RESTORE}`);
  await mongoose.disconnect();
  process.exit(0);
}

const targets = all.filter(b => TITLE_FIXES[b.slug]);
const missing = Object.keys(TITLE_FIXES).filter(s => !all.some(b => b.slug === s));
if (missing.length) console.warn('Planned posts not found in DB:', missing, '\n');

// Collect every edit first. fixTitles throws on drift or on a guardrail breach, so nothing is
// written unless all 20 posts validate.
const planned = [];
for (const b of targets) {
  const result = fixTitles(b);            // throws if metaTitle drifted or a check fails
  planned.push({ blog: b, ...result });
}

let saved = 0;
for (const { blog, changes, log } of planned) {
  console.log(`${APPLY ? 'UPDATE' : 'would update'}  ${blog.slug}`);
  console.log(`  was:  ${blog.metaTitle}`);
  console.log(`  now:  ${changes.metaTitle}  (${changes.metaTitle.length}/${MAX_TITLE})`);
  if (changes.metaDescription) console.log(`  desc: ${changes.metaDescription}`);
  console.log(`  ${log.join('  |  ')}`);
  console.log(`  why:  ${TITLE_FIXES[blog.slug].why}\n`);

  if (APPLY) {
    const doc = await Blog.findById(blog._id);
    doc.set(changes);
    await doc.save();                      // runs pre-save hooks and bumps updatedAt
    saved++;
  }
}

const n = APPLY ? saved : planned.length;
console.log(`${APPLY ? `Updated ${n} posts.` : `Dry run OK for ${n} posts. Re-run with --apply to write.`}`);
if (APPLY) console.log('Next: rebuild the frontend (npm run build in frontend/) so prerendered <title> tags update.');
await mongoose.disconnect();
