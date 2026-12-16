import { useState } from 'react';
import { FaChevronDown } from 'react-icons/fa';

/**
 * The homepage FAQ accordion, as a standalone list so the collection pages can use the same
 * design. Answers stay in the DOM when collapsed (the collapse is a CSS grid row going to 0fr),
 * which keeps every answer readable to crawlers and answer engines on a prerendered page.
 *
 * `items` accepts either {question, answer} or the collections.js {q, a} shape.
 */
const FaqAccordion = ({ items, idPrefix = 'faq', defaultOpen = 0, className = 'space-y-3.5' }) => {
  const [openIndex, setOpenIndex] = useState(defaultOpen);

  if (!items?.length) return null;

  return (
    <div className={className}>
      {items.map((item, index) => {
        const question = item.question ?? item.q;
        const answer = item.answer ?? item.a;
        const isOpen = openIndex === index;

        return (
          <div
            key={index}
            className={`overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
              isOpen
                ? 'border-[#587a3b]/40 shadow-[0_6px_24px_rgba(88,122,59,0.08)]'
                : 'border-[#E8EFE2] hover:border-[#B2C79E]'
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(prev => (prev === index ? -1 : index))}
              className={`flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left transition-colors duration-200 focus:outline-none ${
                isOpen ? 'bg-[#F5F8F2]' : 'bg-white hover:bg-[#F5F8F2]/60'
              }`}
              aria-expanded={isOpen}
              aria-controls={`${idPrefix}-answer-${index}`}
              id={`${idPrefix}-question-${index}`}
            >
              <span
                className={`pr-4 text-sm font-semibold transition-colors duration-200 sm:text-base ${
                  isOpen ? 'text-[#3b5327]' : 'text-[#17220E]'
                }`}
              >
                {question}
              </span>
              <div
                className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full transition-colors ${
                  isOpen ? 'bg-[#587a3b] text-white' : 'bg-[#F5F8F2] text-[#587a3b]'
                }`}
              >
                <FaChevronDown
                  className={`text-[11px] transition-transform duration-300 ease-in-out ${
                    isOpen ? 'rotate-180 transform' : ''
                  }`}
                />
              </div>
            </button>

            <div
              id={`${idPrefix}-answer-${index}`}
              role="region"
              aria-labelledby={`${idPrefix}-question-${index}`}
              style={{
                display: 'grid',
                gridTemplateRows: isOpen ? '1fr' : '0fr',
                transition: 'grid-template-rows 300ms cubic-bezier(0.4, 0, 0.2, 1), opacity 250ms ease-in-out',
                opacity: isOpen ? 1 : 0,
              }}
            >
              <div className="overflow-hidden">
                <div className="border-t border-[#E8EFE2] bg-white px-5 py-4 text-sm leading-relaxed text-gray-600">
                  {answer}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FaqAccordion;
