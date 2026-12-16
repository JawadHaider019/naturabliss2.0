import { assets } from "../assets/assets";
import Title from './Title';
import { FaCheck } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const WhyChooseUs = () => {
  const keyPoints = [
    '100% Cold-Pressed & Extra-Virgin — mechanically pressed below 35°C without heat or hexane solvents',
    'Certified 0% Chemical Formulation — strictly free from parabens, sulfates (SLS), mineral oils, and phthalates',
    'Complete Ingredient Transparency — honest labeling with zero hidden fragrances or diluted fillers',
    'Proudly Handcrafted in Pakistan — ethically sourced botanical oils crafted in Chakwal, Punjab',
    'Gentle formulations — suited to most skin types, including sensitive and acne-prone skin. Patch test before first use.'
  ];

  return (
    <section className="py-14 sm:py-16 border-t border-gray-100 bg-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 sm:mb-12">
          <Title text1={'WHY CHOOSE'} text2={'NATURA BLISS?'} />
          <p className="text-xs sm:text-sm text-gray-600 max-w-2xl mx-auto">
            Because Your Skin Deserves Pure, Natural, and Honest Care.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div className="relative">
            <img
              src={assets.whyus}
              alt="Natural Skincare Products"
              className="w-full h-80 sm:h-96 object-cover rounded-2xl border border-[#E8EFE2] shadow-[0_8px_30px_rgba(88,122,59,0.08)]"
            />
            <div className="hidden sm:block absolute -bottom-5 left-6 bg-white px-5 py-4 rounded-2xl border border-[#E8EFE2] shadow-md max-w-xs">
              <p className="prata-regular text-sm text-[#17220E]">
                &ldquo;Pure ingredients, visible results&rdquo;
              </p>
            </div>
          </div>

          <div>
            <p className="text-gray-700 leading-relaxed mb-6 text-base sm:text-lg">
              At Natura Bliss, we believe that real skincare comes from purity — not complex formulas. Every product is crafted to bring you closer to nature&apos;s healing power.
            </p>

            <div className="space-y-3.5 mb-6">
              {keyPoints.map((point, index) => (
                <div key={index} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#F5F8F2] border border-[#E8EFE2] flex items-center justify-center flex-shrink-0 mt-0.5">
                    <FaCheck className="text-[11px] text-[#587a3b]" />
                  </span>
                  <span className="text-sm sm:text-base text-gray-700 leading-relaxed">{point}</span>
                </div>
              ))}
            </div>

            <blockquote className="prata-regular text-base sm:text-lg text-[#17220E] leading-relaxed border-l-4 border-[#587a3b] pl-5 py-3.5 bg-[#F5F8F2] rounded-r-xl">
              &ldquo;Nature&apos;s wisdom in every drop, crafted for your well-being&rdquo;
            </blockquote>

            <div className="mt-6">
              <Link
                to="/about"
                className="inline-flex items-center px-6 py-3 bg-[#587a3b] hover:bg-[#486530] active:bg-[#3b5327] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider rounded-lg transition-colors duration-200 shadow-sm"
              >
                Learn More About Our Philosophy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;