import Title from '../components/Title';
import { assets } from '../assets/assets';
import { FaLeaf, FaHands, FaShieldAlt, FaRecycle, FaQuoteLeft, FaSeedling, FaHeart, FaEye } from 'react-icons/fa';
import Testimonial from '../components/Testimonial';
import NewsletterBox from '../components/NewsletterBox';
import SEO from '../components/SEO';
import Breadcrumbs from '../components/Breadcrumbs';
import { useState, useEffect } from 'react';

const About = () => {
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  // Fetch team members from backend API
  const fetchTeamMembers = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${backendUrl}/api/teams`);

      if (!response.ok) {
        throw new Error(`Failed to fetch team members: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        const activeMembers = data.data
          .filter(member => member.isActive !== false)
          .sort((a, b) => (a.order || 0) - (b.order || 0));

        setTeamMembers(activeMembers);
      } else {
        throw new Error(data.message || 'Failed to fetch team members');
      }
    } catch (err) {
      console.error('Error fetching team members:', err);
      setError(err.message);
      setTeamMembers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  return (
    <div className="w-full bg-white border-t border-gray-100">
      <SEO
        title="About Us - Pakistan's Trusted Organic Skincare Brand"
        description="Learn about Natura Bliss, our workshop in Talagang, Chakwal District, Pakistan, and how we cold-press oils and handmake herbal skincare without parabens, sulfates or mineral oil."
        canonical="https://naturabliss.pk/about"
      />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-3">
        <Breadcrumbs items={[{ label: 'About Us' }]} />
      </div>
      {/* Hero Banner */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-[#17220E]/85 via-[#17220E]/45 to-[#17220E]/20 z-10"></div>
        <img
          className="w-full h-[55vh] sm:h-[65vh] object-cover"
          src={assets.about_img}
          alt="Natura Bliss cold-pressed oils and handmade herbal skincare from Talagang, Pakistan"
        />
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center text-white px-4">
          <span className="inline-block rounded-full bg-white/15 backdrop-blur-sm border border-white/25 px-4 py-1 text-xs font-semibold uppercase tracking-widest mb-5">
            Talagang, Chakwal · 100% Pure Organic
          </span>
          <h1 className="prata-regular text-5xl sm:text-7xl lg:text-8xl mb-5 tracking-tight">
            NATURA BLISS
          </h1>
          <p className="text-lg sm:text-2xl font-light max-w-2xl leading-relaxed text-white/95">
            &ldquo;Jahan Khusboo Hai Kudrat Ki&rdquo; — Where Nature&apos;s Fragrance Lives
          </p>
          <div className="w-20 h-0.5 bg-white/70 mt-7 rounded-full"></div>
        </div>
      </div>

      {/* Editorial Introduction */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="text-center mb-10">
          <div className="inline-block rounded-full bg-[#F5F8F2] border border-[#D2DEC5] px-4 py-1 mb-5">
            <span className="text-xs font-semibold text-[#3b5327] uppercase tracking-widest">Featured Story</span>
          </div>
          <h2 className="prata-regular text-3xl sm:text-4xl md:text-5xl text-[#17220E] mb-5 leading-tight">
            The Story Behind Pakistan&apos;s All Natural Personal Care Brand
          </h2>
          <div className="flex justify-center items-center space-x-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
            <span>Feature</span>
            <span className="w-1 h-1 bg-[#587a3b] rounded-full"></span>
            <span>Organic Skincare</span>
            <span className="w-1 h-1 bg-[#587a3b] rounded-full"></span>
            <span>Natural Beauty</span>
          </div>
        </div>

        {/* Main Editorial Content */}
        <div className="max-w-none">
          <div className="flex mb-8">
            <div className="prata-regular text-6xl md:text-7xl text-[#587a3b] float-left mr-4 mt-1 leading-none">F</div>
            <p className="text-gray-700 text-base sm:text-lg leading-relaxed">
              or years, we searched for personal care products that were truly natural — soaps, shampoos, and creams that were free from harsh chemicals and gentle enough for daily use. But every time we read the ingredients behind so-called &ldquo;organic&rdquo; and &ldquo;gentle&rdquo; products, the truth was disappointing — artificial fragrances, preservatives, and harsh synthetics hiding behind beautiful labels.
            </p>
          </div>

          {/* Pull Quote */}
          <div className="my-10 p-6 sm:p-8 rounded-2xl bg-[#F5F8F2] border border-[#E8EFE2] border-l-4 border-l-[#587a3b]">
            <FaQuoteLeft className="text-[#587a3b] text-2xl mb-3" />
            <p className="text-[#17220E] italic text-lg sm:text-xl leading-relaxed font-light">
              &ldquo;We knew there had to be a better way — something real, pure, and honest. So, we began to experiment.&rdquo;
            </p>
          </div>

          <p className="text-gray-700 leading-relaxed mb-8 text-base">
            From <strong className="text-[#17220E]">charcoal for detox</strong> and <strong className="text-[#17220E]">neem for cleansing</strong>, to <strong className="text-[#17220E]">coconut oil for nourishment</strong> and <strong className="text-[#17220E]">herbal extracts for healing</strong>, we tested, failed, and tried again — until we discovered the perfect balance between nature and care.
          </p>

          <div className="grid md:grid-cols-2 gap-8 my-12">
            <div className="rounded-2xl border border-[#E8EFE2] bg-white p-6 sm:p-8">
              <h3 className="prata-regular text-2xl text-[#17220E] mb-4 pb-3 border-b border-[#E8EFE2]">Our Founding Belief</h3>
              <p className="text-gray-700 leading-relaxed mb-4 text-sm sm:text-base">
                And that&apos;s how <strong className="text-[#17220E]">Natura Bliss</strong> was born — not from a business plan, but from a belief:
                <br />
                <em className="text-[#3b5327] font-medium">&ldquo;Logo ko harmful chemicals se bachana aur unhe wapas kudrat ke qarib lana.&rdquo;</em>
              </p>
              <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                Today, <strong className="text-[#17220E]">Natura Bliss</strong> handcrafts <strong className="text-[#17220E]">cold-pressed oils, herbal haircare and natural skincare</strong> in small batches, formulated <strong className="text-[#17220E]">without parabens, sulfates or mineral oil</strong>, to nourish and protect your skin and hair.
              </p>
            </div>
            <div className="rounded-2xl bg-[#F5F8F2] p-6 sm:p-8 border border-[#E8EFE2] flex flex-col justify-center">
              <FaQuoteLeft className="text-[#587a3b] text-2xl mb-4" />
              <p className="text-[#17220E] italic text-lg leading-relaxed">
                &ldquo;What nature creates is what&apos;s best for humanity. Your skin&apos;s best friend is nature — and we&apos;re just the messenger helping you reconnect.&rdquo;
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Our Philosophy */}
      <div className="bg-[#F5F8F2] py-16 sm:py-20 border-y border-[#E8EFE2]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Title text1={'OUR'} text2={'PHILOSOPHY'} />
            <p className="text-gray-600 max-w-2xl mx-auto mt-1">Real beauty comes from purity — not perfection</p>
          </div>

          <div className="grid md:grid-cols-2 gap-10 lg:gap-14 items-center max-w-6xl mx-auto">
            <div>
              <p className="text-gray-700 leading-relaxed mb-5 text-base sm:text-lg">
                At Natura Bliss, we believe that real beauty comes from purity — not perfection. Every soap, cream, and oil is made by hand, with love and care, using 100% organic, naturally derived ingredients.
              </p>
              <p className="text-gray-700 leading-relaxed mb-5 text-sm sm:text-base">
                Each formula carries nature&apos;s strength — <strong className="text-[#17220E]">amla, neem, aloe vera, rice, coconut oil, and essential oils</strong> — chosen for their healing power and timeless effectiveness.
              </p>
              <blockquote className="prata-regular text-lg sm:text-xl text-[#17220E] italic leading-relaxed border-l-4 border-[#587a3b] bg-white rounded-r-xl pl-5 pr-4 py-4">
                &ldquo;Jo cheez nature ne banai hai, wo hi insaan ke liye behtareen hai.&rdquo;
              </blockquote>
              <p className="text-gray-700 leading-relaxed mt-5 text-sm sm:text-base">
                Our products aren&apos;t luxury items — they&apos;re a way of life. A reminder that what&apos;s natural will always be best for you.
              </p>
            </div>
            <div className="relative">
              <img
                src={assets.about_img3}
                alt="Natura Bliss Natural Ingredients"
                className="w-full h-96 object-cover rounded-2xl border border-[#E8EFE2]"
              />
              <div className="hidden sm:block absolute -bottom-5 -left-5 bg-white p-5 rounded-2xl border border-[#E8EFE2] shadow-sm max-w-xs">
                <p className="text-sm text-[#3b5327] italic font-medium">
                  &ldquo;Handmade with love, powered by nature&apos;s purest ingredients&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Our Mission Section */}
      <div className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <Title text1={'OUR'} text2={'MISSION'} />
          <div className="mt-4 rounded-2xl bg-[#F5F8F2] border border-[#E8EFE2] p-6 sm:p-10 text-center">
            <p className="text-[#17220E] text-lg sm:text-xl leading-relaxed font-light italic">
              To create pure, handmade, and sustainable personal care products that protect your skin, respect the planet, and bring you closer to the essence of nature.
            </p>
          </div>
        </div>
      </div>

      {/* Our Promise */}
      <div className="bg-white py-16 border-t border-gray-100">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Title text1={'OUR'} text2={'PROMISE'} />
            <p className="text-gray-600 max-w-2xl mx-auto mt-1">Our commitment to purity, transparency, and your wellbeing</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-7 rounded-2xl border border-[#E8EFE2] text-center group hover:border-[#587a3b] hover:shadow-sm transition-all">
              <div className="w-14 h-14 bg-[#F5F8F2] border border-[#E8EFE2] rounded-full flex items-center justify-center mx-auto mb-5 group-hover:bg-[#587a3b] transition-colors">
                <FaShieldAlt className="text-[#587a3b] group-hover:text-white text-xl transition-colors" />
              </div>
              <h3 className="prata-regular text-lg text-[#17220E] mb-2.5">No Parabens, Sulfates or Mineral Oil</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                No parabens, sulfates, silicones, or artificial colors.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-[#E8EFE2] text-center group hover:border-[#587a3b] hover:shadow-sm transition-all">
              <div className="w-14 h-14 bg-[#F5F8F2] border border-[#E8EFE2] rounded-full flex items-center justify-center mx-auto mb-5 group-hover:bg-[#587a3b] transition-colors">
                <FaSeedling className="text-[#587a3b] group-hover:text-white text-xl transition-colors" />
              </div>
              <h3 className="prata-regular text-lg text-[#17220E] mb-2.5">Certified Organic</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Made from plant-based, eco-friendly ingredients.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-[#E8EFE2] text-center group hover:border-[#587a3b] hover:shadow-sm transition-all">
              <div className="w-14 h-14 bg-[#F5F8F2] border border-[#E8EFE2] rounded-full flex items-center justify-center mx-auto mb-5 group-hover:bg-[#587a3b] transition-colors">
                <FaRecycle className="text-[#587a3b] group-hover:text-white text-xl transition-colors" />
              </div>
              <h3 className="prata-regular text-lg text-[#17220E] mb-2.5">Sustainable &amp; Honest</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Eco-conscious packaging and ethical sourcing.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-[#E8EFE2] text-center group hover:border-[#587a3b] hover:shadow-sm transition-all">
              <div className="w-14 h-14 bg-[#F5F8F2] border border-[#E8EFE2] rounded-full flex items-center justify-center mx-auto mb-5 group-hover:bg-[#587a3b] transition-colors">
                <FaEye className="text-[#587a3b] group-hover:text-white text-xl transition-colors" />
              </div>
              <h3 className="prata-regular text-lg text-[#17220E] mb-2.5">Transparency Always</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                You deserve to know what touches your skin.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Movement Section */}
      <div className="bg-[#587a3b] text-white py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="prata-regular text-3xl md:text-4xl mb-6">A Movement Toward Clean Beauty</h2>
          <p className="text-lg sm:text-xl leading-relaxed mb-6 text-white/95 max-w-3xl mx-auto font-light">
            Natura Bliss isn&apos;t just a brand — it&apos;s a movement. A movement for clean, honest, and effective self-care. When you choose Natura Bliss, you choose to protect your body, cherish the planet, and celebrate beauty in its truest, most natural form.
          </p>
          <div className="w-20 h-0.5 bg-white/50 mx-auto mb-6 rounded-full"></div>
          <p className="text-xl sm:text-2xl text-white/95 font-light">
            Welcome to a world where nature takes care of you.
          </p>
        </div>
      </div>

      {/* Why Choose Us */}
      <div className="py-16 sm:py-20 bg-[#F5F8F2]/60 border-b border-[#E8EFE2]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Title text1={'WHY CHOOSE'} text2={'NATURA BLISS'} />
            <p className="text-gray-600 max-w-2xl mx-auto mt-1">Experience the difference of truly natural personal care</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-7 rounded-2xl border border-[#E8EFE2] text-center group hover:border-[#587a3b] transition-all">
              <div className="w-14 h-14 bg-[#F5F8F2] border border-[#E8EFE2] rounded-full flex items-center justify-center mx-auto mb-5 group-hover:bg-[#587a3b] transition-colors">
                <FaLeaf className="text-[#587a3b] group-hover:text-white text-xl transition-colors" />
              </div>
              <h3 className="prata-regular text-lg text-[#17220E] mb-2.5">Plant-Based Ingredients</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Plant-derived ingredients, with no synthetic dyes or artificial additives.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-[#E8EFE2] text-center group hover:border-[#587a3b] transition-all">
              <div className="w-14 h-14 bg-[#F5F8F2] border border-[#E8EFE2] rounded-full flex items-center justify-center mx-auto mb-5 group-hover:bg-[#587a3b] transition-colors">
                <FaHands className="text-[#587a3b] group-hover:text-white text-xl transition-colors" />
              </div>
              <h3 className="prata-regular text-lg text-[#17220E] mb-2.5">Handmade with Care</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Each product carefully crafted by hand with love and attention to detail.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-[#E8EFE2] text-center group hover:border-[#587a3b] transition-all">
              <div className="w-14 h-14 bg-[#F5F8F2] border border-[#E8EFE2] rounded-full flex items-center justify-center mx-auto mb-5 group-hover:bg-[#587a3b] transition-colors">
                <FaShieldAlt className="text-[#587a3b] group-hover:text-white text-xl transition-colors" />
              </div>
              <h3 className="prata-regular text-lg text-[#17220E] mb-2.5">Safe for All Skin</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Gentle formulas suitable for all skin types, including sensitive skin.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-[#E8EFE2] text-center group hover:border-[#587a3b] transition-all">
              <div className="w-14 h-14 bg-[#F5F8F2] border border-[#E8EFE2] rounded-full flex items-center justify-center mx-auto mb-5 group-hover:bg-[#587a3b] transition-colors">
                <FaHeart className="text-[#587a3b] group-hover:text-white text-xl transition-colors" />
              </div>
              <h3 className="prata-regular text-lg text-[#17220E] mb-2.5">Visible Results</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Experience the transformative power of nature with noticeable benefits.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Meet the Team */}
      {teamMembers.length > 0 && <div className="py-16 sm:py-20 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="inline-block text-xs font-semibold text-[#3b5327] uppercase tracking-widest mb-2">The People Behind</span>
            <div>
              <Title text1={'MEET'} text2={'OUR TEAM'} />
            </div>
            <p className="text-gray-600 max-w-2xl mx-auto mt-1">The passionate individuals dedicated to bringing you nature&apos;s purest offerings</p>
          </div>

          {error && (
            <div className="text-center mb-8">
              <div className="inline-flex items-center px-4 py-2 bg-red-50 border border-red-200 rounded-xl">
                <span className="text-red-600 text-sm">Unable to load team members: {error}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {loading ? (
              Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="bg-white rounded-2xl border border-[#E8EFE2] overflow-hidden animate-pulse">
                  <div className="h-80 w-full bg-[#F5F8F2]"></div>
                  <div className="p-6">
                    <div className="h-6 bg-[#F5F8F2] rounded mb-3"></div>
                    <div className="h-4 bg-[#F5F8F2] rounded mb-4 w-3/4"></div>
                    <div className="space-y-2">
                      <div className="h-3 bg-[#F5F8F2] rounded"></div>
                      <div className="h-3 bg-[#F5F8F2] rounded w-2/3"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : teamMembers.length === 0 ? (
              <div className="col-span-full text-center py-16 rounded-2xl border border-[#E8EFE2] bg-[#F5F8F2]">
                <h3 className="prata-regular text-xl text-[#17220E] mb-2">No Team Members Yet</h3>
                <p className="text-gray-500 text-sm">Our amazing team information will be displayed here soon.</p>
              </div>
            ) : (
              teamMembers.map((member) => (
                <div key={member._id} className="bg-white rounded-2xl border border-[#E8EFE2] overflow-hidden group hover:border-[#587a3b] hover:shadow-md transition-all duration-300">
                  <div className="relative overflow-hidden bg-[#F5F8F2]">
                    <img
                      className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-500"
                      src={member.image?.url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'}
                      alt={member.name}
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60';
                      }}
                    />
                  </div>
                  <div className="p-6 text-center">
                    <h3 className="prata-regular text-xl text-[#17220E] mb-2">{member.name}</h3>
                    <div className="mb-3">
                      <span className="inline-block rounded-full bg-[#F5F8F2] border border-[#D2DEC5] px-3 py-0.5 text-xs font-semibold text-[#3b5327] uppercase tracking-wide">
                        {member.role}
                      </span>
                    </div>
                    {member.description && (
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {member.description}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>}

      {/* Closing Signature */}
      <div className="max-w-2xl mx-auto px-6 py-14 text-center border-t border-gray-100">
        <p className="text-gray-600 text-base sm:text-lg mb-6">Thank you for trusting us. Here&apos;s to skin that feels great, looks radiant and lives naturally.</p>
        <div className="border-t border-[#E8EFE2] pt-6">
          <p className="prata-regular text-[#17220E] text-xl">With gratitude,</p>
          <p className="text-[#3b5327] text-sm font-medium mt-1">The Natura Bliss Team</p>
        </div>
      </div>

      <Testimonial />
      <NewsletterBox />
    </div>
  );
};

export default About;