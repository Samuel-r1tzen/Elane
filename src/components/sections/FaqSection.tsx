import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus, ArrowUpRight, HelpCircle, MessageSquare } from 'lucide-react';

import { FaqItem } from '../../types';
import { DEFAULT_FAQS } from '../../data/siteDefaults';

const CATEGORIES = ['ALL', 'SIZING & FIT', 'ORDERS & SHIPPING', 'MATERIALS & CARE', 'ATELIER & SERVICES'] as const;

interface FaqSectionProps {
  onContactClick?: () => void;
  items?: FaqItem[];
}

export const FaqSection: React.FC<FaqSectionProps> = ({
  onContactClick,
  items = DEFAULT_FAQS
}) => {
  const [activeCategory, setActiveCategory] = useState<typeof CATEGORIES[number]>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null);

  const filteredItems = activeCategory === 'ALL'
    ? items
    : items.filter((item) => item.category === activeCategory);

  const toggleItem = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <section
      id="faq-section"
      className="relative w-full bg-[#0B0B0A] text-[#F3F0E9] py-24 md:py-32 px-6 md:px-12 border-t border-[#252422] select-none"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[#252422]">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <HelpCircle className="w-3.5 h-3.5 text-[#A66A45]" />
              <span className="text-xs font-mono tracking-[0.35em] text-[#A66A45] uppercase">
                CLIENT DOSSIER
              </span>
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl uppercase tracking-tight font-light text-[#F3F0E9]">
              FREQUENTLY ASKED QUESTIONS
            </h2>
          </div>

          <p className="text-xs md:text-sm text-[#77736D] max-w-sm font-sans font-light leading-relaxed">
            Essential information regarding our anatomical cuts, international delivery, textile provenance, and bespoke atelier appointments.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap py-8 border-b border-[#252422]/60">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-2 text-[10px] sm:text-xs font-mono tracking-[0.2em] uppercase transition-all duration-200 cursor-pointer border ${
                  isSelected
                    ? 'bg-[#F3F0E9] text-[#0B0B0A] border-[#F3F0E9] font-medium'
                    : 'bg-[#121210] text-[#77736D] hover:text-[#F3F0E9] border-[#252422] hover:border-[#77736D]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* FAQ Accordion List */}
        <div className="divide-y divide-[#252422]">
          {filteredItems.map((item, index) => {
            const isOpen = expandedId === item.id;

            return (
              <div
                key={item.id}
                className="group py-6 md:py-8 transition-colors duration-200"
              >
                <button
                  onClick={() => toggleItem(item.id)}
                  className="w-full text-left flex items-start justify-between gap-6 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-baseline gap-4 md:gap-8">
                    <span className="font-mono text-xs text-[#77736D] tracking-widest tabular-nums shrink-0 pt-1">
                      0{index + 1}
                    </span>
                    <div>
                      <span className="text-[10px] font-mono tracking-[0.25em] text-[#A66A45] uppercase block mb-1.5">
                        {item.category}
                      </span>
                      <h3
                        className={`font-serif text-xl sm:text-2xl md:text-3xl uppercase tracking-wide transition-colors duration-200 ${
                          isOpen
                            ? 'text-[#C9BDAA]'
                            : 'text-[#F3F0E9] group-hover:text-[#C9BDAA]'
                        }`}
                      >
                        {item.question}
                      </h3>
                    </div>
                  </div>

                  <div
                    className={`shrink-0 w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300 ${
                      isOpen
                        ? 'bg-[#C9BDAA] text-[#0B0B0A] border-[#C9BDAA] rotate-180'
                        : 'border-[#252422] text-[#77736D] group-hover:border-[#C9BDAA] group-hover:text-[#F3F0E9]'
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="w-3.5 h-3.5" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pl-8 md:pl-16 pr-4 pt-4 md:pt-6 pb-2">
                        <p className="text-xs sm:text-sm md:text-base text-[#C9BDAA] leading-relaxed font-light font-sans max-w-3xl">
                          {item.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Concierge Assistance Footer Callout */}
        <div className="mt-12 p-8 bg-[#121210] border border-[#252422] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#A66A45] text-xs font-mono tracking-widest uppercase">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>UNANSWERED QUESTIONS?</span>
            </div>
            <p className="font-serif text-2xl text-[#F3F0E9] uppercase">
              SPEAK DIRECTLY WITH THE ATELIER CONCIERGE
            </p>
            <p className="text-xs text-[#77736D] font-sans">
              Our Johannesburg studio team is on hand for bespoke sizing advice, order adjustments, and fabric consultations.
            </p>
          </div>

          {onContactClick && (
            <button
              onClick={onContactClick}
              className="px-6 py-3.5 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-xs font-sans tracking-[0.2em] uppercase font-semibold transition-all duration-300 flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span>CONTACT CONCIERGE</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
