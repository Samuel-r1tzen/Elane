/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { motion, AnimatePresence } from 'motion/react';

import {
  Product,
  ProductSize,
  CartItem,
  LookbookLook,
  JournalArticle,
  PageView,
  ProductCategory,
  FaqItem,
  SiteContent,
  SessionOrder,
  SessionOrderStatus,
  ChangeLogEntry,
  SectionVisibility,
  CustomerAccount,
  AccountTransaction,
  ActiveInstalmentPlan
} from './types';
import { PRODUCTS } from './data/products';
import { LOOKBOOK_ITEMS } from './data/lookbook';
import { JOURNAL_ARTICLES } from './data/journal';
import { DEFAULT_FAQS, DEFAULT_SITE_CONTENT } from './data/siteDefaults';

import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { MenuOverlay } from './components/MenuOverlay';
import { ShoppingBagDrawer } from './components/ShoppingBagDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { LookbookModal } from './components/LookbookModal';
import { JournalModal } from './components/JournalModal';

import { HeroSection } from './components/sections/HeroSection';
import { InfiniteMarquee } from './components/sections/InfiniteMarquee';
import { NewFormSection } from './components/sections/NewFormSection';
import { PhilosophySection } from './components/sections/PhilosophySection';
import { NewArrivalsSection } from './components/sections/NewArrivalsSection';
import { HorizontalCollection } from './components/sections/HorizontalCollection';
import { CategoriesSection } from './components/sections/CategoriesSection';
import { CampaignSection } from './components/sections/CampaignSection';
import { LookbookSection } from './components/sections/LookbookSection';
import { JournalSection } from './components/sections/JournalSection';
import { FaqSection } from './components/sections/FaqSection';
import { Footer } from './components/sections/Footer';
import { BackToTopButton } from './components/BackToTopButton';
import { LuxuryShoppingBagIcon } from './components/MotionIcons';

import { ShopView } from './pages/ShopView';
import { AboutView } from './pages/AboutView';
import { ContactView } from './pages/ContactView';
import { AdminView } from './pages/AdminView';
import { AdminLoginScreen } from './components/admin/AdminLoginScreen';
import { AccountView } from './pages/AccountView';
import { LogInView } from './pages/LogInView';
import { SignUpView } from './pages/SignUpView';
import {
  AdminCredential,
  isAdminUrlLocation,
  isAccountUrlLocation,
  isLoginUrlLocation,
  isSignUpUrlLocation
} from './utils/adminAuth';
import {
  calculatePlanBreakdown,
  getCreditPlanConfig,
  getNextMonthDueDateLabel
} from './utils/creditAccount';

function formatLogTime(): string {
  return new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function getInitialRouteView(): PageView {
  if (typeof window === 'undefined') return 'home';
  if (isAdminUrlLocation(window.location)) return 'admin';
  if (isLoginUrlLocation(window.location)) return 'login';
  if (isSignUpUrlLocation(window.location)) return 'signup';
  if (isAccountUrlLocation(window.location)) return 'account';
  return 'home';
}

export default function App() {
  const [isLoading, setIsLoading] = useState(() => getInitialRouteView() === 'home');
  const [currentView, setCurrentView] = useState<PageView>(() => getInitialRouteView());
  const [isTransitioningPage, setIsTransitioningPage] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<ProductCategory>('ALL');

  // Temporary in-memory admin session auth (never saved to storage; resets on refresh)
  const [adminCredential, setAdminCredential] = useState<AdminCredential | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  // Temporary in-memory customer account state (never saved to storage; resets on refresh)
  const [customerAccount, setCustomerAccount] = useState<CustomerAccount | null>(null);
  const [isCustomerSignedIn, setIsCustomerSignedIn] = useState(false);

  // Temporary in-memory content state (never saved to storage; resets on refresh)
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [lookbookItems, setLookbookItems] = useState<LookbookLook[]>(LOOKBOOK_ITEMS);
  const [journalArticles, setJournalArticles] = useState<JournalArticle[]>(JOURNAL_ARTICLES);
  const [faqItems, setFaqItems] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [sessionOrders, setSessionOrders] = useState<SessionOrder[]>([]);
  const [changeLog, setChangeLog] = useState<ChangeLogEntry[]>([]);

  // Modals & Panels
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedLook, setSelectedLook] = useState<LookbookLook | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<JournalArticle | null>(null);

  // Shopping Bag Cart State (starts completely empty)
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const recordChange = (area: string, summary: string) => {
    const entry: ChangeLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: formatLogTime(),
      area,
      summary
    };
    setChangeLog((prev) => [entry, ...prev].slice(0, 60));
  };

  // Lenis smooth scroll instance reference
  const lenisRef = useRef<Lenis | null>(null);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // On touch-first devices (tablets and phones), native touch momentum scrolling is hardware accelerated and never traps overlays
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) {
      return;
    }

    try {
      const lenis = new Lenis({
        duration: 1.0,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 0,
        infinite: false
      });

      lenisRef.current = lenis;
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

      let animationFrameId: number;
      const raf = (time: number) => {
        lenis.raf(time);
        animationFrameId = requestAnimationFrame(raf);
      };

      animationFrameId = requestAnimationFrame(raf);

      const handleResize = () => {
        lenis.resize();
      };
      window.addEventListener('resize', handleResize);

      return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('resize', handleResize);
        lenis.destroy();
        lenisRef.current = null;
        delete (window as unknown as { __lenis?: Lenis }).__lenis;
      };
    } catch (e) {
      console.warn('Lenis smooth scroll fallback to native', e);
    }
  }, []);

  // Listen for URL changes (/admin, /account, /login, /signup, hash routes, back/forward)
  useEffect(() => {
    const syncRouteFromUrl = () => {
      if (isAdminUrlLocation(window.location)) {
        setIsLoading(false);
        setIsMenuOpen(false);
        setCurrentView('admin');
        window.scrollTo(0, 0);
      } else if (isLoginUrlLocation(window.location)) {
        setIsLoading(false);
        setIsMenuOpen(false);
        setCurrentView('login');
        window.scrollTo(0, 0);
      } else if (isSignUpUrlLocation(window.location)) {
        setIsLoading(false);
        setIsMenuOpen(false);
        setCurrentView('signup');
        window.scrollTo(0, 0);
      } else if (isAccountUrlLocation(window.location)) {
        setIsLoading(false);
        setIsMenuOpen(false);
        setCurrentView('account');
        window.scrollTo(0, 0);
      } else {
        setCurrentView((prev) =>
          prev === 'admin' || prev === 'account' || prev === 'login' || prev === 'signup'
            ? 'home'
            : prev
        );
      }
    };

    // Normalize direct paths into hash routes so relative asset paths stay safe
    const normalizePathToHash = (
      pattern: RegExp,
      hashKey: string,
      targetHash: string
    ) => {
      if (!window.location.hash.toLowerCase().includes(hashKey)) {
        const cleanedPath = window.location.pathname.replace(pattern, '') || '/';
        const basePath = cleanedPath.endsWith('/') ? cleanedPath : `${cleanedPath}/`;
        try {
          window.history.replaceState(null, '', `${basePath}#/${targetHash}`);
        } catch {
          // Ignore history restriction errors
        }
      }
    };

    if (isAdminUrlLocation(window.location)) {
      if (/\/admin\/+$/i.test(window.location.pathname) || window.location.hash) {
        const cleanAdminPath = window.location.pathname.replace(/\/+$/, '');
        try {
          window.history.replaceState(null, '', cleanAdminPath);
        } catch {
          // Ignore history restriction errors
        }
      }
    } else if (isLoginUrlLocation(window.location)) {
      normalizePathToHash(/(?:login|log-in|signin|sign-in)\/?$/i, 'login', 'login');
    } else if (isSignUpUrlLocation(window.location)) {
      normalizePathToHash(/(?:signup|sign-up|register)\/?$/i, 'signup', 'signup');
    } else if (isAccountUrlLocation(window.location)) {
      normalizePathToHash(/(?:my-account|account)\/?$/i, 'account', 'account');
    }

    window.addEventListener('hashchange', syncRouteFromUrl);
    window.addEventListener('popstate', syncRouteFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncRouteFromUrl);
      window.removeEventListener('popstate', syncRouteFromUrl);
    };
  }, []);

  // Modal / Drawer / Overlay scroll lock & Lenis pause
  const isAdminView = currentView === 'admin';
  const isAnyOverlayOpen =
    isMenuOpen ||
    isBagOpen ||
    isCheckoutOpen ||
    Boolean(selectedProduct) ||
    Boolean(selectedLook) ||
    Boolean(selectedArticle);

  useEffect(() => {
    if (lenisRef.current) {
      if (isAnyOverlayOpen || isAdminView) {
        lenisRef.current.stop();
      } else {
        lenisRef.current.start();
        lenisRef.current.resize();
      }
    }
    if (isAnyOverlayOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isAnyOverlayOpen, isAdminView]);

  // Cart operations
  const handleAddToCart = (product: Product, size: ProductSize) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id && item.size === size
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, size, quantity: 1 }];
    });
    // Open bag drawer seamlessly
    setIsBagOpen(true);
  };

  const handleUpdateQuantity = (id: string, size: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.product.id === id && item.size === size) {
            const nextQuantity = item.quantity + delta;
            return nextQuantity > 0 ? { ...item, quantity: nextQuantity } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveItem = (id: string, size: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.product.id === id && item.size === size))
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // In-memory Admin mutation handlers
  const handleProductsChange = (next: Product[], summary: string) => {
    setProducts(next);
    recordChange('Products', summary);
  };

  const handleLookbookChange = (next: LookbookLook[], summary: string) => {
    setLookbookItems(next);
    recordChange('Lookbook', summary);
  };

  const handleJournalChange = (next: JournalArticle[], summary: string) => {
    setJournalArticles(next);
    recordChange('Journal', summary);
  };

  const handleFaqsChange = (next: FaqItem[], summary: string) => {
    setFaqItems(next);
    recordChange('FAQs', summary);
  };

  const handleSiteContentChange = (next: SiteContent, area: string, summary: string) => {
    setSiteContent(next);
    recordChange(area, summary);
  };

  const handleToggleSection = (key: keyof SectionVisibility, nextValue: boolean) => {
    setSiteContent((prev) => ({
      ...prev,
      sectionVisibility: {
        ...prev.sectionVisibility,
        [key]: nextValue
      }
    }));
    recordChange('Visibility', `${nextValue ? 'Shown' : 'Hidden'} ${key} section`);
  };

  const handleOrderPlaced = (order: SessionOrder) => {
    setSessionOrders((prev) => [order, ...prev]);
    recordChange('Orders', `Captured checkout order ${order.orderNumber}`);

    // Mirror order into session customer account if signed in or email matches
    setCustomerAccount((prev) => {
      if (!prev) return prev;
      const emailMatches = order.email.trim().toLowerCase() === prev.email.trim().toLowerCase();
      if (!isCustomerSignedIn && !emailMatches) return prev;

      const earnedPoints = Math.floor(order.total / 10);
      const isCreditPlan =
        order.paymentPlan === 'account-3' ||
        order.paymentPlan === 'account-6' ||
        order.paymentPlan === 'account-12';

      const newTransactions: AccountTransaction[] = [];
      let nextVouchers = prev.vouchers;
      if (order.voucherCode) {
        nextVouchers = prev.vouchers.map((v) =>
          v.code === order.voucherCode ? { ...v, used: true } : v
        );
        if (order.discountAmount && order.discountAmount > 0) {
          newTransactions.push({
            id: `txn-vch-${Date.now()}`,
            date: order.date,
            type: 'voucher',
            description: `Member voucher ${order.voucherCode} applied`,
            reference: order.orderNumber,
            amount: 0
          });
        }
      }

      let nextBalance = prev.currentBalance;
      let nextPlans = prev.instalmentPlans;
      let nextDueDate = prev.nextDueDate;

      if (isCreditPlan && order.paymentPlan && order.paymentPlan !== 'full') {
        const planConfig = getCreditPlanConfig(order.paymentPlan);
        const breakdown = calculatePlanBreakdown(order.total, order.paymentPlan);
        nextBalance = Math.round((prev.currentBalance + order.total) * 100) / 100;
        const plan: ActiveInstalmentPlan = {
          id: `plan-${Date.now()}`,
          orderNumber: order.orderNumber,
          dateStarted: order.date,
          planId: order.paymentPlan,
          months: planConfig.months,
          annualInterestRate: planConfig.annualInterestRate,
          monthlyServiceFee: planConfig.monthlyServiceFee,
          principal: order.total,
          monthlyInstalment: breakdown.monthlyTotal,
          remainingBalance: order.total,
          monthsPaid: 0
        };
        nextPlans = [plan, ...prev.instalmentPlans];
        nextDueDate = getNextMonthDueDateLabel();
        newTransactions.push({
          id: `txn-pur-${Date.now() + 1}`,
          date: order.date,
          type: 'purchase',
          description: `Account Order (${planConfig.shortLabel}) — ${order.items.length} line item(s)`,
          reference: order.orderNumber,
          amount: order.total
        });
      } else {
        newTransactions.push({
          id: `txn-pur-${Date.now() + 1}`,
          date: order.date,
          type: 'purchase',
          description: `Paid in Full — R${order.total.toLocaleString()} (+${earnedPoints} pts)`,
          reference: order.orderNumber,
          amount: 0
        });
      }

      return {
        ...prev,
        currentBalance: nextBalance,
        lifetimeSpend: prev.lifetimeSpend + order.total,
        loyaltyPoints: prev.loyaltyPoints + earnedPoints,
        nextDueDate,
        vouchers: nextVouchers,
        instalmentPlans: nextPlans,
        transactions: [...newTransactions.reverse(), ...prev.transactions]
      };
    });
  };

  const handleMakeAccountPayment = (amount: number) => {
    setCustomerAccount((prev) => {
      if (!prev || amount <= 0) return prev;
      const appliedAmount = Math.min(amount, prev.currentBalance);
      if (appliedAmount <= 0) return prev;

      let remainingPayment = appliedAmount;
      const updatedPlans = prev.instalmentPlans.map((plan) => {
        if (remainingPayment <= 0 || plan.remainingBalance <= 0) return plan;
        const payTowardsPlan = Math.min(remainingPayment, plan.remainingBalance);
        remainingPayment = Math.round((remainingPayment - payTowardsPlan) * 100) / 100;
        const nextRemaining = Math.max(
          0,
          Math.round((plan.remainingBalance - payTowardsPlan) * 100) / 100
        );
        const monthsIncrement =
          nextRemaining === 0
            ? Math.max(0, plan.months - plan.monthsPaid)
            : payTowardsPlan >= plan.monthlyInstalment
            ? 1
            : 0;
        return {
          ...plan,
          remainingBalance: nextRemaining,
          monthsPaid: Math.min(plan.months, plan.monthsPaid + monthsIncrement)
        };
      });

      const formattedDate = new Date().toLocaleDateString('en-ZA', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });

      const paymentTxn: AccountTransaction = {
        id: `txn-pay-${Date.now()}`,
        date: formattedDate,
        type: 'payment',
        description: 'Account Repayment (Recorded On-Time)',
        reference: `PAY-${Math.floor(1000 + Math.random() * 9000)}`,
        amount: -appliedAmount
      };

      return {
        ...prev,
        currentBalance: Math.max(0, Math.round((prev.currentBalance - appliedAmount) * 100) / 100),
        onTimePayments: prev.onTimePayments + 1,
        instalmentPlans: updatedPlans,
        transactions: [paymentTxn, ...prev.transactions]
      };
    });
  };

  const handleResetCustomerAccount = () => {
    setCustomerAccount(null);
    setIsCustomerSignedIn(false);
  };

  const handleUpdateOrderStatus = (orderNumber: string, status: SessionOrderStatus) => {
    setSessionOrders((prev) =>
      prev.map((order) => (order.orderNumber === orderNumber ? { ...order, status } : order))
    );
    recordChange('Orders', `Order ${orderNumber} marked ${status}`);
  };

  const handleResetPages = () => {
    setSiteContent(DEFAULT_SITE_CONTENT);
    recordChange('Session', 'Reset pages and visibility to defaults');
  };

  const handleResetProducts = () => {
    setProducts(PRODUCTS);
    recordChange('Session', 'Reset products to defaults');
  };

  const handleResetEditorial = () => {
    setLookbookItems(LOOKBOOK_ITEMS);
    setJournalArticles(JOURNAL_ARTICLES);
    setFaqItems(DEFAULT_FAQS);
    recordChange('Session', 'Reset lookbook, journal, and FAQs to defaults');
  };

  const handleResetAll = () => {
    setProducts(PRODUCTS);
    setLookbookItems(LOOKBOOK_ITEMS);
    setJournalArticles(JOURNAL_ARTICLES);
    setFaqItems(DEFAULT_FAQS);
    setSiteContent(DEFAULT_SITE_CONTENT);
    setChangeLog([]);
  };

  const handleResetAdminSession = () => {
    handleResetAll();
    setSessionOrders([]);
    setAdminCredential(null);
    setIsAdminAuthenticated(false);
  };

  const handleLockAdmin = () => {
    setIsAdminAuthenticated(false);
  };

  // View navigation handler with Cinematic Page Transition
  const handleNavigate = (view: PageView) => {
    if (view === currentView) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.0 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    setIsTransitioningPage(true);
    setIsMenuOpen(false);

    // Keep URL synced for /admin (strict pathname) and /account, /login, /signup (hash routes)
    try {
      const basePath = window.location.pathname.replace(/\/admin\/?$/i, '') || '/';
      const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
      if (view === 'admin') {
        const adminPath = normalizedBase === '/' ? '/admin' : `${normalizedBase}admin`;
        if (window.location.pathname !== adminPath || window.location.hash) {
          window.history.pushState(null, '', adminPath);
        }
      } else if (view === 'login') {
        if (!/^#\/?(?:log-?in|sign-?in)/i.test(window.location.hash)) {
          window.history.pushState(null, '', `${normalizedBase}#/login`);
        }
      } else if (view === 'signup') {
        if (!/^#\/?(?:sign-?up|register)/i.test(window.location.hash)) {
          window.history.pushState(null, '', `${normalizedBase}#/signup`);
        }
      } else if (view === 'account') {
        if (!/^#\/?(?:my-)?account/i.test(window.location.hash)) {
          window.history.pushState(null, '', `${normalizedBase}#/account`);
        }
      } else if (
        isAdminUrlLocation(window.location) ||
        isAccountUrlLocation(window.location) ||
        isLoginUrlLocation(window.location) ||
        isSignUpUrlLocation(window.location)
      ) {
        window.history.pushState(null, '', normalizedBase);
      }
    } catch {
      // Ignore history restriction errors
    }

    setTimeout(() => {
      setCurrentView(view);
      window.scrollTo(0, 0);
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
        setTimeout(() => {
          lenisRef.current?.resize();
        }, 150);
      }

      setTimeout(() => {
        setIsTransitioningPage(false);
      }, 250);
    }, 280);
  };

  const handleSelectCategoryFromHome = (category: ProductCategory) => {
    setSelectedCategoryFilter(category);
    handleNavigate('shop');
  };

  const handleNavigateAuth = (mode: 'signin' | 'register') => {
    handleNavigate(mode === 'register' ? 'signup' : 'login');
  };

  const handleSignOutCustomer = () => {
    setIsCustomerSignedIn(false);
    handleNavigate('login');
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="relative min-h-screen bg-[#0B0B0A] text-[#F3F0E9] font-sans">
      {/* Cinematic Loading Screen (Section 3) */}
      {isLoading && (
        <LoadingScreen onComplete={() => setIsLoading(false)} />
      )}

      {/* Minimal Fixed Navigation Bar (Hidden inside Admin Workspace) */}
      {!isAdminView && (
        <Navbar
          onOpenMenu={() => setIsMenuOpen(true)}
          onNavigateHome={() => handleNavigate('home')}
          onNavigateShop={() => handleNavigate('shop')}
          onNavigateAccount={() => handleNavigate('account')}
          onNavigateAuth={handleNavigateAuth}
          onSignOutCustomer={handleSignOutCustomer}
          currentView={currentView}
          isReady={!isLoading}
          isCustomerSignedIn={isCustomerSignedIn}
          customerName={customerAccount?.fullName}
          customerEmail={customerAccount?.email}
          customerAvatarUrl={customerAccount?.avatarUrl}
        />
      )}

      {/* Optional Announcement Bar (Controlled live from Admin) */}
      {!isAdminView && siteContent.announcement.enabled && siteContent.announcement.text && (
        <div className="fixed top-0 left-0 right-0 z-[45] bg-[#C9BDAA] text-[#0B0B0A] text-[10px] sm:text-[11px] font-sans tracking-[0.16em] uppercase text-center py-1.5 px-4 truncate pointer-events-none">
          {siteContent.announcement.text}
        </div>
      )}

      {/* Full-Screen Interactive Menu Overlay (Houses hidden Bag, Account, and Navigation) */}
      <MenuOverlay
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onNavigate={handleNavigate}
        currentView={currentView}
        cartCount={totalCartCount}
        onOpenBag={() => setIsBagOpen(true)}
        isCustomerSignedIn={isCustomerSignedIn}
        customerName={customerAccount?.fullName}
        customerEmail={customerAccount?.email}
        customerAvatarUrl={customerAccount?.avatarUrl}
        onNavigateAuth={handleNavigateAuth}
        onSignOutCustomer={handleSignOutCustomer}
      />

      {/* Shopping Bag Slide-Over Drawer */}
      <ShoppingBagDrawer
        isOpen={isBagOpen}
        onClose={() => setIsBagOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        onClearCart={handleClearCart}
        onOrderPlaced={handleOrderPlaced}
        customerAccount={customerAccount}
        isCustomerSignedIn={isCustomerSignedIn}
        onOpenAccount={() => handleNavigate('account')}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Lookbook Modal */}
      <LookbookModal
        look={selectedLook}
        products={products}
        onClose={() => setSelectedLook(null)}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      {/* Journal Reader Modal */}
      <JournalModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
      />

      {/* Cinematic Page Transition Curtain */}
      <motion.div
        className="fixed inset-0 z-95 bg-[#0B0B0A] pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: isTransitioningPage ? 1 : 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Main Page Content Views with Smooth Transitions */}
      <AnimatePresence mode="wait">
        {currentView === 'home' && (
          <motion.main
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            {/* Cinematic Hero Section with Staggered Intro & Multi-layer Parallax */}
            <HeroSection
              content={siteContent.hero}
              onExploreCollection={() => {
                setSelectedCategoryFilter('ALL');
                handleNavigate('shop');
              }}
              onDiscoverBrand={() => {
                const el = document.getElementById('philosophy-anchor');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
                else handleNavigate('about');
              }}
              isReady={!isLoading}
            />

            {/* Infinite Logo Marquee (Brand Philosophy Bridge) */}
            {siteContent.sectionVisibility.marquee && (
              <InfiniteMarquee words={siteContent.marquee.words} />
            )}

            {/* The New Form Section with Image Mask Reveal */}
            {siteContent.sectionVisibility.newForm && (
              <NewFormSection content={siteContent.newForm} />
            )}

            {/* Brand Philosophy Section (Ivory contrast) */}
            {siteContent.sectionVisibility.philosophy && (
              <div id="philosophy-anchor">
                <PhilosophySection
                  content={siteContent.philosophy}
                  onReadMore={() => handleNavigate('about')}
                />
              </div>
            )}

            {/* New Arrivals Grid */}
            {siteContent.sectionVisibility.newArrivals && (
              <NewArrivalsSection
                products={products}
                onSelectProduct={(p) => setSelectedProduct(p)}
                onViewAllShop={() => {
                  setSelectedCategoryFilter('ALL');
                  handleNavigate('shop');
                }}
              />
            )}

            {/* Horizontal Collection Experience */}
            {siteContent.sectionVisibility.essentials && (
              <HorizontalCollection
                products={products}
                onSelectProduct={(p) => setSelectedProduct(p)}
              />
            )}

            {/* Categories Showcase */}
            {siteContent.sectionVisibility.categories && (
              <CategoriesSection
                products={products}
                onSelectCategory={handleSelectCategoryFromHome}
              />
            )}

            {/* Campaign 01 Motion with Ambient Zoom */}
            {siteContent.sectionVisibility.campaign && (
              <CampaignSection
                content={siteContent.campaign}
                onViewCampaign={() => {
                  const targetLook = lookbookItems[2] ?? lookbookItems[0];
                  if (targetLook) setSelectedLook(targetLook);
                }}
              />
            )}

            {/* Asymmetrical Lookbook */}
            {siteContent.sectionVisibility.lookbook && (
              <LookbookSection
                items={lookbookItems}
                onSelectLook={(look) => setSelectedLook(look)}
              />
            )}

            {/* Journal Stories */}
            {siteContent.sectionVisibility.journal && (
              <JournalSection
                articles={journalArticles}
                onSelectArticle={(article) => setSelectedArticle(article)}
                onViewAllJournal={() => handleNavigate('journal')}
              />
            )}

            {/* Client FAQs Section */}
            {siteContent.sectionVisibility.faq && (
              <FaqSection
                items={faqItems}
                onContactClick={() => handleNavigate('contact')}
              />
            )}

            {/* Dark Footer with Social Icons, Contact Details & Atelier Address */}
            <Footer
              onNavigate={handleNavigate}
              footerContent={siteContent.footer}
              contactContent={siteContent.contact}
            />
          </motion.main>
        )}

        {currentView === 'shop' && (
          <motion.div
            key="shop"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
          >
            <ShopView
              products={products}
              initialCategory={selectedCategoryFilter}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onBackHome={() => handleNavigate('home')}
            />
            <Footer
              onNavigate={handleNavigate}
              footerContent={siteContent.footer}
              contactContent={siteContent.contact}
            />
          </motion.div>
        )}

        {currentView === 'collection' && (
          <motion.div
            key="collection"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
          >
            <div className="pt-24">
              <HorizontalCollection
                products={products}
                onSelectProduct={(p) => setSelectedProduct(p)}
              />
              <CategoriesSection
                products={products}
                onSelectCategory={handleSelectCategoryFromHome}
              />
              <LookbookSection
                items={lookbookItems}
                onSelectLook={(look) => setSelectedLook(look)}
              />
            </div>
            <Footer
              onNavigate={handleNavigate}
              footerContent={siteContent.footer}
              contactContent={siteContent.contact}
            />
          </motion.div>
        )}

        {currentView === 'campaign' && (
          <motion.div
            key="campaign"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
          >
            <div className="pt-20">
              <CampaignSection
                content={siteContent.campaign}
                onViewCampaign={() => {
                  const targetLook = lookbookItems[2] ?? lookbookItems[0];
                  if (targetLook) setSelectedLook(targetLook);
                }}
              />
              <LookbookSection
                items={lookbookItems}
                onSelectLook={(look) => setSelectedLook(look)}
              />
            </div>
            <Footer
              onNavigate={handleNavigate}
              footerContent={siteContent.footer}
              contactContent={siteContent.contact}
            />
          </motion.div>
        )}

        {currentView === 'journal' && (
          <motion.div
            key="journal"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
          >
            <div className="pt-24">
              <JournalSection
                articles={journalArticles}
                onSelectArticle={(article) => setSelectedArticle(article)}
              />
            </div>
            <Footer
              onNavigate={handleNavigate}
              footerContent={siteContent.footer}
              contactContent={siteContent.contact}
            />
          </motion.div>
        )}

        {currentView === 'about' && (
          <motion.div
            key="about"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
          >
            <AboutView
              content={siteContent.about}
              onBackHome={() => handleNavigate('home')}
              onExploreShop={() => {
                setSelectedCategoryFilter('ALL');
                handleNavigate('shop');
              }}
            />
            <Footer
              onNavigate={handleNavigate}
              footerContent={siteContent.footer}
              contactContent={siteContent.contact}
            />
          </motion.div>
        )}

        {currentView === 'contact' && (
          <motion.div
            key="contact"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
          >
            <ContactView
              content={siteContent.contact}
              onBackHome={() => handleNavigate('home')}
            />
            <Footer
              onNavigate={handleNavigate}
              footerContent={siteContent.footer}
              contactContent={siteContent.contact}
            />
          </motion.div>
        )}

        {currentView === 'login' && (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
          >
            <LogInView
              existingAccount={customerAccount}
              onCreateAccount={setCustomerAccount}
              onLoggedIn={() => {
                setIsCustomerSignedIn(true);
                handleNavigate('account');
              }}
              onResetAccount={handleResetCustomerAccount}
              onGoToSignUp={() => handleNavigate('signup')}
              onBackHome={() => handleNavigate('home')}
            />
            <Footer
              onNavigate={handleNavigate}
              footerContent={siteContent.footer}
              contactContent={siteContent.contact}
            />
          </motion.div>
        )}

        {currentView === 'signup' && (
          <motion.div
            key="signup"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
          >
            <SignUpView
              onCreateAccount={setCustomerAccount}
              onSignedUp={() => {
                setIsCustomerSignedIn(true);
                handleNavigate('account');
              }}
              onGoToLogIn={() => handleNavigate('login')}
              onBackHome={() => handleNavigate('home')}
            />
            <Footer
              onNavigate={handleNavigate}
              footerContent={siteContent.footer}
              contactContent={siteContent.contact}
            />
          </motion.div>
        )}

        {currentView === 'account' && (
          <motion.div
            key="account"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
          >
            {isCustomerSignedIn && customerAccount ? (
              <AccountView
                account={customerAccount}
                products={products}
                onUpdateAccount={setCustomerAccount}
                onMakePayment={handleMakeAccountPayment}
                onSignOut={handleSignOutCustomer}
                onNavigate={handleNavigate}
              />
            ) : (
              <LogInView
                existingAccount={customerAccount}
                onCreateAccount={setCustomerAccount}
                onLoggedIn={() => {
                  setIsCustomerSignedIn(true);
                  handleNavigate('account');
                }}
                onResetAccount={handleResetCustomerAccount}
                onGoToSignUp={() => handleNavigate('signup')}
                onBackHome={() => handleNavigate('home')}
              />
            )}
            <Footer
              onNavigate={handleNavigate}
              footerContent={siteContent.footer}
              contactContent={siteContent.contact}
            />
          </motion.div>
        )}

        {currentView === 'admin' && (
          <motion.div
            key="admin"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {isAdminAuthenticated && adminCredential ? (
              <AdminView
                products={products}
                lookbookItems={lookbookItems}
                journalArticles={journalArticles}
                faqItems={faqItems}
                siteContent={siteContent}
                cartItems={cartItems}
                orders={sessionOrders}
                customerAccount={customerAccount}
                changeLog={changeLog}
                onChangeProducts={handleProductsChange}
                onChangeLookbook={handleLookbookChange}
                onChangeJournal={handleJournalChange}
                onChangeFaqs={handleFaqsChange}
                onChangeSiteContent={handleSiteContentChange}
                onToggleSection={handleToggleSection}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onClearBag={handleClearCart}
                onResetAll={handleResetAll}
                onResetPages={handleResetPages}
                onResetProducts={handleResetProducts}
                onResetEditorial={handleResetEditorial}
                onNavigate={handleNavigate}
                adminEmail={adminCredential.email}
                onLock={handleLockAdmin}
              />
            ) : (
              <AdminLoginScreen
                credential={adminCredential}
                onClaimSession={setAdminCredential}
                onAuthenticated={() => setIsAdminAuthenticated(true)}
                onResetSession={handleResetAdminSession}
                onBackToStorefront={() => handleNavigate('home')}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Discreet Luxury Bag Drawer Trigger (Hidden when empty or in admin; appears bottom-left when cart has items) */}
      <AnimatePresence>
        {!isAdminView && totalCartCount > 0 && !isBagOpen && !isMenuOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={() => setIsBagOpen(true)}
            className="fixed bottom-6 left-6 md:bottom-8 md:left-8 z-40 flex items-center gap-2.5 px-4 py-2.5 bg-[#121210]/95 hover:bg-[#1A1A18] text-[#F3F0E9] border border-[#252422] hover:border-[#C9BDAA] shadow-2xl backdrop-blur-md transition-all cursor-pointer group"
            aria-label={`Open shopping bag (${totalCartCount} items)`}
          >
            <LuxuryShoppingBagIcon className="w-4 h-4 text-[#C9BDAA] group-hover:scale-105 transition-transform" />
            <span className="text-xs font-sans tracking-[0.2em] uppercase font-medium">BAG</span>
            <span className="font-mono text-xs text-[#0B0B0A] bg-[#C9BDAA] px-1.5 py-0.2 font-semibold tabular-nums">
              {totalCartCount}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Floating Back to Top Button (Hidden inside Admin Workspace) */}
      {!isAdminView && <BackToTopButton />}
    </div>
  );
}
