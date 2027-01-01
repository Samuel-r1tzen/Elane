import React, { useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  Package,
  BookOpen,
  ShoppingBag,
  History,
  ArrowUpRight,
  Menu,
  X,
  RotateCcw,
  Lock
} from 'lucide-react';
import {
  CartItem,
  ChangeLogEntry,
  CustomerAccount,
  FaqItem,
  JournalArticle,
  LookbookLook,
  PageView,
  Product,
  SectionVisibility,
  SessionOrder,
  SessionOrderStatus,
  SiteContent
} from '../types';
import { OverviewTab } from '../components/admin/OverviewTab';
import { PagesTab } from '../components/admin/PagesTab';
import { ProductsTab } from '../components/admin/ProductsTab';
import { EditorialTab } from '../components/admin/EditorialTab';
import { OrdersTab } from '../components/admin/OrdersTab';
import { SessionTab } from '../components/admin/SessionTab';

type AdminTab = 'overview' | 'pages' | 'products' | 'editorial' | 'orders' | 'session';

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'pages', label: 'Pages & Copy', icon: FileText },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'editorial', label: 'Editorial & FAQs', icon: BookOpen },
  { id: 'orders', label: 'Orders & Bag', icon: ShoppingBag },
  { id: 'session', label: 'Session & Reset', icon: History }
];

interface AdminViewProps {
  products: Product[];
  lookbookItems: LookbookLook[];
  journalArticles: JournalArticle[];
  faqItems: FaqItem[];
  siteContent: SiteContent;
  cartItems: CartItem[];
  orders: SessionOrder[];
  customerAccount?: CustomerAccount | null;
  changeLog: ChangeLogEntry[];
  onChangeProducts: (next: Product[], summary: string) => void;
  onChangeLookbook: (next: LookbookLook[], summary: string) => void;
  onChangeJournal: (next: JournalArticle[], summary: string) => void;
  onChangeFaqs: (next: FaqItem[], summary: string) => void;
  onChangeSiteContent: (next: SiteContent, area: string, summary: string) => void;
  onToggleSection: (key: keyof SectionVisibility, next: boolean) => void;
  onUpdateOrderStatus: (orderNumber: string, status: SessionOrderStatus) => void;
  onClearBag: () => void;
  onResetAll: () => void;
  onResetPages: () => void;
  onResetProducts: () => void;
  onResetEditorial: () => void;
  onNavigate: (view: PageView) => void;
  adminEmail?: string;
  onLock: () => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  products,
  lookbookItems,
  journalArticles,
  faqItems,
  siteContent,
  cartItems,
  orders,
  customerAccount = null,
  changeLog,
  onChangeProducts,
  onChangeLookbook,
  onChangeJournal,
  onChangeFaqs,
  onChangeSiteContent,
  onToggleSection,
  onUpdateOrderStatus,
  onClearBag,
  onResetAll,
  onResetPages,
  onResetProducts,
  onResetEditorial,
  onNavigate,
  adminEmail,
  onLock
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  const activeNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  const notify = (msg: string) => {
    setLastFeedback(msg);
  };

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setIsMobileSidebarOpen(false);
  };

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full justify-between">
      <div>
        {/* Brand */}
        <div className="px-5 py-5 border-b border-[#252422] flex items-center justify-between">
          <button
            onClick={() => onNavigate('home')}
            className="text-left cursor-pointer group"
          >
            <span className="font-serif text-2xl tracking-[0.22em] font-light uppercase text-[#F3F0E9] group-hover:text-[#C9BDAA] transition-colors block">
              ÉLANE
            </span>
            <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#77736D]">
              Studio Admin
            </span>
          </button>
          <button
            onClick={() => setIsMobileSidebarOpen(false)}
            className="lg:hidden p-1 text-[#77736D] hover:text-[#F3F0E9] cursor-pointer"
            aria-label="Close admin navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-sans tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1A1A17] text-[#F3F0E9] border border-[#252422]'
                    : 'text-[#77736D] hover:text-[#F3F0E9] hover:bg-[#141412] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#C9BDAA]' : 'text-[#77736D]'}`} />
                  <span>{item.label}</span>
                </span>
                {item.id === 'orders' && orders.length > 0 && (
                  <span className="font-mono text-[10px] text-[#C9BDAA] tabular-nums">
                    {orders.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Notice */}
      <div className="p-4 border-t border-[#252422] space-y-3">
        {adminEmail && (
          <p className="text-[11px] font-mono text-[#C9BDAA] truncate" title={adminEmail}>
            {adminEmail}
          </p>
        )}
        <p className="text-[11px] font-sans text-[#77736D] leading-relaxed">
          Temporary session mode. Changes reflect live on the site and reset when you refresh.
        </p>
        <button
          onClick={onLock}
          className="w-full py-2 border border-[#252422] hover:border-[#C9BDAA] text-[#C9BDAA] hover:text-[#F3F0E9] text-[11px] font-mono uppercase tracking-[0.15em] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Lock & Sign Out</span>
        </button>
        <button
          onClick={() => onNavigate('home')}
          className="w-full py-2.5 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-[11px] font-mono uppercase tracking-[0.15em] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>View Storefront</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div
      data-lenis-prevent
      className="min-h-screen w-full bg-[#0B0B0A] text-[#F3F0E9] flex touch-pan-y overscroll-y-contain"
    >
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col bg-[#0E0E0D] border-r border-[#252422] sticky top-0 h-screen">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-80 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B0B0A]/80 backdrop-blur-sm"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-[#0E0E0D] border-r border-[#252422] h-full overflow-y-auto">
            {renderSidebarBody()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#0B0B0A]/95 backdrop-blur-md border-b border-[#252422] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-1.5 border border-[#252422] text-[#C9BDAA] hover:text-[#F3F0E9] cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] truncate">
              <span className="text-[#77736D] hidden sm:inline">ÉLANE Admin</span>
              <span className="text-[#77736D] hidden sm:inline">/</span>
              <span className="text-[#F3F0E9] truncate">{activeNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline text-[11px] font-mono text-[#77736D] mr-2 whitespace-nowrap">
              {lastFeedback || 'Unsaved session'}
            </span>
            <button
              onClick={() => {
                handleSelectTab('session');
              }}
              className="px-3 py-1.5 border border-[#252422] hover:border-[#C9BDAA] text-[11px] font-mono uppercase tracking-wider text-[#C9BDAA] hover:text-[#F3F0E9] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              onClick={onLock}
              className="px-3 py-1.5 border border-[#252422] hover:border-[#C9BDAA] text-[11px] font-mono uppercase tracking-wider text-[#C9BDAA] hover:text-[#F3F0E9] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Lock admin and return to sign-in screen"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>
            <button
              onClick={() => onNavigate('home')}
              className="px-3 py-1.5 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-[11px] font-mono uppercase tracking-wider font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Exit</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main
          data-lenis-prevent
          className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto"
        >
          {activeTab === 'overview' && (
            <OverviewTab
              products={products}
              lookbookItems={lookbookItems}
              journalArticles={journalArticles}
              faqItems={faqItems}
              cartItems={cartItems}
              orders={orders}
              siteContent={siteContent}
              changeLog={changeLog}
              onToggleSection={(key, next) => {
                onToggleSection(key, next);
                notify(next ? `Shown ${key}` : `Hidden ${key}`);
              }}
              onJumpTab={handleSelectTab}
              onPreviewHome={() => onNavigate('home')}
            />
          )}

          {activeTab === 'pages' && (
            <PagesTab
              content={siteContent}
              onUpdate={(next, area, summary) => {
                onChangeSiteContent(next, area, summary);
                notify('Updated live session');
              }}
              onPreviewView={(view) => onNavigate(view)}
            />
          )}

          {activeTab === 'products' && (
            <ProductsTab
              products={products}
              onChange={(next, summary) => {
                onChangeProducts(next, summary);
                notify('Inventory updated');
              }}
              onPreviewShop={() => onNavigate('shop')}
            />
          )}

          {activeTab === 'editorial' && (
            <EditorialTab
              products={products}
              lookbookItems={lookbookItems}
              journalArticles={journalArticles}
              faqItems={faqItems}
              onChangeLookbook={(next, summary) => {
                onChangeLookbook(next, summary);
                notify('Lookbook updated');
              }}
              onChangeJournal={(next, summary) => {
                onChangeJournal(next, summary);
                notify('Journal updated');
              }}
              onChangeFaqs={(next, summary) => {
                onChangeFaqs(next, summary);
                notify('FAQs updated');
              }}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersTab
              orders={orders}
              cartItems={cartItems}
              customerAccount={customerAccount}
              onUpdateOrderStatus={(orderNumber, status) => {
                onUpdateOrderStatus(orderNumber, status);
                notify(`Order ${orderNumber} set to ${status}`);
              }}
              onClearBag={() => {
                onClearBag();
                notify('Bag cleared');
              }}
            />
          )}

          {activeTab === 'session' && (
            <SessionTab
              products={products}
              lookbookItems={lookbookItems}
              journalArticles={journalArticles}
              faqItems={faqItems}
              siteContent={siteContent}
              changeLog={changeLog}
              onResetAll={() => {
                onResetAll();
                notify('All changes reset');
              }}
              onResetPages={() => {
                onResetPages();
                notify('Pages reset');
              }}
              onResetProducts={() => {
                onResetProducts();
                notify('Products reset');
              }}
              onResetEditorial={() => {
                onResetEditorial();
                notify('Editorial reset');
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
};
