/**
 * Keyword-targeted category pages (/collection/<slug>).
 *
 * Single source of truth, imported by BOTH:
 *   - scripts/prerender.mjs (Node, build time) -> writes dist/collection/<slug>.html
 *   - src/pages/Collection.jsx (browser)       -> renders the same page in the React app
 * so keep this file dependency-free and plain ESM.
 *
 * Two kinds of collection:
 *   categories[]   - mirrors a DB category; products resolved by category name.
 *   productSlugs[] - a concern-led page that cuts across categories; products resolved
 *                    by slug, in the order listed.
 *
 * Copy rules (see the Natura Bliss SEO skill): no cure/treatment claims, "may help" or
 * "traditionally used for", "brightening" not "whitening", no invented reviews or lab results.
 *
 * Tokens usable in faq answers and intro: {{count}}, {{priceRange}}, {{phone}}.
 */

export const COLLECTIONS = [
  // -------------------------------------------------------------------------------------------
  // DB-category pages
  // -------------------------------------------------------------------------------------------
  {
    slug: 'cold-pressed-oils',
    name: 'Cold-Pressed Oils',
    categories: ['Cold Pressed Oils'],
    h1: 'Cold-Pressed Oils in Pakistan',
    title: 'Cold Pressed Oil Price in Pakistan | Natura Bliss',
    description:
      'Pure oils pressed without heat or hexane: almond, castor, coconut, sesame, blackseed, onion seed, pumpkin seed. Prices in PKR, cash on delivery nationwide.',
    intro:
      'Every oil on this page is pressed from raw seed or nut in small batches at our workshop in Talagang, Punjab, with no heat and no hexane. That slower press is what keeps the aroma, colour and natural vitamin content of the seed intact, and it is why cold-pressed oil looks and smells different from the clear refined oil sold by weight in the bazaar.',
    choose: {
      title: 'How to choose a cold-pressed oil',
      head: ['If you want to', 'Start with', 'Why'],
      rows: [
        ['Oil your scalp weekly', 'Coconut or sesame oil', 'Light enough to wash out, and the usual base for a desi hair-oiling routine'],
        ['Target thinning along the hairline', 'Castor oil', 'Thick and high in ricinoleic acid; most people dilute it 1:3 in coconut oil'],
        ['Add a seed oil with a strong aroma', 'Blackseed (kalonji) or onion seed oil', 'Traditionally used on the scalp across South Asia; dilute before use'],
        ['Massage onto skin or under the eyes', 'Sweet almond oil', 'The lightest oil we press, absorbs without a heavy film'],
        ['Cook or finish food with it', 'Olive oil or sesame oil', 'Food-grade and unrefined, so the flavour of the seed comes through'],
      ],
    },
    faqs: [
      {
        q: 'What is the price of cold-pressed oil in Pakistan?',
        a: 'Natura Bliss cold-pressed oils range from {{priceRange}} depending on the seed and bottle size. Seeds that give very little oil per kilo, such as almond and pumpkin seed, cost more than coconut or sesame. Every price on this page is the current price, delivered anywhere in Pakistan.',
      },
      {
        q: 'What does cold-pressed actually mean?',
        a: 'The seed or nut is crushed in a press that is not heated, and no solvent is used to pull the last of the oil out. Commercial oil is usually extracted with heat and hexane and then refined, bleached and deodorised, which strips the aroma and colour. Ours is pressed, settled and filtered, and nothing else.',
      },
      {
        q: 'How do I know the oil is original and not mixed?',
        a: 'Cold-pressed oil is cloudy rather than water-clear, smells strongly of the seed it came from, and settles into a sediment at the bottom of the bottle. We press and bottle in Talagang and sell only through naturabliss.pk and our official WhatsApp number {{phone}}. We do not supply resellers, so a bottle bought anywhere else is not ours.',
      },
      {
        q: 'Is cash on delivery available?',
        a: 'Yes, to every city in Pakistan. You pay the courier when the parcel reaches you, and delivery normally takes 2 to 4 working days. If a bottle arrives leaking or damaged, message us within 7 days and we will replace it.',
      },
      {
        q: 'How long does an unopened bottle keep?',
        a: 'Kept closed, away from sunlight and off the windowsill, a cold-pressed oil holds up well for about 12 months from pressing. Because nothing is added to preserve it, heat and light matter more than they would for a refined oil. If an oil ever smells sharp or like old paint, stop using it.',
      },
      {
        q: 'Can I use these oils while pregnant?',
        a: 'Several seed oils, castor oil in particular, are usually avoided during pregnancy. We are not able to advise on this, so please check with your own doctor before adding any oil to your routine while pregnant or breastfeeding.',
      },
    ],
  },

  {
    slug: 'hair-oil',
    name: 'Hair Oil',
    categories: ['Hair Oil'],
    h1: 'Herbal Hair Oil in Pakistan',
    title: 'Hair Oil Price in Pakistan | Natura Bliss',
    description:
      'Herbal hair oils blended in small batches in Talagang: rosemary oil, onion hair oil and the 804 hair oil and serum. No mineral oil. Cash on delivery nationwide.',
    intro:
      'These are our finished hair oils, blended rather than single-seed: a cold-pressed base carrying rosemary, onion or the herb mix in our 804 range. If you would rather build your own routine from one raw oil at a time, the single cold-pressed oils are a better starting point.',
    choose: {
      title: 'How to choose a hair oil',
      head: ['Your situation', 'Try', 'How to use it'],
      rows: [
        ['Hair feels thinner at the crown or parting', 'Rosemary Oil', 'Massage into the scalp twice a week and leave for an hour or overnight'],
        ['You want the kalonji and onion route', 'Onion Hair Oil', 'Apply to the scalp, not the lengths; the smell washes out with one shampoo'],
        ['Hair fall after illness, delivery or a crash diet', '804 Hairoil & Serum', 'Oil weekly, then the serum on a damp scalp on non-wash days'],
        ['Scalp is already oily or spot-prone', 'A lighter weekly oiling', 'One hour before washing rather than overnight, and keep it off the lengths'],
      ],
    },
    note: 'Hair fall has many causes, including thyroid problems, iron or vitamin D deficiency, PCOS and medication. A hair oil cannot treat any of those. If your hair is coming out in handfuls or you can see the scalp through it, please see a doctor or a dermatologist as well.',
    faqs: [
      {
        q: 'How much does hair oil cost in Pakistan?',
        a: 'Our hair oils range from {{priceRange}}. Each listing on this page shows the current price, delivered anywhere in Pakistan with cash on delivery.',
      },
      {
        q: 'Which oil is best for hair fall?',
        a: 'There is no single answer, because the cause matters more than the oil. Of the published research, rosemary oil has the most behind it: a 2015 trial in SKINmed found 2% rosemary oil performed comparably to 2% minoxidil over six months in androgenetic alopecia. That is one small study, not a guarantee, and oil will not help hair fall driven by iron deficiency, thyroid problems or a recent illness.',
      },
      {
        q: 'How often should I oil my hair?',
        a: 'Once or twice a week is enough for most people. Warm a little oil, part the hair in sections and massage it into the scalp with your fingertips rather than your nails, then wash it out with a sulfate-free shampoo. Daily oiling mostly adds dirt and, on an already oily scalp, can make flaking worse.',
      },
      {
        q: 'How long before I see a difference?',
        a: 'Hair grows roughly a centimetre a month, and a follicle that has shed takes about three months to push a new hair through. So judge any oil on three to four months of consistent use, and take a photo of your parting at the start so you have something honest to compare against.',
      },
      {
        q: 'Will onion hair oil make my hair smell?',
        a: 'It has a clear onion smell while it is on, which is the oil doing what it does. One wash with our herbal shampoo clears it. Most people apply it the night before a wash day rather than in the morning.',
      },
      {
        q: 'Is cash on delivery available?',
        a: 'Yes, nationwide. You pay the courier on delivery, parcels take 2 to 4 working days, and a damaged or leaking bottle is replaced if you message {{phone}} within 7 days.',
      },
    ],
  },

  {
    slug: 'herbal-shampoo',
    name: 'Herbal Shampoo',
    categories: ['Shampoo'],
    h1: 'Sulfate-Free Herbal Shampoo in Pakistan',
    title: 'Herbal Shampoo Price in Pakistan | Natura Bliss',
    description:
      'Sulfate-free and paraben-free herbal shampoo made in Talagang, plus the Kre-Bio shampoo and conditioner set. Prices in PKR, cash on delivery across Pakistan.',
    intro:
      'Both of these wash without sodium lauryl sulfate, the detergent that makes ordinary shampoo foam hard and strips a freshly oiled scalp back to squeaking. They lather less. That is the trade, and it is the point: an oiling routine only works if the wash afterwards does not undo it.',
    choose: {
      title: 'Which of the two suits you',
      head: ['', 'Herbal Shampoo', 'Kre-Bio Shampoo + Conditioner'],
      rows: [
        ['Best for', 'Weekly washing over an oiling routine', 'Hair that has been rebonded, bleached or heat-styled'],
        ['Built around', 'Shikakai, amla and reetha', 'Keratin and biotin, with a matching conditioner'],
        ['Sold as', 'A single bottle', 'A shampoo and conditioner set'],
        ['Lather', 'Low', 'Low to moderate'],
      ],
    },
    faqs: [
      {
        q: 'How much does herbal shampoo cost in Pakistan?',
        a: 'Our shampoos run from {{priceRange}}, with the Kre-Bio set priced for the shampoo and conditioner together. Current prices are on the listings above, cash on delivery nationwide.',
      },
      {
        q: 'Why does sulfate-free shampoo not foam much?',
        a: 'Foam comes from sulfates, not from cleaning. Without them you get a low lather that still lifts oil, which is why one wash is usually enough after light oiling and two short washes work better than one long one after a heavy overnight oiling.',
      },
      {
        q: 'Will it remove hair oil properly?',
        a: 'Yes, though heavy oils like castor may need a second pass. Apply the shampoo to a dry or barely damp oiled scalp first, work it in, then add water. Wetting the hair first makes the oil harder to shift.',
      },
      {
        q: 'Is it safe for coloured or rebonded hair?',
        a: 'Sulfate-free washes are generally the gentler choice on chemically treated hair, and the Kre-Bio set was put together with rebonded and bleached hair in mind. We cannot promise how any shampoo will behave over a specific salon treatment, so ask whoever did the service.',
      },
      {
        q: 'Does it contain parabens or silicones?',
        a: 'No parabens, no sulfates and no mineral oil. The full ingredient list is on each product page.',
      },
      {
        q: 'Can I pay cash on delivery?',
        a: 'Yes, anywhere in Pakistan. Delivery takes 2 to 4 working days and you pay the courier at your door.',
      },
    ],
  },

  {
    slug: 'organic-soap',
    name: 'Organic Soap',
    categories: ['Soap Bar'],
    h1: 'Handmade Organic Soap in Pakistan',
    title: 'Organic Soap Price in Pakistan | Natura Bliss',
    description:
      'Cold-process handmade soap bars from Talagang: neem, rice and activated charcoal. No parabens, sulfates or mineral oil. Prices in PKR, cash on delivery nationwide.',
    intro:
      'Three cold-process bars, cured slowly and cut by hand in Talagang. Cold-process soap keeps the glycerin that industrial soap-making removes and sells on, which is why a handmade bar feels less tight on the skin than a supermarket beauty bar, and also why it softens if you leave it sitting in water.',
    choose: {
      title: 'Which bar for which skin',
      head: ['Bar', 'Suits', 'Keep in mind'],
      rows: [
        ['Neem Soap', 'Oily, spot-prone skin and body breakouts', 'Strong herbal smell; many people use it on the body and a milder bar on the face'],
        ['Rice Soap', 'Dull or uneven tone, and dry skin that still wants a cleanser', 'The gentlest of the three'],
        ['Charcoal Soap', 'City skin, visible pores, blackheads', 'Can feel drying on already dry skin, so follow with an oil or cream'],
      ],
    },
    note: 'Patch-test a new bar on your inner arm for a day before using it on your face, and stop if skin stings or reddens.',
    faqs: [
      {
        q: 'How much does organic soap cost in Pakistan?',
        a: 'Our handmade bars are {{priceRange}}. Prices are on the listings above and include cash on delivery to any city in Pakistan.',
      },
      {
        q: 'How is handmade soap different from the soap in the shops?',
        a: 'Most commercial bars are detergent bars with the glycerin extracted. Ours are cold-process soap, so the glycerin that forms during saponification stays in the bar. It cleans without the squeaky, tight feeling, and it is why the bar is softer and shorter-lived.',
      },
      {
        q: 'How long does one bar last?',
        a: 'Four to six weeks of daily face use, less on the body. It lasts considerably longer on a draining dish than in a closed soap box or sitting in a puddle on the bathroom shelf.',
      },
      {
        q: 'Will neem or charcoal soap clear my acne?',
        a: 'We will not claim that. Cleansing can help with surface oil and clogged pores, and neem has a long traditional use in South Asia for spot-prone skin, but acne is a medical condition with hormonal and bacterial causes that a soap does not address. For cystic or scarring acne, see a dermatologist.',
      },
      {
        q: 'Is the soap suitable for sensitive skin?',
        a: 'The rice bar is the mildest of the three. Any new soap can still irritate sensitive skin, so patch-test first and stop if it stings.',
      },
      {
        q: 'Can I order a mix of bars?',
        a: 'Yes, add whichever bars you want to the cart, or message {{phone}} on WhatsApp and we will put the order together for you.',
      },
    ],
  },

  {
    slug: 'glutathione-skincare',
    name: 'Gluta Brightening Range',
    categories: ['Gluta Line'],
    h1: 'Glutathione Brightening Skincare in Pakistan',
    title: 'Gluta Cream Price in Pakistan | Natura Bliss',
    description:
      'The Gluta range for dull, uneven tone: night cream, shine cream, body lotion and facial wash. No steroids, hydroquinone or mercury. COD across Pakistan.',
    intro:
      'This range is for evening out tone and adding brightness, not for changing the colour of your skin. We say that plainly because the shelf these products sit on in Pakistan is crowded with creams that promise several shades in a week, and the ones that deliver that fast are usually spiked with a steroid, hydroquinone or mercury. None of ours are.',
    choose: {
      title: 'Building a routine from the range',
      head: ['Step', 'Product', 'When'],
      rows: [
        ['Cleanse', 'Gluta Wash', 'Morning and night'],
        ['Day brightening', 'Gluta Shine Cream', 'Mornings, under sunscreen'],
        ['Night repair', 'Gluta Fair Night Cream or No Frac Night Cream', 'At night, on clean skin'],
        ['Body', 'Gluta Care Lotion', 'After a shower, on arms, neck and legs'],
      ],
    },
    note: 'Nothing in this range contains a steroid, hydroquinone or mercury, and none of it replaces sunscreen. Pigmentation returns without daily SPF, whatever you put on at night. For melasma that is spreading or has not shifted in months, see a dermatologist.',
    faqs: [
      {
        q: 'How much does gluta cream cost in Pakistan?',
        a: 'The Gluta range runs from {{priceRange}} depending on the product and size. Each listing shows the current price, cash on delivery nationwide.',
      },
      {
        q: 'Does glutathione lighten skin?',
        a: 'Published work on topical glutathione is limited and mostly short, small studies; a 2016 review in the Indian Journal of Dermatology concluded the evidence for skin-lightening claims is weak and much of it unverified. What these products are formulated to do is support a brighter, more even tone over weeks of consistent use. Anything promising several shades in days is not telling you the truth.',
      },
      {
        q: 'Is this cream free of steroids and mercury?',
        a: 'Yes. No steroid, no hydroquinone and no mercury. Those are the three things commonly found in unlabelled local "whitening" creams, and they are also why skin flares, thins and darkens worse than before once the cream is stopped.',
      },
      {
        q: 'How long before I see a change in tone?',
        a: 'Give it six to eight weeks of daily use alongside sunscreen. Skin turns over roughly every four weeks, so nothing applied on the surface shows a real difference faster than that.',
      },
      {
        q: 'Can I use the night cream with sunscreen during the day?',
        a: 'Yes, and you should. Use the night cream at night and sunscreen every morning. Without SPF, UV undoes the work, especially on melasma and post-acne marks.',
      },
      {
        q: 'Is it safe during pregnancy?',
        a: 'Pigmentation often changes during pregnancy and several common brightening ingredients are avoided then. Ask your own doctor before starting any of these while pregnant or breastfeeding.',
      },
    ],
  },

  {
    slug: 'honey-desi-ghee',
    name: 'Honey, Ghee & Olive Oil',
    categories: ['Honey & Ghee'],
    h1: 'Pure Desi Ghee, Wild Honey & Olive Oil',
    title: 'Desi Ghee & Wild Honey Price in Pakistan | Natura Bliss',
    description:
      'Pure desi ghee, wild honey and extra virgin olive oil, unmixed and unflavoured. Prices in PKR with cash on delivery anywhere in Pakistan.',
    intro:
      'Our food-grade line: ghee, honey and olive oil with nothing blended into them. These are the three products most often adulterated in Pakistan, usually with vanaspati in the ghee and sugar syrup in the honey, so each comes from a source we buy from directly.',
    choose: {
      title: 'What each one is',
      head: ['Product', 'What it is', 'Common uses'],
      rows: [
        ['Desi Ghee', 'Clarified butter, slow-cooked, no vanaspati blended in', 'Cooking, parathas, a spoon in daal, traditional hair and scalp use'],
        ['Wild Honey', 'Raw and unfiltered, so it crystallises over time', 'Eaten as is, in warm (not boiling) water, or on the skin as a mask'],
        ['Olive Oil', 'Extra virgin, unrefined', 'Finishing and salads, and widely used on skin and hair'],
      ],
    },
    faqs: [
      {
        q: 'How much do desi ghee and wild honey cost in Pakistan?',
        a: 'This range is {{priceRange}} depending on the product and jar size. Current prices are on the listings above, cash on delivery nationwide.',
      },
      {
        q: 'How can I tell if desi ghee is pure?',
        a: 'Real desi ghee is grainy once set rather than smooth and waxy, smells of cooked butter, and melts quickly in the palm. Vanaspati blends stay uniformly pale and smooth and have little smell. We cannot certify your existing tin, only tell you how ours is made.',
      },
      {
        q: 'Why has my honey turned solid?',
        a: 'Because it is raw. Crystallising is what unprocessed honey does, and it is one of the better signs that it has not been heated and filtered into a permanently clear syrup. Stand the jar in warm water to loosen it; do not microwave it.',
      },
      {
        q: 'Is the honey safe for children?',
        a: 'Not for babies under one year old, because of the risk of infant botulism, which applies to all raw honey from any source. Above one year it is treated as an ordinary food.',
      },
      {
        q: 'How should I store them?',
        a: 'Honey keeps at room temperature indefinitely and does not need refrigerating. Ghee keeps for months in a cool cupboard, longer in the fridge. Keep olive oil away from the stove and out of sunlight, since heat and light turn it stale faster than air does.',
      },
      {
        q: 'Do you deliver cash on delivery?',
        a: 'Yes, across Pakistan, 2 to 4 working days. Jars are packed for transit, and if one arrives broken, message {{phone}} within 7 days for a replacement.',
      },
    ],
  },

  // -------------------------------------------------------------------------------------------
  // Concern-led pages (cut across DB categories)
  // -------------------------------------------------------------------------------------------
  {
    slug: 'hair-fall-oils',
    name: 'Oils for Hair Fall',
    productSlugs: [
      'rosemary-oil', 'onion-hair-oil', '804-hairoil-serum', 'onion-seed-oil',
      'blackseed-oil', 'pumpkin-seed-oil', 'castor-oil',
    ],
    h1: 'Oils for Hair Fall in Pakistan',
    title: 'Best Oil for Hair Fall in Pakistan | Natura Bliss',
    description:
      'Oils people in Pakistan use for hair fall and thinning: rosemary, onion, kalonji, pumpkin seed, castor. Honest notes on what each can and cannot do. COD nationwide.',
    intro:
      'Baal girna has a cause, and the oil you pick matters far less than the cause does. Hard tanker water, iron deficiency, thyroid trouble, PCOS, a recent illness or delivery, and tight styling all shed hair, and each needs a different response. Below is what people in Pakistan most often reach for, with a straight note on what the evidence supports.',
    choose: {
      title: 'Matching the oil to the pattern',
      head: ['What you are seeing', 'Commonly used', 'What is actually known'],
      rows: [
        ['Widening parting, thinning crown', 'Rosemary Oil', 'One 2015 trial found 2% rosemary oil performed comparably to 2% minoxidil over six months. Small study, single result'],
        ['Hair fall after delivery or illness', '804 Hairoil & Serum', 'Telogen effluvium usually recovers on its own in 6 to 12 months; oiling supports the scalp, it does not speed the cycle'],
        ['Shedding with flaking and itch', 'Blackseed (kalonji) or onion seed oil', 'Traditionally used on an irritated scalp across South Asia; little modern trial data'],
        ['Thinning linked to PCOS', 'Pumpkin Seed Oil', 'One small 2014 trial on oral pumpkin seed oil in men; nothing comparable for topical use or for women'],
        ['Sparse eyebrows and hairline', 'Castor Oil', 'No good evidence it grows hair. It coats and conditions, which makes hair look fuller'],
        ['Breakage rather than shedding from the root', 'Coconut Oil', 'The best-evidenced of the lot for reducing protein loss during washing'],
      ],
    },
    note: 'None of these is a treatment for hair loss and none replaces medical care. If your hair is shedding in handfuls, coming out in patches, or the scalp is visible through it, get your ferritin, thyroid and vitamin D checked and see a dermatologist. Oil will not fix a deficiency.',
    faqs: [
      {
        q: 'Which oil is actually best for hair fall?',
        a: 'Rosemary oil has the most published support, from a single 2015 trial in SKINmed that found 2% rosemary oil comparable to 2% minoxidil over six months in androgenetic alopecia. That is one small study. For breakage rather than shedding, coconut oil has better evidence than anything else here. For shedding caused by a deficiency or a thyroid problem, no oil will help.',
      },
      {
        q: 'How do I use these oils for hair fall?',
        a: 'Warm a tablespoon or two, part the hair into sections and massage it into the scalp with your fingertips for a few minutes, then leave it an hour or overnight and wash with a sulfate-free shampoo. Twice a week is plenty. Concentrate on the scalp; oil on the lengths does nothing for shedding.',
      },
      {
        q: 'How long until hair fall slows down?',
        a: 'Expect three to four months before you can judge anything. A follicle that has already shed takes about three months to push a new hair through, so earlier than that you are measuring noise. Photograph your parting in the same light at the start.',
      },
      {
        q: 'Can hard water in Karachi or Lahore cause hair fall?',
        a: 'High-TDS tanker water leaves mineral deposits that make hair rough and prone to breakage, and that reads as hair fall even when the follicle is fine. A final rinse with filtered water, and a weekly oiling before washing, both help. Our guide on hard water and hair fall goes into it properly.',
      },
      {
        q: 'Baal girne ka ilaj kya hai?',
        a: 'Sab se pehle wajah maloom karna zaroori hai: khoon mein iron ki kami, thyroid, PCOS, ya haal hi mein koi bimari. Tel maalish scalp ki sehat ke liye madadgar ho sakti hai, lekin yeh kisi kami ka ilaj nahi hai. Agar baal guchhon mein gir rahe hain to doctor se zaroor milein.',
      },
      {
        q: 'Can I mix two oils together?',
        a: 'Yes, and with thick oils you should. Castor in particular is usually diluted about one part to three parts coconut or sesame, or it is hard to wash out. Strong seed oils like kalonji and onion seed are also better diluted than used neat.',
      },
    ],
  },

  {
    slug: 'melasma-pigmentation',
    name: 'Melasma & Pigmentation',
    productSlugs: [
      'gluta-fair-night-cream', 'gluta-shine-cream', 'no-frac-night-cream',
      'rice-soap', 'gluta-care-lotion', 'gluta-wash',
    ],
    h1: 'Products for Melasma & Dark Patches (Chhaiyan)',
    title: 'Melasma & Dark Spot Care in Pakistan | Natura Bliss',
    description:
      'A steroid-free, mercury-free routine for melasma, chhaiyan and post-acne marks: brightening creams, body lotion and rice soap. Cash on delivery across Pakistan.',
    intro:
      'Chhaiyan on the cheeks and forehead are stubborn, and the creams sold hardest against them in Pakistan are often the ones that do the most damage: unlabelled steroid and mercury blends that clear patches for a month and leave skin thinner, redder and darker than it started. Nothing on this page contains either. None of it is fast, and none of it works without daily sunscreen.',
    choose: {
      title: 'A realistic routine',
      head: ['Step', 'Product', 'Why it is in the routine'],
      rows: [
        ['Cleanse, morning and night', 'Gluta Wash', 'Washing off sweat and sunscreen without stripping the skin'],
        ['Day', 'Gluta Shine Cream, then sunscreen', 'UV is the main driver of melasma; everything else is secondary'],
        ['Night', 'Gluta Fair Night Cream or No Frac Night Cream', 'Brightening while skin turns over'],
        ['Weekly, gently', 'Rice Soap', 'A mild wash for dull, uneven tone'],
        ['Neck, arms, body', 'Gluta Care Lotion', 'Pigmentation rarely stops at the jawline'],
      ],
    },
    note: 'Melasma is a chronic, relapsing condition. These products are formulated to support a more even tone, not to cure it, and they do not replace dermatological care. If patches are spreading, or appeared after starting a medicine or hormonal contraception, see a dermatologist. Never use an unlabelled cream from a general store on your face.',
    faqs: [
      {
        q: 'What causes melasma in Pakistani women?',
        a: 'Sun exposure is the biggest factor, followed by hormones, which is why melasma so often appears during pregnancy or after starting hormonal contraception. Heat matters too, including the infrared from standing over a chulha or stove, and so does family history. It is far more common in deeper skin tones.',
      },
      {
        q: 'Chehre ki chhaiyan kaise khatam karein?',
        a: 'Sab se zaroori cheez rozana sunscreen hai, mausam chahe jaisa bhi ho. Uske baad hi koi brightening cream kaam karti hai. Steroid ya mercury wali local creams se door rahein: woh pehle fayda dikhati hain aur baad mein daagh pehle se gehre kar deti hain. Agar chhaiyan phail rahi hain to dermatologist se milein.',
      },
      {
        q: 'How long does it take to fade dark patches?',
        a: 'Months, not weeks. Skin turns over roughly every four weeks and pigment sits at different depths, so eight to twelve weeks of consistent use plus daily SPF is a fair first assessment. Surface post-acne marks fade faster than true melasma, which often needs ongoing management rather than a one-off fix.',
      },
      {
        q: 'Why did my patches get darker after I stopped a whitening cream?',
        a: 'That rebound is the usual sign the cream contained a steroid or mercury. Both suppress pigment while they are being used and leave the skin worse when stopped, often with thinning, visible capillaries and spreading darkness. Stop, use plain moisturiser and sunscreen while the skin settles, and see a dermatologist.',
      },
      {
        q: 'Do I need sunscreen even indoors or in winter?',
        a: 'Yes. UVA passes through window glass and clouds, and melasma responds to visible light and heat as well. Daily SPF is the single most effective thing on this list; without it, any brightening product is working against an open tap.',
      },
      {
        q: 'Is this range safe during pregnancy?',
        a: 'Melasma commonly starts in pregnancy and several brightening ingredients are avoided then. Please ask your own doctor before starting any of these while pregnant or breastfeeding.',
      },
    ],
  },

  {
    slug: 'acne-skincare',
    name: 'Acne-Prone Skin',
    productSlugs: ['neem-soap', 'charcoal-soap', 'gluta-wash', 'blackseed-oil'],
    h1: 'Natural Care for Acne-Prone Skin',
    title: 'Acne-Prone Skin Care in Pakistan | Natura Bliss',
    description:
      'Neem soap, charcoal soap and a gentle facial wash for oily, spot-prone and congested skin in Pakistan. No parabens or sulfates. Cash on delivery nationwide.',
    intro:
      'What follows helps with the surface side of spot-prone skin: excess oil, clogged pores and blackheads. It does not touch the hormonal and bacterial causes underneath, which is why we are not going to tell you a soap clears acne. For mild congestion and the breakouts that come with humidity and smog, a simple routine of two or three things usually beats a shelf of ten.',
    choose: {
      title: 'Where to start',
      head: ['Skin right now', 'Use', 'How often'],
      rows: [
        ['Oily, frequent small spots', 'Neem Soap', 'Once daily at first, twice if skin tolerates it'],
        ['Blackheads, visible pores, city grime', 'Charcoal Soap', 'Every other day; it can be drying'],
        ['Sensitive or already peeling from other products', 'Gluta Wash', 'Morning and night, as the only cleanser'],
        ['Dry patches alongside breakouts', 'Blackseed Oil, diluted', 'Thinly at night, on the dry areas only'],
      ],
    },
    note: 'Cystic acne, acne that scars, and acne that has not responded to over-the-counter care needs a dermatologist, not a soap. Patch-test anything new for a day before putting it on your face, introduce one product at a time, and stop if skin stings, reddens or peels.',
    faqs: [
      {
        q: 'Does neem soap clear acne?',
        a: 'It helps with surface oil and keeping pores clear, and neem has a long traditional use in South Asia for spot-prone skin. But acne is driven by hormones, sebum and C. acnes bacteria in the follicle, and a cleanser cannot reach that. Expect help with congestion and oiliness, not a cure.',
      },
      {
        q: 'Can oil be used on acne-prone skin?',
        a: 'Carefully and sparingly. Coconut oil is widely considered pore-clogging on the face and is better kept to the scalp and body. If you want to try blackseed oil, dilute it, use it at night on dry areas only, and stop if you see new closed bumps within a couple of weeks.',
      },
      {
        q: 'Why do I break out more in monsoon and smog season?',
        a: 'Humidity makes you sweat, sweat mixes with sebum and sunscreen and sits in the pore, and Lahore smog adds a layer of fine particulate on top of it. Washing in the evening rather than only in the morning, and not re-wearing a dupatta or helmet strap against the skin, both make a visible difference.',
      },
      {
        q: 'How long before spots improve?',
        a: 'Give a new routine six to eight weeks. Skin takes about four weeks to turn over, and most people see things get slightly worse in the first fortnight as congestion already in the pore comes to the surface.',
      },
      {
        q: 'Should I scrub or exfoliate?',
        a: 'Not with a gritty scrub on active spots; it inflames them and spreads bacteria. Gentle, consistent cleansing twice a day does more than any amount of scrubbing, and picking at a spot is what turns a two-day blemish into a two-month mark.',
      },
      {
        q: 'Do you deliver cash on delivery?',
        a: 'Yes, to every city in Pakistan, 2 to 4 working days, paid to the courier at your door. Message {{phone}} on WhatsApp if you want help choosing between the bars.',
      },
    ],
  },
];

/** Look up a collection by its URL slug. */
export const collectionBySlug = (slug) =>
  COLLECTIONS.find((c) => c.slug === String(slug || '').toLowerCase()) || null;

/** The collection page a DB category name belongs to, for breadcrumbs and category links. */
export const collectionForCategory = (name) => {
  const n = String(name || '').trim().toLowerCase();
  if (!n) return null;
  return COLLECTIONS.find((c) => (c.categories || []).some((x) => x.toLowerCase() === n)) || null;
};

/** URL path of a collection, or /collection when there is no matching page. */
export const collectionPath = (c) => (c ? `/collection/${c.slug}` : '/collection');

/** /collection/<slug> for a DB category name, falling back to /collection. */
export const categoryPath = (name) => collectionPath(collectionForCategory(name));

/**
 * Products belonging to a collection.
 * @param c          a COLLECTIONS entry
 * @param products   all published products
 * @param categoryOf (product) => DB category name
 */
export const collectionProducts = (c, products, categoryOf) => {
  if (!c) return [];
  if (c.productSlugs) {
    return c.productSlugs
      .map((slug) => products.find((p) => p.slug === slug))
      .filter(Boolean);
  }
  const wanted = (c.categories || []).map((x) => x.toLowerCase());
  return products.filter((p) => wanted.includes(String(categoryOf(p) || '').toLowerCase()));
};

/** Replace {{count}}, {{priceRange}} and {{phone}} in collection copy. */
export const fillTokens = (text, vars = {}) =>
  String(text || '').replace(/\{\{(count|priceRange|phone)\}\}/g, (m, k) =>
    vars[k] == null ? m : String(vars[k]),
  );
