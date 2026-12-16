/**
 * Blog SERP title + description fixes, December 2026 (CTR pass).
 *
 * Context: the November 2026 pass (blog-fixes-2026-11.mjs) rewrote titles for honesty and
 * succeeded, but overcorrected into non-promises ("What the Evidence Really Says", "Does It
 * Really Work?", "Causes & What Helps"). Impressions climb, CTR sits around 10%. This pass
 * restores a reason to click without reintroducing an overclaim, and reclaims the ~16 characters
 * that "| Natura Bliss" spends on a brand nobody searches for yet.
 *
 * Scope, deliberately narrow:
 *  - Writes metaTitle and metaDescription only. It does NOT touch `title` (the H1), because the
 *    November pass hardcoded H1 text as anchor text inside every post's "Related guides" block.
 *    Changing H1s here would desync those anchors across 20 posts. Resync that separately.
 *  - Every edit asserts the current metaTitle first (`was`). If a value has drifted since this
 *    file was written, the script throws instead of overwriting someone else's work.
 *
 * Paired change: frontend/scripts/prerender.mjs force-appended `| ${BRAND}` to any metaTitle
 * that did not already contain it, so removing the suffix here alone would have had no effect on
 * the served <title>. That line was changed to respect the stored metaTitle.
 *
 * Pure transform: fixTitles(blog) -> { changes, log }. No DB access; see run-blog-title-fixes.mjs.
 */

export const MAX_TITLE = 60;
export const MAX_DESC = 155;

/**
 * slug -> { was, metaTitle, metaDescription?, why }
 *
 * `was`   the metaTitle currently expected in the database (guard against drift).
 * `why`   the CTR rationale, kept so the next person knows what was being tested.
 *
 * Omit metaDescription to leave the existing one alone.
 */
export const TITLE_FIXES = {
  'rosemary-oil-hair-growth-pakistan-guide': {
    was: 'Rosemary Oil for Hair Growth: Evidence & Use | Natura Bliss',
    metaTitle: 'Rosemary Oil for Hair Fall: Does It Work in Pakistan?',
    metaDescription: 'Rosemary oil matched 2% minoxidil in one 6-month trial. What that study actually showed, who it tested, and how to use the oil safely in Pakistan.',
    why: 'Question format matches the query. Keeps the strongest verifiable fact in the description.',
  },

  'pcos-hormonal-hair-thinning-pakistan-natural-dht-blocker': {
    was: 'PCOS Hair Thinning: Causes & What Helps | Natura Bliss',
    metaTitle: 'PCOS Hair Thinning: What Actually Regrows Hair',
    metaDescription: 'Why PCOS widens the parting, which treatments have real evidence, and where pumpkin seed and rosemary oil genuinely fit as supportive scalp care.',
    why: '"What actually" promises a verdict; "Causes & What Helps" promises a list.',
  },

  'male-baldness-receding-hairline-patchy-beard-blackseed-rosemary-pakistan': {
    was: 'Male Hair Thinning & Patchy Beard: What Helps | Natura Bliss',
    metaTitle: 'Receding Hairline & Patchy Beard: What Works',
    metaDescription: 'For Pakistani men: what actually slows a receding hairline, what kalonji and rosemary oil can and cannot do, and when to stop oiling and see a doctor.',
    why: 'Leads with the symptom men search ("receding hairline"), not the clinical label.',
  },

  'postpartum-hair-fall-delivery-telogen-effluvium-pakistan-804-serum': {
    was: 'Postpartum Hair Fall: Causes & What Helps | Natura Bliss',
    metaTitle: 'Postpartum Hair Fall: How Long It Lasts, What Helps',
    metaDescription: 'Shedding handfuls 2 to 4 months after delivery? Why it happens, when it normally stops on its own, and what is safe to use while breastfeeding.',
    why: '"How long it lasts" is the question new mothers actually type, and it is answerable honestly.',
  },

  'hard-water-hair-fall-solution-pakistan-karachi-lahore': {
    was: 'Hard Water Hair Fall in Pakistan: What Helps | Natura Bliss',
    metaTitle: 'Hard Water Hair Fall: Karachi, Lahore, Islamabad Fix',
    metaDescription: 'Bore water leaving your hair brittle and breaking? What high TDS actually does to hair, and the wash routine that undoes it, city by city.',
    why: 'City names are the differentiator against generic hard-water pages and match local intent.',
  },

  'severe-dandruff-rusi-scalp-folliculitis-pakistan-neem-blackseed': {
    was: 'Severe Dandruff (Rusi): Causes & Natural Care | Natura Bliss',
    metaTitle: "Dandruff (Rusi) That Won't Go: Why, and What Works",
    metaDescription: 'Flakes that come back every week are usually fungal, not dry scalp. Why anti-dandruff shampoo stops working, and how neem and kalonji fit in.',
    why: 'Names the frustration ("that won\'t go") rather than the severity grade.',
  },

  'premature-grey-hair-sufaid-baal-pakistan-kalonji-sesame-oil-guide': {
    was: 'Premature Grey Hair (Sufaid Baal) Causes | Natura Bliss',
    metaTitle: 'Grey Hair in Your 20s: Causes and What You Can Do',
    metaDescription: 'Finding white strands early? The causes worth testing for, what no oil can reverse, and the scalp care that is still worth doing. Honest answers.',
    why: '"In your 20s" self-selects the searcher better than the clinical "premature".',
  },

  'split-ends-heat-damage-straightener-pakistan-coconut-kre-bio-guide': {
    was: 'Split Ends (Do-Munhe Baal) & Heat Damage Care | Natura Bliss',
    metaTitle: 'Split Ends: How to Stop Them Without Cutting Length',
    metaDescription: 'Split ends cannot be repaired, only prevented. How to stop new ones forming from straightening, and why coconut oil before washing actually helps.',
    why: '"Without cutting length" is the outcome every searcher wants; the page is honest that trimming is the only repair.',
  },

  'fixing-rebonded-bleached-frizzy-hair-pakistan-keratin-biotin': {
    was: 'Fix Rebonded & Bleached Hair: Repair Routine | Natura Bliss',
    metaTitle: 'Rebonded or Bleached Hair: A Realistic Repair Plan',
    metaDescription: 'Salon rebonding or bleaching left your hair straw-like? What protein and moisture can actually rebuild, how long it takes, and what it cannot fix.',
    why: '"Realistic" is the differentiator against salon pages promising full restoration.',
  },

  'castor-oil-eyelashes-eyebrows-hairline-pakistan': {
    was: 'Castor Oil for Lashes & Brows: Does It Work? | Natura Bliss',
    metaTitle: 'Castor Oil for Lashes & Brows: Does It Work?',
    metaDescription: 'The honest answer on castor oil for thicker lashes, fuller brows and thin hairline edges, what it does well, what it does not, and how to apply it safely.',
    why: 'Title already in the strongest format for a question query. Suffix removed only.',
  },

  'melasma-chhaiyan-treatment-pakistan-without-steroids': {
    was: 'Melasma (Chhaiyan) Without Steroids | Natura Bliss',
    metaTitle: 'Melasma (Chhaiyan): Fade Dark Patches, No Steroids',
    metaDescription: 'Steroid mix creams thin your skin and melasma returns worse. The safer route to fading chhaiyan, realistic timelines, and why sunscreen decides results.',
    why: 'Adds the action verb and the outcome; the old title was a bare topic label.',
  },

  'sun-tan-removal-two-tone-skin-pakistan-gluta-shine-rice-soap': {
    was: 'Sun Tan Removal in Pakistan: A Safe Routine | Natura Bliss',
    metaTitle: 'Two-Tone Sun Tan: How to Even It Out Safely',
    metaDescription: 'Darker face, neck and arms from commuting? Why bleach creams backfire on Pakistani skin, and the routine that evens tone without damaging your barrier.',
    why: '"Two-tone" is the specific, high-intent phrasing bike commuters use.',
  },

  'rice-soap-benefits-skin-whitening-pakistan-glass-skin': {
    was: 'Rice Soap Benefits for Skin & Sun Tan | Natura Bliss',
    metaTitle: 'Rice Soap for Glass Skin: What It Really Does',
    metaDescription: 'Rice water soap for glow, open pores and sun tan, what the ingredient can genuinely do for Pakistani skin, what it cannot, and how often to use it.',
    why: '"Glass skin" carries the aspiration; "really does" signals a straight answer.',
  },

  'acne-scars-pih-bridal-glow-routine-pakistan-glutathione-guide': {
    was: 'Acne Marks & Bridal Glow: Safe Routine | Natura Bliss',
    metaTitle: 'Acne Marks Before the Wedding: A Safe 3-Month Plan',
    metaDescription: 'Fading post-acne dark marks before a shaadi, without mercury or steroid creams. What works in three months, and what no cream can do in three weeks.',
    why: 'Deadline framing matches bridal urgency; three months is the honest timeline, not a promise of three weeks.',
  },

  'dark-knuckles-hands-feet-whitening-pakistan-safe-routine': {
    was: 'Dark Knuckles, Hands & Feet: Bleach-Free Care | Natura Bliss',
    metaTitle: 'Dark Knuckles: Why They Happen and How to Soften Them',
    metaDescription: 'Dark, thickened skin over knuckles and toes is friction and pigment, not dirt. Why scrubbing makes it worse, and the bleach-free routine that helps.',
    why: 'Opens with the misconception, which is the hook; "soften" is defensible where "whiten" is not.',
  },

  'almond-oil-dark-circles-pakistan-under-eye-treatment': {
    was: 'Almond Oil for Dark Circles: Does It Work? | Natura Bliss',
    metaTitle: 'Almond Oil for Dark Circles: Does It Work?',
    metaDescription: 'Can almond oil fade under-eye circles? What it helps with, which kinds of dark circles no oil will shift, and how to apply it without tugging the skin.',
    why: 'Already the right format for the query. Suffix removed only.',
  },

  'neem-soap-benefits-cystic-acne-pakistan-monsoon': {
    was: 'Neem Soap for Acne: Benefits & How to Use | Natura Bliss',
    metaTitle: 'Neem Soap for Acne: Does It Help or Dry You Out?',
    metaDescription: 'Neem soap for breakouts in humid weather, what it genuinely does for acne-prone skin, who should not use it daily, and how to avoid over-drying.',
    why: 'The tension in the title ("help or dry you out") is the actual worry and earns the click.',
  },

  'lahore-smog-skin-damage-charcoal-detox-blackheads-pakistan': {
    was: 'Lahore Smog Skin Care: Clogged Pores | Natura Bliss',
    metaTitle: 'Lahore Smog & Blackheads: What Clears Your Pores',
    metaDescription: 'Smog season leaves skin dull, grey and congested. What PM2.5 actually does to pores, and the cleansing routine that clears it without stripping skin.',
    why: 'Pairs the local event with the visible symptom people search in smog season.',
  },

  'compromised-skin-barrier-winter-dryness-pakistan-no-frac-olive-oil': {
    was: 'Damaged Skin Barrier in Winter: Repair It | Natura Bliss',
    metaTitle: 'Why Your Face Stings When You Apply Cream in Winter',
    metaDescription: 'Stinging, flaking, tight skin in winter usually means a damaged barrier, not sensitivity. What to stop using immediately, and how to rebuild it.',
    why: 'Describes the sensation instead of the diagnosis, which is how people search before they know the term.',
  },

  'cracked-heels-phatee-aeryan-winter-dry-hands-sesame-oil-pakistan': {
    was: 'Cracked Heels (Phatee Aeryan) Winter Care | Natura Bliss',
    metaTitle: 'Cracked Heels (Phatee Aeryan): The Overnight Fix',
    metaDescription: 'Painful, splitting winter heels. The overnight occlusion method with sesame oil and desi ghee, why it works, and when a crack needs a doctor.',
    why: '"Overnight fix" names a real method in the post (cotton sock occlusion), not an invented speed claim.',
  },
};

/**
 * Pure transform. Throws if the stored metaTitle has drifted from `was`, so a concurrent edit is
 * never silently overwritten.
 */
export function fixTitles(blog) {
  const spec = TITLE_FIXES[blog.slug];
  if (!spec) return null;

  const log = [];
  const current = (blog.metaTitle || '').trim();
  if (current !== spec.was) {
    throw new Error(
      `[${blog.slug}] metaTitle drifted.\n  expected: ${spec.was}\n  found:    ${current || '(empty)'}\n` +
      `  Update \`was\` in blog-title-fixes-2026-12.mjs after checking why it changed.`
    );
  }

  const changes = { metaTitle: spec.metaTitle };
  log.push(`title  ${current.length} -> ${spec.metaTitle.length} chars`);

  if (spec.metaDescription) {
    changes.metaDescription = spec.metaDescription;
    log.push(`desc   ${(blog.metaDescription || '').length} -> ${spec.metaDescription.length} chars`);
  }

  if (spec.metaTitle.length > MAX_TITLE) throw new Error(`[${blog.slug}] metaTitle is ${spec.metaTitle.length} chars (max ${MAX_TITLE})`);
  if (changes.metaDescription && changes.metaDescription.length > MAX_DESC) {
    throw new Error(`[${blog.slug}] metaDescription is ${changes.metaDescription.length} chars (max ${MAX_DESC})`);
  }
  if (/\| *Natura Bliss/i.test(spec.metaTitle)) throw new Error(`[${blog.slug}] brand suffix is back in the metaTitle`);

  // Same guardrails the November pass enforced, so a CTR rewrite cannot smuggle an overclaim back in.
  const banned = [/\bprotocol\b/i, /chemical[- ]free/i, /dermatologist[- ](approved|reviewed)/i, /\bcures?\b/i, /\bwhitening\b/i, /\bguaranteed?\b/i, /\bpermanent(ly)?\b/i];
  for (const re of banned) {
    for (const [field, value] of Object.entries(changes)) {
      if (re.test(value)) throw new Error(`[${blog.slug}] ${field} contains banned claim ${re}`);
    }
  }

  return { changes, log };
}
