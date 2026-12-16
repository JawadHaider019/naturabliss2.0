/**
 * Insert ONE blog post from scripts/data into the database.
 *
 *   node scripts/seed-one-blog.mjs <slug>            # dry run: report only, writes nothing
 *   node scripts/seed-one-blog.mjs <slug> --apply    # insert it
 *
 * Why this exists instead of just running seedSeoBlogs.js:
 *
 * seedSeoBlogs.js $sets EVERY blog from its seed file. Those files still hold the pre-audit
 * content from before blog-fixes-2026-11.mjs and blog-title-fixes-2026-12.mjs ran, so running it
 * against a live database silently reverts, for the 20 existing posts:
 *   - the SERP titles and descriptions (back to the versions with the brand suffix)
 *   - the "Quick answer" blocks that answer engines read
 *   - the "Related guides" internal-link blocks
 *   - the corrected citations, and the removal of banned claim wording
 *
 * This script refuses to touch a post that already exists, so publishing a new post cannot
 * regress an edited one. To deliberately overwrite, edit that post's seed file and use the
 * targeted fix-script pattern (see run-blog-title-fixes.mjs), which backs up first.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { Blog } from '../models/blogModel.js';
import { SEO_BLOGS } from './seedSeoBlogs.js';

const args = process.argv.slice(2);
const APPLY = args.includes('--apply');
const slug = args.find((a) => !a.startsWith('--'));

if (!slug) {
  console.error('Usage: node scripts/seed-one-blog.mjs <slug> [--apply]');
  process.exit(1);
}

const post = SEO_BLOGS.find((b) => b.slug === slug);
if (!post) {
  console.error(`No seed file exports a blog with slug "${slug}".`);
  console.error(`Known slugs:\n  ${SEO_BLOGS.map((b) => b.slug).join('\n  ')}`);
  process.exit(1);
}

if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI not set (backend/.env)');
await mongoose.connect(`${process.env.MONGODB_URI}/e-commerce`);

const existing = await Blog.findOne({ slug }).lean();
if (existing) {
  console.error(
    `Refusing to write: "${slug}" is already in the database.\n` +
    `This script only inserts new posts, so it cannot revert edits made since seeding.`
  );
  await mongoose.disconnect();
  process.exit(1);
}

// Validate before announcing anything, so a dry run catches schema problems too.
const doc = new Blog(post);
await doc.validate();

const words = post.content.split(/\s+/).length;
console.log(`${APPLY ? 'INSERT' : 'would insert'}  ${slug}`);
console.log(`  title : ${post.title}`);
console.log(`  meta  : ${post.metaTitle} (${post.metaTitle.length} chars)`);
console.log(`  image : ${post.imageUrl}`);
console.log(`  words : ${words}`);
console.log(`  status: ${post.status}`);

if (APPLY) {
  await doc.save();
  console.log(`\nInserted. Rebuild the frontend so /blog/${slug} is prerendered.`);
} else {
  console.log('\nDry run. Re-run with --apply to insert.');
}

await mongoose.disconnect();
