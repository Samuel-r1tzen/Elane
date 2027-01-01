import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  Product,
  LookbookLook,
  JournalArticle,
  FaqItem,
  CartItem,
  SessionOrder,
  SiteContent,
  ChangeLogEntry,
  SectionVisibility
} from '../../types';
import { ToggleRow } from './AdminField';

type AdminTab = 'overview' | 'pages' | 'products' | 'editorial' | 'orders' | 'session';

interface OverviewTabProps {
  products: Product[];
  lookbookItems: LookbookLook[];
  journalArticles: JournalArticle[];
  faqItems: FaqItem[];
  cartItems: CartItem[];
  orders: SessionOrder[];
  siteContent: SiteContent;
  changeLog: ChangeLogEntry[];
  onToggleSection: (key: keyof SectionVisibility, next: boolean) => void;
  onJumpTab: (tab: AdminTab) => void;
  onPreviewHome: () => void;
}

const SECTION_LABELS: { key: keyof SectionVisibility; label: string; description: string }[] = [
  { key: 'marquee', label: 'Brand Philosophy Marquee', description: 'Scrolling editorial word ribbon under the hero.' },
  { key: 'newForm', label: 'The New Form', description: 'Full-width thesis section with animated typography.' },
  { key: 'philosophy', label: 'Brand Philosophy', description: 'Ivory manifesto section and three design pillars.' },
  { key: 'newArrivals', label: 'New Arrivals Grid', description: 'Featured four-piece preview row.' },
  { key: 'essentials', label: 'Essentials Carousel', description: 'Horizontal swipeable collection spotlight.' },
  { key: 'categories', label: 'Collection Categories', description: 'Five-column category showcase with live counts.' },
  { key: 'campaign', label: 'Campaign 01 Motion', description: 'Full-bleed monochrome editorial statement.' },
  { key: 'lookbook', label: 'The Lookbook', description: 'Asymmetrical styling essay gallery.' },
  { key: 'journal', label: 'The Journal', description: 'Editorial essays and critique grid.' },
  { key: 'faq', label: 'Client FAQs', description: 'Filterable accordion answering client questions.' }
];

export const OverviewTab: React.FC<OverviewTabProps> = ({
  products,
  lookbookItems,
  journalArticles,
  faqItems,
  cartItems,
  orders,
  siteContent,
  changeLog,
  onToggleSection,
  onJumpTab,
  onPreviewHome
}) => {
  const catalogValue = products.reduce((sum, p) => sum + p.price, 0);
  const avgPrice = products.length > 0 ? Math.round(catalogValue / products.length) : 0;
  const bagUnits = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const sessionRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const visibleSectionCount = Object.values(siteContent.sectionVisibility).filter(Boolean).length;

  const stats = [
    { label: 'Catalog Pieces', value: String(products.length), meta: `R${avgPrice.toLocaleString()} avg` },
    { label: 'Catalog Value', value: `R${catalogValue.toLocaleString()}`, meta: `${products.filter((p) => p.isNewArrival).length} new arrivals` },
    { label: 'Editorial Items', value: String(lookbookItems.length + journalArticles.length), meta: `${lookbookItems.length} looks · ${journalArticles.length} essays` },
    { label: 'Session Orders', value: String(orders.length), meta: orders.length > 0 ? `R${sessionRevenue.toLocaleString()} total` : `${bagUnits} in bag` }
  ];

  return (
    <div className="space-y-8">
      {/* KPI Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#252422] divide-x divide-y lg:divide-y-0 divide-[#252422] bg-[#121210]">
        {stats.map((stat) => (
          <div key={stat.label} className="p-5 sm:p-6">
            <p className="text-[11px] font-sans tracking-[0.14em] uppercase text-[#77736D]">
              {stat.label}
            </p>
            <p className="font-mono text-2xl sm:text-3xl text-[#F3F0E9] tabular-nums mt-2">
              {stat.value}
            </p>
            <p className="text-[11px] font-mono text-[#C9BDAA] mt-1 tabular-nums">
              {stat.meta}
            </p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => onJumpTab('pages')}
          className="px-4 py-2.5 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-xs font-sans tracking-[0.18em] uppercase font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          Edit Pages
        </button>
        <button
          onClick={() => onJumpTab('products')}
          className="px-4 py-2.5 border border-[#252422] hover:border-[#C9BDAA] text-[#F3F0E9] text-xs font-sans tracking-[0.18em] uppercase transition-colors cursor-pointer whitespace-nowrap"
        >
          Manage Inventory
        </button>
        <button
          onClick={() => onJumpTab('editorial')}
          className="px-4 py-2.5 border border-[#252422] hover:border-[#C9BDAA] text-[#F3F0E9] text-xs font-sans tracking-[0.18em] uppercase transition-colors cursor-pointer whitespace-nowrap"
        >
          Edit Lookbook & Journal
        </button>
        <button
          onClick={onPreviewHome}
          className="px-4 py-2.5 border border-[#252422] hover:border-[#C9BDAA] text-[#C9BDAA] hover:text-[#F3F0E9] text-xs font-sans tracking-[0.18em] uppercase transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <span>Preview Live Site</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Section Visibility Controls */}
        <div className="lg:col-span-7 bg-[#121210] border border-[#252422]">
          <div className="px-5 py-4 border-b border-[#252422] flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl uppercase tracking-wide text-[#F3F0E9]">
                Home Page Sections
              </h2>
              <p className="text-xs text-[#77736D] mt-0.5">
                Show or hide sections instantly for this session.
              </p>
            </div>
            <span className="font-mono text-xs text-[#C9BDAA] tabular-nums whitespace-nowrap">
              {visibleSectionCount} / {SECTION_LABELS.length} active
            </span>
          </div>
          <div className="px-5">
            {SECTION_LABELS.map((sec) => (
              <ToggleRow
                key={sec.key}
                label={sec.label}
                description={sec.description}
                checked={siteContent.sectionVisibility[sec.key]}
                onChange={(next) => onToggleSection(sec.key, next)}
              />
            ))}
          </div>
        </div>

        {/* Right Column: Session Change Log + Content Inventory */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#121210] border border-[#252422]">
            <div className="px-5 py-4 border-b border-[#252422] flex items-center justify-between">
              <h2 className="font-serif text-xl uppercase tracking-wide text-[#F3F0E9]">
                Recent Session Edits
              </h2>
              <span className="font-mono text-xs text-[#77736D] tabular-nums">
                {changeLog.length}
              </span>
            </div>
            {changeLog.length === 0 ? (
              <div className="p-6 text-xs text-[#77736D] leading-relaxed">
                No edits made yet. Any changes to pages, products, lookbook looks, journal essays, or FAQs apply live in memory and appear here until you refresh.
              </div>
            ) : (
              <div className="divide-y divide-[#252422] max-h-72 overflow-y-auto">
                {changeLog.slice(0, 8).map((entry) => (
                  <div key={entry.id} className="px-5 py-3 flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="text-[#F3F0E9] truncate">{entry.summary}</p>
                      <p className="text-[11px] font-mono text-[#A66A45] mt-0.5">{entry.area}</p>
                    </div>
                    <span className="font-mono text-[10px] text-[#77736D] shrink-0 tabular-nums">
                      {entry.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#121210] border border-[#252422] p-5 space-y-3">
            <h3 className="font-serif text-lg uppercase tracking-wide text-[#F3F0E9]">
              Content Snapshot
            </h3>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-[#252422]/60">
                <span className="text-[#77736D]">Announcement Bar</span>
                <span className="text-[#F3F0E9]">{siteContent.announcement.enabled ? 'Enabled' : 'Disabled'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#252422]/60">
                <span className="text-[#77736D]">Active FAQs</span>
                <span className="text-[#F3F0E9] tabular-nums">{faqItems.length}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#252422]/60">
                <span className="text-[#77736D]">Marquee Words</span>
                <span className="text-[#F3F0E9] tabular-nums">{siteContent.marquee.words.length}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#77736D]">Current Bag Units</span>
                <span className="text-[#F3F0E9] tabular-nums">{bagUnits}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
