import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { blog1 } from './data/blog1_rosemary.js';
import { blog2 } from './data/blog2_melasma.js';
import { blog3 } from './data/blog3_rice_soap.js';
import { blog4 } from './data/blog4_dark_knuckles.js';
import { blog5 } from './data/blog5_almond_oil.js';
import { blog6 } from './data/blog6_hard_water.js';
import { blog7 } from './data/blog7_neem_soap.js';
import { blog8 } from './data/blog8_castor_oil.js';
import { blog9 } from './data/blog9_pcos_hair.js';
import { blog10 } from './data/blog10_keratin_repair.js';
import { blog11 } from './data/blog11_charcoal_smog.js';
import { blog12 } from './data/blog12_male_hair_beard.js';
import { blog13 } from './data/blog13_acne_scars_bridal.js';
import { blog14 } from './data/blog14_postpartum_hair.js';
import { blog15 } from './data/blog15_cracked_heels.js';
import { blog16 } from './data/blog16_dandruff_folliculitis.js';
import { blog17 } from './data/blog17_premature_greying.js';
import { blog18 } from './data/blog18_sun_tan_two_tone.js';
import { blog19 } from './data/blog19_split_ends_heat.js';
import { blog20 } from './data/blog20_dry_skin_barrier.js';
import { blog21 } from './data/blog21_best_hair_oil_comparison.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env
dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI ? `${process.env.MONGODB_URI}/e-commerce` : null;

if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI not found in environment');
    process.exit(1);
}

// Blog Schema Definition
const blogSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    excerpt: { type: String, default: '' },
    category: [{ type: String, trim: true, default: 'General' }],
    subcategory: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    tags: [{ type: String, trim: true }],
    author: { type: String, default: 'Natura Bliss' },
    authorAvatar: { type: String, default: '' },
    authorRole: { type: String, default: 'Botanical Research & Formulation Team' },
    authorBio: { type: String, default: '' },
    readTime: { type: Number, default: 12 },
    featured: { type: Boolean, default: false },
    metaTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    images: [{ type: String }],
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    publishDate: { type: Date, default: Date.now },
    reviewedDate: { type: Date, default: Date.now },
    views: { type: Number, default: 120 },
    notificationSent: { type: Boolean, default: false },
    slug: { type: String, required: true, unique: true, index: true }
}, { timestamps: true });

const Blog = mongoose.models.Blog || mongoose.model('Blog', blogSchema);

export const SEO_BLOGS = [
    blog1,
    blog2,
    blog3,
    blog4,
    blog5,
    blog6,
    blog7,
    blog8,
    blog9,
    blog10,
    blog11,
    blog12,
    blog13,
    blog14,
    blog15,
    blog16,
    blog17,
    blog18,
    blog19,
    blog20,
    blog21
];

async function seedBlogs() {
    try {
        console.log('🔄 Connecting to MongoDB e-commerce database...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB successfully.');

        console.log(`🚀 Seeding ${SEO_BLOGS.length} Comprehensive, Long-Form Pakistan SEO/AEO/GEO Blogs for Natura Bliss...`);

        // These seed files hold the ORIGINAL drafts. The live posts have since been edited by
        // blog-fixes-2026-11.mjs (citations, claim wording, Quick answer and Related guides
        // blocks) and blog-title-fixes-2026-12.mjs (SERP titles and descriptions), and those
        // edits were never written back here. Overwriting an existing post therefore reverts it.
        //
        // So: insert new posts, skip existing ones. Pass --force to overwrite anyway, which you
        // only want after deliberately updating the seed files to match the live content.
        const FORCE = process.argv.includes('--force');
        if (FORCE) {
            console.log('⚠️  --force: existing posts will be OVERWRITTEN with seed-file content,');
            console.log('⚠️  reverting any edits applied since they were seeded.\n');
        }

        let inserted = 0;
        let skipped = 0;
        for (const blogData of SEO_BLOGS) {
            const existing = await Blog.findOne({ slug: blogData.slug }).lean();

            if (existing && !FORCE) {
                console.log(`  – Skipped (already published): [${blogData.slug}]`);
                skipped++;
                continue;
            }

            const updated = await Blog.findOneAndUpdate(
                { slug: blogData.slug },
                { $set: blogData },
                { upsert: true, new: true, runValidators: true }
            );
            const wordCount = updated.content.split(/\s+/).length;
            console.log(`  ✓ ${existing ? 'Overwrote' : 'Inserted'}: "${updated.title.substring(0, 48)}..." [${updated.slug}] (${wordCount} words)`);
            inserted++;
        }

        console.log(`\n${inserted} written, ${skipped} skipped.`);
        if (skipped > 0) {
            console.log('Skipped posts already exist; use scripts/run-blog-title-fixes.mjs or a');
            console.log('similar targeted script (which backs up first) to change a live post.');
        }

        const totalBlogs = await Blog.countDocuments();
        console.log(`\n🎉 All ${SEO_BLOGS.length} long-form SEO/AEO/GEO blogs successfully updated in database! Total blogs in database: ${totalBlogs}`);
        process.exit(0);
    } catch (err) {
        console.error('❌ Error seeding blogs:', err);
        process.exit(1);
    }
}

// Only seed when this file is run directly. Other scripts (seed-one-blog.mjs) import SEO_BLOGS
// from here, and before this guard that import alone would have run the whole seeder.
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
    seedBlogs();
}
