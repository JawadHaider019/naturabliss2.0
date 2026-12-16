import { useState } from 'react';
import Title from './Title';
import { FaChevronDown } from 'react-icons/fa';

const FAQ_ITEMS = [
  {
    question: "Does Natura Bliss offer Cash on Delivery (COD) across Pakistan?",
    answer: "Yes! We offer nationwide Cash on Delivery (COD) across all cities and towns in Pakistan, including Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Sialkot, Quetta, and all surrounding districts. You pay in cash directly to the courier rider upon receiving your package."
  },
  {
    question: "How are Natura Bliss cold-pressed oils extracted, and why are they superior?",
    answer: "All Natura Bliss oils (Coconut, Almond, Castor, Sesame, Blackseed, Pumpkin Seed, Rosemary, Olive) are extracted using traditional cold-pressing methods without heat, hexane, mineral oil, or chemical solvents. Pressing without heat helps retain the antioxidants, fatty acids and vitamins that refining and solvent extraction can strip out."
  },
  {
    question: "What is not in Natura Bliss products?",
    answer: "Every formulation is free from parabens, sulfates (SLS/SLES), silicones, synthetic dyes and artificial fragrances. Our oils are single-ingredient and cold-pressed. If you have sensitive or reactive skin, patch test on your inner arm for 24 hours before first use."
  },
  {
    question: "How long does delivery take across Pakistan?",
    answer: "All orders are dispatched within 24 hours. Doorstep delivery takes 2 to 4 business days to major cities (Karachi, Lahore, Islamabad, Rawalpindi) and 3 to 5 business days to other regions. Real-time courier tracking is provided via SMS and WhatsApp."
  },
  {
    question: "Which oil is best for hair fall, dandruff, and rapid hair growth?",
    answer: "For hair growth and thinning hair, we recommend our Cold-Pressed Rosemary Oil infused with Castor Oil or Pumpkin Seed Oil (a natural DHT blocker). For deep root nourishment and dandruff control, our Onion Hair Oil and sulfate-free Herbal Shampoo provide exceptional botanical care."
  },
  {
    question: "What is your return and exchange policy?",
    answer: "We offer a 7-day hassle-free return and exchange guarantee. If an item arrives damaged, defective, or incorrect, contact our WhatsApp support at +92 324 1572294 for an immediate, no-cost replacement."
  }
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleAccordion = (index) => {
    setOpenIndex(prev => (prev === index ? -1 : index));
  };

  return (
    <section className="relative py-14 sm:py-16 border-t border-gray-100 bg-white overflow-hidden" aria-labelledby="faq-heading">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] sm:w-[760px] h-[280px] rounded-full bg-[#587a3b]/10 blur-3xl"
      />
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 sm:mb-12">
          <Title text1={'FREQUENTLY ASKED'} text2={'QUESTIONS'} />
          <p id="faq-heading" className="text-gray-600 max-w-xl mx-auto text-xs sm:text-sm">
            Everything you need to know about our 100% pure organic oils, skincare, and nationwide Pakistan delivery.
          </p>
        </div>

        <div className="space-y-3.5">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`border rounded-2xl overflow-hidden transition-all duration-200 bg-white ${
                  isOpen
                    ? 'border-[#587a3b]/40 shadow-[0_6px_24px_rgba(88,122,59,0.08)]'
                    : 'border-[#E8EFE2] hover:border-[#B2C79E]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(index)}
                  className={`w-full text-left px-5 py-4 flex justify-between items-center transition-colors duration-200 focus:outline-none cursor-pointer ${
                    isOpen ? 'bg-[#F5F8F2]' : 'bg-white hover:bg-[#F5F8F2]/60'
                  }`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                  id={`faq-question-${index}`}
                >
                  <span className={`font-semibold text-sm sm:text-base pr-4 transition-colors duration-200 ${isOpen ? 'text-[#3b5327]' : 'text-[#17220E]'}`}>
                    {item.question}
                  </span>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${isOpen ? 'bg-[#587a3b] text-white' : 'bg-[#F5F8F2] text-[#587a3b]'}`}>
                    <FaChevronDown
                      className={`text-[11px] transition-transform duration-300 ease-in-out ${
                        isOpen ? 'transform rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                {/* Smooth CSS Grid Accordion Collapse/Expand Animation */}
                <div
                  id={`faq-answer-${index}`}
                  role="region"
                  aria-labelledby={`faq-question-${index}`}
                  style={{
                    display: 'grid',
                    gridTemplateRows: isOpen ? '1fr' : '0fr',
                    transition: 'grid-template-rows 300ms cubic-bezier(0.4, 0, 0.2, 1), opacity 250ms ease-in-out',
                    opacity: isOpen ? 1 : 0
                  }}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 py-4 bg-white text-gray-600 text-sm leading-relaxed border-t border-[#E8EFE2]">
                      {item.answer}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Support Help Banner */}
        <div className="mt-8 p-5 rounded-2xl bg-[#F5F8F2] border border-[#E8EFE2] text-center">
          <p className="text-xs sm:text-sm text-[#17220E]">
            Have more questions? Chat with our customer support team in Pakistan on{' '}
            <a
              href="https://wa.me/923241572294"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#587a3b] font-semibold underline underline-offset-4 hover:text-[#3b5327] transition-colors"
            >
              WhatsApp (+92-324-1572294)
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
