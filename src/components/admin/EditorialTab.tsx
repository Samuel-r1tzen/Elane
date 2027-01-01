import React, { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { LookbookLook, JournalArticle, FaqItem, FaqCategory, Product } from '../../types';
import { trenchCoatImg, craftImg } from '../../data/products';
import { TextField, TextAreaField, ImagePicker } from './AdminField';

const FAQ_CATEGORIES: FaqCategory[] = [
  'SIZING & FIT',
  'ORDERS & SHIPPING',
  'MATERIALS & CARE',
  'ATELIER & SERVICES'
];

interface EditorialTabProps {
  products: Product[];
  lookbookItems: LookbookLook[];
  journalArticles: JournalArticle[];
  faqItems: FaqItem[];
  onChangeLookbook: (next: LookbookLook[], summary: string) => void;
  onChangeJournal: (next: JournalArticle[], summary: string) => void;
  onChangeFaqs: (next: FaqItem[], summary: string) => void;
}

export const EditorialTab: React.FC<EditorialTabProps> = ({
  products,
  lookbookItems,
  journalArticles,
  faqItems,
  onChangeLookbook,
  onChangeJournal,
  onChangeFaqs
}) => {
  const [subTab, setSubTab] = useState<'lookbook' | 'journal' | 'faqs'>('lookbook');
  const [selectedLookId, setSelectedLookId] = useState<string>(lookbookItems[0]?.id || '');
  const [selectedArticleId, setSelectedArticleId] = useState<string>(journalArticles[0]?.id || '');

  const activeLook = lookbookItems.find((l) => l.id === selectedLookId) || lookbookItems[0] || null;
  const activeArticle =
    journalArticles.find((a) => a.id === selectedArticleId) || journalArticles[0] || null;

  const handleAddLook = () => {
    const num = String(lookbookItems.length + 1).padStart(2, '0');
    const look: LookbookLook = {
      id: `look-${Date.now()}`,
      number: `LOOK ${num}`,
      title: 'UNTITLED STUDY',
      subtitle: 'EDITORIAL ARCHIVE',
      image: trenchCoatImg,
      aspect: 'portrait',
      quote: 'Form and motion observed in quiet balance.',
      featuredProducts: products[0] ? [products[0].id] : [],
      notes: 'Add styling commentary and silhouette notes for this look.'
    };
    onChangeLookbook([...lookbookItems, look], `Added lookbook entry ${look.number}`);
    setSelectedLookId(look.id);
  };

  const handleAddArticle = () => {
    const article: JournalArticle = {
      id: `essay-${Date.now()}`,
      title: 'UNTITLED ESSAY',
      category: 'EDITORIAL',
      date: 'MARCH 2026',
      readTime: '4 MIN READ',
      image: craftImg,
      excerpt: 'A brief introduction summarizing the perspective of this journal entry.',
      content: ['Write the opening paragraph for this essay here. Separate paragraphs with blank lines.']
    };
    onChangeJournal([article, ...journalArticles], `Added journal essay "${article.title}"`);
    setSelectedArticleId(article.id);
  };

  const handleAddFaq = () => {
    const next: FaqItem = {
      id: `faq-${Date.now()}`,
      category: 'ATELIER & SERVICES',
      question: 'NEW CLIENT QUESTION?',
      answer: 'Write a clear, helpful response for clients visiting the store.'
    };
    onChangeFaqs([...faqItems, next], 'Added new FAQ item');
  };

  const moveFaq = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= faqItems.length) return;
    const next = [...faqItems];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChangeFaqs(next, 'Reordered FAQ items');
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252422] pb-4">
        <div className="flex items-center gap-1.5">
          {([
            { id: 'lookbook', label: `Lookbook (${lookbookItems.length})` },
            { id: 'journal', label: `Journal (${journalArticles.length})` },
            { id: 'faqs', label: `FAQs (${faqItems.length})` }
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 text-[11px] font-mono uppercase tracking-[0.14em] border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                subTab === tab.id
                  ? 'bg-[#F3F0E9] text-[#0B0B0A] border-[#F3F0E9] font-semibold'
                  : 'bg-[#121210] text-[#77736D] border-[#252422] hover:text-[#F3F0E9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={
            subTab === 'lookbook'
              ? handleAddLook
              : subTab === 'journal'
              ? handleAddArticle
              : handleAddFaq
          }
          className="px-4 py-2 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-[11px] font-mono uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>
            {subTab === 'lookbook'
              ? 'Add Look'
              : subTab === 'journal'
              ? 'Add Essay'
              : 'Add FAQ'}
          </span>
        </button>
      </div>

      {/* LOOKBOOK EDITOR */}
      {subTab === 'lookbook' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-[#121210] border border-[#252422] divide-y divide-[#252422]">
            {lookbookItems.length === 0 ? (
              <p className="p-6 text-xs text-[#77736D]">No lookbook entries yet.</p>
            ) : (
              lookbookItems.map((look) => (
                <button
                  key={look.id}
                  onClick={() => setSelectedLookId(look.id)}
                  className={`w-full text-left p-3.5 flex items-center gap-3 transition-colors cursor-pointer ${
                    activeLook?.id === look.id ? 'bg-[#1A1A17]' : 'hover:bg-[#161614]'
                  }`}
                >
                  <img
                    src={look.image}
                    alt={look.title}
                    className="w-10 h-12 object-cover border border-[#252422] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono text-[#A66A45]">{look.number}</p>
                    <p className="text-xs font-sans text-[#F3F0E9] truncate">{look.title}</p>
                    <p className="text-[10px] text-[#77736D] truncate">{look.subtitle}</p>
                  </div>
                </button>
              ))
            )}
          </div>

          {activeLook && (
            <div className="lg:col-span-8 bg-[#121210] border border-[#252422]">
              <div className="px-5 py-4 border-b border-[#252422] flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl uppercase text-[#F3F0E9]">
                  {activeLook.number} · {activeLook.title}
                </h3>
                <button
                  onClick={() => {
                    const remaining = lookbookItems.filter((l) => l.id !== activeLook.id);
                    onChangeLookbook(remaining, `Deleted lookbook entry ${activeLook.number}`);
                    setSelectedLookId(remaining[0]?.id || '');
                  }}
                  className="px-3 py-1.5 border border-[#252422] hover:border-[#EF4444] text-[10px] font-mono uppercase text-[#77736D] hover:text-[#EF4444] flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <TextField
                    label="Look Number"
                    value={activeLook.number}
                    onChange={(v) =>
                      onChangeLookbook(
                        lookbookItems.map((l) => (l.id === activeLook.id ? { ...l, number: v } : l)),
                        `Updated ${activeLook.number}`
                      )
                    }
                  />
                  <TextField
                    label="Title"
                    value={activeLook.title}
                    onChange={(v) =>
                      onChangeLookbook(
                        lookbookItems.map((l) => (l.id === activeLook.id ? { ...l, title: v } : l)),
                        `Updated lookbook title`
                      )
                    }
                  />
                  <TextField
                    label="Subtitle"
                    value={activeLook.subtitle}
                    onChange={(v) =>
                      onChangeLookbook(
                        lookbookItems.map((l) => (l.id === activeLook.id ? { ...l, subtitle: v } : l)),
                        `Updated ${activeLook.number} subtitle`
                      )
                    }
                  />
                </div>
                <TextField
                  label="Editorial Quote"
                  value={activeLook.quote}
                  onChange={(v) =>
                    onChangeLookbook(
                      lookbookItems.map((l) => (l.id === activeLook.id ? { ...l, quote: v } : l)),
                      `Updated ${activeLook.number} quote`
                    )
                  }
                />
                <TextAreaField
                  label="Styling Notes"
                  rows={3}
                  value={activeLook.notes}
                  onChange={(v) =>
                    onChangeLookbook(
                      lookbookItems.map((l) => (l.id === activeLook.id ? { ...l, notes: v } : l)),
                      `Updated ${activeLook.number} notes`
                    )
                  }
                />
                <div className="space-y-2">
                  <label className="block text-[11px] font-sans tracking-[0.14em] uppercase text-[#C9BDAA]">
                    Featured Products
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {products.map((product) => {
                      const active = activeLook.featuredProducts.includes(product.id);
                      return (
                        <button
                          key={product.id}
                          type="button"
                          onClick={() => {
                            const nextIds = active
                              ? activeLook.featuredProducts.filter((id) => id !== product.id)
                              : [...activeLook.featuredProducts, product.id];
                            onChangeLookbook(
                              lookbookItems.map((l) =>
                                l.id === activeLook.id ? { ...l, featuredProducts: nextIds } : l
                              ),
                              `Updated featured pieces for ${activeLook.number}`
                            );
                          }}
                          className={`px-2.5 py-1.5 text-[10px] font-mono border cursor-pointer ${
                            active
                              ? 'bg-[#C9BDAA] text-[#0B0B0A] border-[#C9BDAA] font-semibold'
                              : 'bg-[#0B0B0A] text-[#77736D] border-[#252422] hover:text-[#F3F0E9]'
                          }`}
                        >
                          {product.code} {product.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <ImagePicker
                  label="Look Image"
                  value={activeLook.image}
                  onChange={(v) =>
                    onChangeLookbook(
                      lookbookItems.map((l) => (l.id === activeLook.id ? { ...l, image: v } : l)),
                      `Updated ${activeLook.number} image`
                    )
                  }
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* JOURNAL EDITOR */}
      {subTab === 'journal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-[#121210] border border-[#252422] divide-y divide-[#252422]">
            {journalArticles.length === 0 ? (
              <p className="p-6 text-xs text-[#77736D]">No journal essays yet.</p>
            ) : (
              journalArticles.map((article) => (
                <button
                  key={article.id}
                  onClick={() => setSelectedArticleId(article.id)}
                  className={`w-full text-left p-3.5 flex items-center gap-3 transition-colors cursor-pointer ${
                    activeArticle?.id === article.id ? 'bg-[#1A1A17]' : 'hover:bg-[#161614]'
                  }`}
                >
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-10 h-10 object-cover border border-[#252422] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono text-[#A66A45]">{article.category}</p>
                    <p className="text-xs font-sans text-[#F3F0E9] truncate">{article.title}</p>
                    <p className="text-[10px] text-[#77736D] font-mono">
                      {article.date} · {article.readTime}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>

          {activeArticle && (
            <div className="lg:col-span-8 bg-[#121210] border border-[#252422]">
              <div className="px-5 py-4 border-b border-[#252422] flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl uppercase text-[#F3F0E9] truncate">
                  {activeArticle.title}
                </h3>
                <button
                  onClick={() => {
                    const remaining = journalArticles.filter((a) => a.id !== activeArticle.id);
                    onChangeJournal(remaining, `Deleted journal essay "${activeArticle.title}"`);
                    setSelectedArticleId(remaining[0]?.id || '');
                  }}
                  className="px-3 py-1.5 border border-[#252422] hover:border-[#EF4444] text-[10px] font-mono uppercase text-[#77736D] hover:text-[#EF4444] flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
              <div className="p-5 space-y-4">
                <TextField
                  label="Essay Title"
                  value={activeArticle.title}
                  onChange={(v) =>
                    onChangeJournal(
                      journalArticles.map((a) =>
                        a.id === activeArticle.id ? { ...a, title: v } : a
                      ),
                      `Updated journal title`
                    )
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <TextField
                    label="Category"
                    value={activeArticle.category}
                    onChange={(v) =>
                      onChangeJournal(
                        journalArticles.map((a) =>
                          a.id === activeArticle.id ? { ...a, category: v } : a
                        ),
                        `Updated journal category`
                      )
                    }
                  />
                  <TextField
                    label="Date Label"
                    value={activeArticle.date}
                    onChange={(v) =>
                      onChangeJournal(
                        journalArticles.map((a) =>
                          a.id === activeArticle.id ? { ...a, date: v } : a
                        ),
                        `Updated journal date`
                      )
                    }
                  />
                  <TextField
                    label="Read Time"
                    value={activeArticle.readTime}
                    onChange={(v) =>
                      onChangeJournal(
                        journalArticles.map((a) =>
                          a.id === activeArticle.id ? { ...a, readTime: v } : a
                        ),
                        `Updated journal read time`
                      )
                    }
                  />
                </div>
                <TextAreaField
                  label="Excerpt"
                  rows={2}
                  value={activeArticle.excerpt}
                  onChange={(v) =>
                    onChangeJournal(
                      journalArticles.map((a) =>
                        a.id === activeArticle.id ? { ...a, excerpt: v } : a
                      ),
                      `Updated journal excerpt`
                    )
                  }
                />
                <TextAreaField
                  label="Body Paragraphs"
                  rows={8}
                  value={activeArticle.content.join('\n\n')}
                  onChange={(v) => {
                    const paragraphs = v
                      .split(/\n\s*\n/)
                      .map((p) => p.trim())
                      .filter(Boolean);
                    onChangeJournal(
                      journalArticles.map((a) =>
                        a.id === activeArticle.id ? { ...a, content: paragraphs } : a
                      ),
                      `Updated journal essay copy`
                    );
                  }}
                  helper="Leave a blank line between paragraphs."
                />
                <ImagePicker
                  label="Cover Image"
                  value={activeArticle.image}
                  onChange={(v) =>
                    onChangeJournal(
                      journalArticles.map((a) =>
                        a.id === activeArticle.id ? { ...a, image: v } : a
                      ),
                      `Updated journal cover image`
                    )
                  }
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* FAQ EDITOR */}
      {subTab === 'faqs' && (
        <div className="space-y-4">
          {faqItems.length === 0 ? (
            <div className="bg-[#121210] border border-[#252422] p-10 text-center text-xs text-[#77736D]">
              No FAQs configured. Click "Add FAQ" to create one.
            </div>
          ) : (
            faqItems.map((item, idx) => (
              <div key={item.id} className="bg-[#121210] border border-[#252422] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#252422]">
                  <span className="font-mono text-xs text-[#A66A45] tabular-nums">
                    FAQ {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveFaq(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 border border-[#252422] text-[#77736D] hover:text-[#F3F0E9] disabled:opacity-30 cursor-pointer"
                      aria-label="Move FAQ up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveFaq(idx, 1)}
                      disabled={idx === faqItems.length - 1}
                      className="p-1.5 border border-[#252422] text-[#77736D] hover:text-[#F3F0E9] disabled:opacity-30 cursor-pointer"
                      aria-label="Move FAQ down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeFaqs(
                          faqItems.filter((f) => f.id !== item.id),
                          `Deleted FAQ ${idx + 1}`
                        )
                      }
                      className="p-1.5 border border-[#252422] text-[#77736D] hover:text-[#EF4444] hover:border-[#EF4444] cursor-pointer"
                      aria-label="Delete FAQ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-sans tracking-[0.14em] uppercase text-[#C9BDAA]">
                      Category
                    </label>
                    <select
                      value={item.category}
                      onChange={(e) =>
                        onChangeFaqs(
                          faqItems.map((f) =>
                            f.id === item.id
                              ? { ...f, category: e.target.value as FaqCategory }
                              : f
                          ),
                          `Updated FAQ category`
                        )
                      }
                      className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2 text-xs text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none cursor-pointer"
                    >
                      {FAQ_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <TextField
                      label="Question"
                      value={item.question}
                      onChange={(v) =>
                        onChangeFaqs(
                          faqItems.map((f) =>
                            f.id === item.id ? { ...f, question: v } : f
                          ),
                          `Updated FAQ question`
                        )
                      }
                    />
                  </div>
                </div>
                <TextAreaField
                  label="Answer"
                  rows={3}
                  value={item.answer}
                  onChange={(v) =>
                    onChangeFaqs(
                      faqItems.map((f) =>
                        f.id === item.id ? { ...f, answer: v } : f
                      ),
                      `Updated FAQ answer`
                    )
                  }
                />
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
