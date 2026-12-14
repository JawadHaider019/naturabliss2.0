import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Comment from '../models/commentModel.js';
import Product from '../models/productModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI ? `${process.env.MONGODB_URI}/e-commerce` : null;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in environment');
  process.exit(1);
}

// Product-specific reviews: mix of English and Roman Urdu with Pakistani Muslim names
const REVIEWS_BY_SLUG = {
  'rice-soap': [
    {
      author: 'Ayesha Siddiqa',
      email: 'ayesha.siddiqa89@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 18,
      content: 'Bohat acha soap hai. 2 weeks use karne ke baad face pe natural glow aaya hai aur skin dry bhi nahi hoti.'
    },
    {
      author: 'Hira Khalid',
      email: 'hirakhalid.lhr@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 9,
      content: 'Gentle on sensitive skin and helps fade sun tan gradually. Packaging was neat and COD delivery reached Lahore in 3 days.'
    }
  ],
  'neem-soap': [
    {
      author: 'Zainab Fatima',
      email: 'zainab.fatima22@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 21,
      content: 'Meri acne aur oiliness kaafi control ho gayi hai is neem soap se. Bilkul pure herbal feel deta hai.'
    },
    {
      author: 'Usman Ghani',
      email: 'usmanghani.isb@gmail.com',
      rating: 4,
      likes: 1,
      daysAgo: 11,
      content: 'Works really well for back acne and summer breakouts. Mild natural scent and lasts a decent time.'
    }
  ],
  'charcoal-soap': [
    {
      author: 'Hamza Tariq',
      email: 'hamza.tariq94@gmail.com',
      rating: 5,
      likes: 3,
      daysAgo: 24,
      content: 'Karachi ki dust aur pollution ke baad face bilkul deep clean kar deta hai. Blackheads mein bhi farq para hai.'
    },
    {
      author: 'Mariam Javed',
      email: 'mariam.javed@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 14,
      content: 'Best detox bar for oily T-zone. Leaves skin fresh without that tight stretchy feeling.'
    },
    {
      author: 'Saadullah Khan',
      email: 'saadullah.khan@gmail.com',
      rating: 4,
      likes: 0,
      daysAgo: 6,
      content: 'Achi quality hai, daily use ke liye best hai. Delivery bhi fast thi.'
    }
  ],
  'herbal-shampoo': [
    {
      author: 'Fatima Zahra',
      email: 'fatima.zahra77@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 20,
      content: 'Sulfate-free hone ki wajah se hair fall kam hua hai aur scalp clean rehta hai. Definitely ordering again.'
    },
    {
      author: 'Bilal Ahmed',
      email: 'bilal.ahmed.rwp@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 12,
      content: 'Pehle chemical shampoos se dandruff ho jata tha, yeh herbal shampoo use karne ke baad baal soft aur healthy lagte hain.'
    },
    {
      author: 'Sanaullah Malik',
      email: 'sanaullah.malik@gmail.com',
      rating: 4,
      likes: 1,
      daysAgo: 5,
      content: 'Good lather for an organic shampoo and very soothing on the scalp.'
    }
  ],
  'onion-hair-oil': [
    {
      author: 'Iqra Nawaz',
      email: 'iqra.nawaz@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 17,
      content: 'Is mein tez pyaaz ki badboo nahi hai jo doosre oils mein hoti hai. Hair fall 3 weeks mein noticeable kam ho gaya.'
    },
    {
      author: 'Talha Yousaf',
      email: 'talha.yousaf91@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 7,
      content: 'Lightweight texture, washes out easily in one wash, and reduced hair shedding significantly.'
    }
  ],
  'gluta-fair-night-cream': [
    {
      author: 'Mahnoor Butt',
      email: 'mahnoor.butt@gmail.com',
      rating: 5,
      likes: 3,
      daysAgo: 22,
      content: 'Meri sister ne recommend ki thi. Bilkul steroid-free aur gentle hai, subah uth ke skin fresh aur bright lagti hai.'
    },
    {
      author: 'Khadija Bibi',
      email: 'khadija.bibi88@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 13,
      content: 'Absorbs nicely without feeling greasy on the pillow. Helped even out my dark spots over a month.'
    },
    {
      author: 'Nimra Sheikh',
      email: 'nimra.sheikh.khi@gmail.com',
      rating: 4,
      likes: 1,
      daysAgo: 4,
      content: 'Achi cream hai, koi irritation ya redness nahi hui. Safe lagti hai daily night routine ke liye.'
    }
  ],
  'gluta-care-lotion': [
    {
      author: 'Amina Tariq',
      email: 'amina.tariq@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 19,
      content: 'Non-sticky hai aur sardi mein skin ko bohat acha moisturize rakhta hai. Fragrance bhi mild aur pleasant hai.'
    },
    {
      author: 'Sidra Batool',
      email: 'sidra.batool@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 8,
      content: 'Really smooth texture and absorbs quickly. My hands and arms look noticeably brighter and hydrated.'
    }
  ],
  'gluta-shine-cream': [
    {
      author: 'Hafsa Nadeem',
      email: 'hafsa.nadeem@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 16,
      content: 'Day time ke liye best cream hai, white cast nahi chhorti aur skin pe natural radiance aati hai.'
    },
    {
      author: 'Rabia Basri',
      email: 'rabia.basri@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 6,
      content: '100% original product received. Works great under sunscreen and keeps my skin glowing all day.'
    }
  ],
  'kre-bio-shampoo-conditioner': [
    {
      author: 'Saima Noreen',
      email: 'saima.noreen95@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 15,
      content: 'Rebonding ke baad baal bohat dry ho gaye thay, is combo ne frizz bilkul control kar diya hai. MashAllah best hai.'
    },
    {
      author: 'Daniyal Qureshi',
      email: 'daniyal.qureshi@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 5,
      content: 'Both shampoo and conditioner leave hair smooth and manageable. Worth every rupee.'
    }
  ],
  'gluta-wash': [
    {
      author: 'Sadia Khanum',
      email: 'sadia.khanum@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 18,
      content: 'Face wash karne ke baad skin bilkul khinchi khinchi nahi lagti, balkay soft aur clean feel hoti hai.'
    },
    {
      author: 'Umar Farooq',
      email: 'umar.farooq.fsd@gmail.com',
      rating: 4,
      likes: 1,
      daysAgo: 9,
      content: 'Removes oil and dust properly and brightens dull skin. Good value for money.'
    }
  ],
  '804-hairoil-serum': [
    {
      author: 'Awais Raza',
      email: 'awais.raza804@gmail.com',
      rating: 5,
      likes: 3,
      daysAgo: 23,
      content: 'Naam ki tarah kaam bhi zabardast hai! Thinning areas pe baby hair nazar aana shuru ho gaye hain 1 month mein.'
    },
    {
      author: 'Areeba Khan',
      email: 'areeba.khan.isb@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 12,
      content: 'Non-greasy serum-like feel and reduced my postpartum hair shedding noticeably. Highly recommended!'
    },
    {
      author: 'Faisal Mahmood',
      email: 'faisal.m93@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 4,
      content: 'Original herbal blend, bilkul chipchipa nahi hai. Office jaane se pehle bhi thora sa laga sakte hain.'
    }
  ],
  'no-frac-night-cream': [
    {
      author: 'Shazia Parveen',
      email: 'shazia.parveen90@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 26,
      content: 'Chhaiyan aur purane acne marks pe bohat acha asar kiya hai is cream ne. Koi side effect nahi hua.'
    },
    {
      author: 'Laiba Noor',
      email: 'laiba.noor@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 18,
      content: 'Finally a night cream in Pakistan without harsh bleaching chemicals. My uneven skin tone looks much clearer now.'
    },
    {
      author: 'Sana Waqar',
      email: 'sana.waqar.mlt@gmail.com',
      rating: 4,
      likes: 1,
      daysAgo: 10,
      content: 'Thori quantity hi kaafi hoti hai. 3 weeks mein freckles light hona start ho gayi hain.'
    },
    {
      author: 'Zoya Nadeem',
      email: 'zoya.nadeem@gmail.com',
      rating: 5,
      likes: 0,
      daysAgo: 3,
      content: 'Smooth texture, fast delivery to Multan, and my skin feels much softer every morning.'
    }
  ],
  'almond-oil': [
    {
      author: 'Hina Aslam',
      email: 'hina.aslam@gmail.com',
      rating: 5,
      likes: 3,
      daysAgo: 28,
      content: '100% pure sweet almond oil hai. Raat ko dark circles pe lagane se 2 weeks mein kaafi farq para hai.'
    },
    {
      author: 'Salman Haider',
      email: 'salman.haider@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 19,
      content: 'Cold-pressed quality is obvious from the light nutty aroma. Great for skin massage and baby care too.'
    },
    {
      author: 'Maryam Shafiq',
      email: 'maryam.shafiq.rwp@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 11,
      content: 'Bilkul original badam ka tel hai, koi mineral oil mix nahi hai. Winter dry skin ke liye best.'
    },
    {
      author: 'Taimoor Ali',
      email: 'taimoor.ali@gmail.com',
      rating: 4,
      likes: 0,
      daysAgo: 5,
      content: 'Good bottle packaging with zero leakage. Very satisfied with the purity.'
    }
  ],
  'sesame-oil': [
    {
      author: 'Nadia Kamran',
      email: 'nadia.kamran@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 27,
      content: 'Sardi mein phatee aeryan aur dry hands ke liye raat ko lagaya, 4 din mein skin bilkul soft ho gayi.'
    },
    {
      author: 'Kashif Mehmood',
      email: 'kashif.mehmood@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 16,
      content: 'Pure cold-pressed til ka tel. Using it for joint massage and scalp oiling, works wonderfully.'
    },
    {
      author: 'Samina Gul',
      email: 'samina.gul@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 9,
      content: 'Authentic aroma and rich texture. Much better than what you find in local markets.'
    },
    {
      author: 'Waqas Saleem',
      email: 'waqas.saleem@gmail.com',
      rating: 4,
      likes: 0,
      daysAgo: 4,
      content: 'Acha oil hai, hair roots ko strong karta hai aur premature greying ke liye bhi use kar raha hun.'
    }
  ],
  'pumpkin-seed-oil': [
    {
      author: 'Hassan Raza',
      email: 'hassan.raza.lhr@gmail.com',
      rating: 5,
      likes: 3,
      daysAgo: 25,
      content: 'Original dark green color aur natural smell hai jo pure cold-pressed pumpkin seed oil ki pehchan hai. Hairline pe use kar raha hun.'
    },
    {
      author: 'Zeeshan Ali',
      email: 'zeeshan.ali@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 17,
      content: 'Using this as a natural DHT blocker mixed with rosemary oil. Shedding has noticeably slowed down.'
    },
    {
      author: 'Fariha Pervez',
      email: 'fariha.pervez@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 8,
      content: 'Pakistan mein pure pumpkin seed oil milna mushkil tha, Natura Bliss ka oil 100% genuine hai.'
    },
    {
      author: 'Imran Qadir',
      email: 'imran.qadir@gmail.com',
      rating: 4,
      likes: 0,
      daysAgo: 3,
      content: 'Very pure and concentrated. A few drops go a long way.'
    }
  ],
  'onion-seed-oil': [
    {
      author: 'Noman Farooq',
      email: 'noman.farooq@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 24,
      content: 'Kalonji aur onion seed ka pure extract hai. Weak hair roots ke liye bohat zabardast cheez hai.'
    },
    {
      author: 'Sumbul Rasheed',
      email: 'sumbul.rasheed@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 15,
      content: 'Cold-pressed and completely unrefined. Mixed it with coconut oil for weekly champi and my hair feels thicker.'
    },
    {
      author: 'Adnan Yousaf',
      email: 'adnan.yousaf@gmail.com',
      rating: 4,
      likes: 1,
      daysAgo: 7,
      content: 'Achi quality aur sealed packing mein mila. Hair fall control karne mein helpful hai.'
    },
    {
      author: 'Kinza Tariq',
      email: 'kinza.tariq@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 2,
      content: 'Purest onion seed oil I have tried online in Pakistan. Fast cash on delivery service.'
    }
  ],
  'castor-oil': [
    {
      author: 'Yumna Mansoor',
      email: 'yumna.mansoor@gmail.com',
      rating: 5,
      likes: 4,
      daysAgo: 29,
      content: 'Eyebrows aur eyelashes ke liye liya tha, 3 weeks mein clearly thick feel ho rahi hain. 100% pure aur thick oil hai.'
    },
    {
      author: 'Sarah Khan',
      email: 'sarah.khan.khi@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 20,
      content: 'Authentic hexane-free cold-pressed castor oil. I mix a little with almond oil for my hairline and the results are amazing.'
    },
    {
      author: 'Ahsan Bashir',
      email: 'ahsan.bashir@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 11,
      content: 'Beard patches aur hair edges ke liye use kar raha hun, bohat acha result aa raha hai.'
    },
    {
      author: 'Maida Zubair',
      email: 'maida.zubair@gmail.com',
      rating: 4,
      likes: 1,
      daysAgo: 4,
      content: 'Very thick and pure as castor oil should be. Packaging was leak-proof.'
    }
  ],
  'coconut-oil': [
    {
      author: 'Kulsoom Akram',
      email: 'kulsoom.akram@gmail.com',
      rating: 5,
      likes: 3,
      daysAgo: 26,
      content: 'Bilkul fresh nariyal ki khushboo aati hai. Sardi mein jam jata hai jo is ke 100% pure virgin hone ka saboot hai.'
    },
    {
      author: 'Junaid Ashfaq',
      email: 'junaid.ashfaq@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 16,
      content: 'Extra-virgin cold-pressed coconut oil. Using it for hair conditioning and dry winter skin—zero chemicals.'
    },
    {
      author: 'Sabahat Ilyas',
      email: 'sabahat.ilyas@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 9,
      content: 'Split ends aur frizzy hair ke liye best hai. Wash karne ke baad baal shiny ho jate hain.'
    },
    {
      author: 'Farhan Javed',
      email: 'farhan.javed@gmail.com',
      rating: 4,
      likes: 0,
      daysAgo: 3,
      content: 'Pure quality aur reasonable price. Delivery time pe hui.'
    }
  ],
  'blackseed-oil': [
    {
      author: 'Tariq Mehmood',
      email: 'tariq.mehmood.isb@gmail.com',
      rating: 5,
      likes: 3,
      daysAgo: 28,
      content: 'MashAllah bilkul khalis kalonji ka tel hai. Thori si karwahat aur strong aroma batata hai ke koi milawat nahi hai.'
    },
    {
      author: 'Durdana Malik',
      email: 'durdana.malik@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 19,
      content: 'Helped clear my itchy scalp and stubborn dandruff within two weeks. Pure cold-pressed quality.'
    },
    {
      author: 'Asadullah Khan',
      email: 'asadullah.khan@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 10,
      content: 'Receding hairline aur beard care ke liye rosemary ke sath mix kar ke use kar raha hun. Zabardast hai.'
    },
    {
      author: 'Ramsha Nadeem',
      email: 'ramsha.nadeem@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 4,
      content: '100% authentic and fresh batch. Very happy with Natura Bliss.'
    }
  ],
  'rosemary-oil': [
    {
      author: 'Sajida Parveen',
      email: 'sajida.parveen@gmail.com',
      rating: 5,
      likes: 4,
      daysAgo: 27,
      content: 'Mera second bottle hai! Regular use se hair fall bilkul ruk gaya hai aur parting line pe naye baal aa rahe hain.'
    },
    {
      author: 'Wajahat Ali',
      email: 'wajahat.ali@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 18,
      content: 'Pre-blended cleanly so it does not irritate the scalp. Fresh herbal rosemary scent and super easy to apply.'
    },
    {
      author: 'Hania Farooq',
      email: 'hania.farooq.rwp@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 9,
      content: 'Hard water ki wajah se baal bohat gir rahe thay, is rosemary oil ne bohat help ki hai. Highly recommend!'
    },
    {
      author: 'Muneeb ur Rehman',
      email: 'muneeb.rehman@gmail.com',
      rating: 4,
      likes: 1,
      daysAgo: 3,
      content: 'Good results so far after 3 weeks. Non-greasy and absorbs well into the scalp.'
    }
  ],
  'wild-honey': [
    {
      author: 'Muhammad Ibrahim',
      email: 'm.ibrahim.chk@gmail.com',
      rating: 5,
      likes: 3,
      daysAgo: 25,
      content: 'Bilkul khalis jangli shehad hai, cheeni wala taste bilkul nahi. Chakwal ki quality waqai lajawab hai.'
    },
    {
      author: 'Ayeza Irfan',
      email: 'ayeza.irfan@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 15,
      content: 'Raw, unfiltered wild honey with a rich floral taste. We use it daily with warm water and for DIY face masks.'
    },
    {
      author: 'Danish Iqbal',
      email: 'danish.iqbal@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 8,
      content: 'Original honey milna aaj kal bohat mushkil hai, lekin yeh 100% pure nikla. Dobara zaroor mangwaun ga.'
    },
    {
      author: 'Uzma Shafique',
      email: 'uzma.shafique@gmail.com',
      rating: 5,
      likes: 0,
      daysAgo: 2,
      content: 'Packed very securely in a sturdy jar. Pure aroma and thick consistency.'
    }
  ],
  'desi-ghee': [
    {
      author: 'Chaudhary Arshad',
      email: 'ch.arshad.guj@gmail.com',
      rating: 5,
      likes: 3,
      daysAgo: 22,
      content: 'Ghar ke makhan jaisi khushboo aur danedar texture hai. MashAllah bilkul khalis desi ghee hai.'
    },
    {
      author: 'Noreen Afzal',
      email: 'noreen.afzal@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 14,
      content: 'Rich golden color and authentic aroma. Great for kids, parathas, and traditional winter panjiri.'
    },
    {
      author: 'Fawad Ahmed',
      email: 'fawad.ahmed.lhr@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 7,
      content: 'Packaging mein leak-proof seal thi aur taste bilkul village style pure desi ghee jaisa hai.'
    },
    {
      author: 'Saba Saleem',
      email: 'saba.saleem@gmail.com',
      rating: 4,
      likes: 1,
      daysAgo: 3,
      content: 'Very pure quality. Delivered safely to Lahore.'
    }
  ],
  'olive-oil': [
    {
      author: 'Humayun Ashraf',
      email: 'humayun.ashraf@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 24,
      content: 'Extra-virgin cold-pressed olive oil hai, skin aur hair dono ke liye bohat acha hai. Original taste aur aroma hai.'
    },
    {
      author: 'Maham Sohail',
      email: 'maham.sohail.khi@gmail.com',
      rating: 5,
      likes: 2,
      daysAgo: 15,
      content: 'Super pure and light. I use it for body massage in winter and also drizzle on salads—truly authentic.'
    },
    {
      author: 'Sheheryar Khalid',
      email: 'sheheryar.khalid@gmail.com',
      rating: 5,
      likes: 1,
      daysAgo: 8,
      content: 'Zaitoon ka tel bilkul khalis hai. Bottle ki packing bhi achi thi, koi leakage nahi hui.'
    },
    {
      author: 'Marwa Siddiqui',
      email: 'marwa.siddiqui@gmail.com',
      rating: 4,
      likes: 0,
      daysAgo: 2,
      content: 'Great quality cold-pressed olive oil at a fair price in Pakistan.'
    }
  ]
};

async function seedReviews() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const products = await Product.find({ status: 'published' }).lean();
    const productBySlug = new Map(products.map(p => [p.slug, p]));

    let inserted = 0;
    let skipped = 0;

    for (const [slug, reviews] of Object.entries(REVIEWS_BY_SLUG)) {
      const product = productBySlug.get(slug);
      if (!product) {
        console.warn(`⚠️ Product not found for slug: ${slug}`);
        continue;
      }

      const effectivePrice =
        product.discountprice && product.discountprice < product.price
          ? product.discountprice
          : product.price;

      for (const rev of reviews) {
        const exists = await Comment.findOne({
          productId: product._id,
          author: rev.author,
          content: rev.content
        }).lean();

        if (exists) {
          skipped++;
          continue;
        }

        const reviewDate = new Date(Date.now() - rev.daysAgo * 24 * 60 * 60 * 1000);

        await Comment.create({
          targetType: 'product',
          productId: product._id,
          productName: product.name,
          productPrice: String(effectivePrice || ''),
          reviewImages: [],
          author: rev.author,
          email: rev.email,
          content: rev.content,
          rating: rev.rating,
          date: reviewDate,
          isRead: true,
          hasReply: false,
          reply: null,
          likes: rev.likes || 0,
          dislikes: 0,
          likedBy: [],
          dislikedBy: [],
          isNotified: false
        });
        inserted++;
      }
    }

    console.log(`🎉 Done! Inserted ${inserted} new reviews, skipped ${skipped} existing.`);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedReviews();
