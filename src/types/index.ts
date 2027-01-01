export type ProductCategory = 
  | 'ALL'
  | 'NEW ARRIVALS'
  | 'ESSENTIALS'
  | 'OUTERWEAR'
  | 'TAILORING'
  | 'KNITWEAR'
  | 'ACCESSORIES';

export type ProductSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'ONE SIZE';

export interface Product {
  id: string;
  code: string; // e.g. E01
  name: string;
  price: number; // in ZAR (R)
  category: ProductCategory;
  color: string;
  colorName: string;
  description: string;
  details: {
    material: string;
    fit: string;
    care: string;
    shipping: string;
  };
  sizes: ProductSize[];
  primaryImage: string;
  secondaryImage: string;
  isNewArrival?: boolean;
  isEssential?: boolean;
}

export interface CartItem {
  product: Product;
  size: ProductSize;
  quantity: number;
}

export interface LookbookLook {
  id: string;
  number: string; // e.g. "LOOK 01"
  title: string;
  subtitle: string;
  image: string;
  aspect: string;
  quote: string;
  featuredProducts: string[]; // product IDs
  notes: string;
}

export interface JournalArticle {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  excerpt: string;
  content: string[];
}

export type PageView = 
  | 'home'
  | 'shop'
  | 'collection'
  | 'campaign'
  | 'journal'
  | 'about'
  | 'contact'
  | 'account'
  | 'login'
  | 'signup'
  | 'admin';

export type FaqCategory =
  | 'SIZING & FIT'
  | 'ORDERS & SHIPPING'
  | 'MATERIALS & CARE'
  | 'ATELIER & SERVICES';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export type SessionOrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered';

export type PaymentPlanId = 'full' | 'account-3' | 'account-6' | 'account-12';

export interface SessionOrder {
  orderNumber: string;
  date: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  items: CartItem[];
  subtotal: number;
  discountAmount?: number;
  voucherCode?: string;
  shipping: number;
  total: number;
  paymentPlan?: PaymentPlanId;
  monthlyInstalment?: number;
  status: SessionOrderStatus;
}

export type LoyaltyTier = 'Silver' | 'Obsidian' | 'Atelier Privé';

export interface AccountVoucher {
  code: string;
  title: string;
  description: string;
  discountPercent: number;
  minSpend: number;
  expires: string;
  used: boolean;
}

export type AccountTransactionType = 'purchase' | 'payment' | 'voucher' | 'fee';

export interface AccountTransaction {
  id: string;
  date: string;
  type: AccountTransactionType;
  description: string;
  reference: string;
  amount: number; // positive = debit/charge, negative = credit/payment
}

export interface ActiveInstalmentPlan {
  id: string;
  orderNumber: string;
  dateStarted: string;
  planId: Exclude<PaymentPlanId, 'full'>;
  months: number;
  annualInterestRate: number;
  monthlyServiceFee: number;
  principal: number;
  monthlyInstalment: number;
  remainingBalance: number;
  monthsPaid: number;
}

export interface CustomerAccount {
  accountNumber: string;
  openedDate: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  avatarUrl?: string;
  saltHex: string;
  hashHex: string;
  creditLimit: number;
  currentBalance: number;
  lifetimeSpend: number;
  loyaltyPoints: number;
  onTimePayments: number;
  nextDueDate: string;
  vouchers: AccountVoucher[];
  transactions: AccountTransaction[];
  instalmentPlans: ActiveInstalmentPlan[];
}

export interface ChangeLogEntry {
  id: string;
  timestamp: string;
  area: string;
  summary: string;
}

export interface SectionVisibility {
  marquee: boolean;
  newForm: boolean;
  philosophy: boolean;
  newArrivals: boolean;
  essentials: boolean;
  categories: boolean;
  campaign: boolean;
  lookbook: boolean;
  journal: boolean;
  faq: boolean;
}

export interface PhilosophyPillar {
  title: string;
  description: string;
}

export interface SiteContent {
  announcement: {
    enabled: boolean;
    text: string;
  };
  hero: {
    topLeft: string;
    topCenter: string;
    topRight: string;
    kicker: string;
    brand: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    statusLabel: string;
    scrollLabel: string;
  };
  marquee: {
    words: string[];
  };
  newForm: {
    label: string;
    title: string;
    subtitle: string;
    overlayLine1: string;
    overlayLine2: string;
    overlayLine3: string;
    footnoteLeft: string;
    footnoteRight: string;
    image: string;
  };
  philosophy: {
    label: string;
    headline: string;
    bodyPrimary: string;
    bodySecondary: string;
    ctaLabel: string;
    pillars: PhilosophyPillar[];
  };
  campaign: {
    label: string;
    director: string;
    kicker: string;
    headline: string;
    subheadline: string;
    description: string;
    ctaLabel: string;
    metaLeft: string;
    metaCenter: string;
    metaRight: string;
    image: string;
  };
  about: {
    monographLabel: string;
    kicker: string;
    headline: string;
    quote: string;
    originHeading: string;
    originPrimary: string;
    originSecondary: string;
    image: string;
    ctaHeading: string;
    ctaSub: string;
    ctaButton: string;
  };
  contact: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    studioName: string;
    addressLine1: string;
    addressLine2: string;
    email: string;
    phone: string;
    hours: string;
    hoursNote: string;
  };
  footer: {
    eyebrow: string;
    tagline: string;
    description: string;
    newsletterTitle: string;
    newsletterCopy: string;
    copyright: string;
  };
  sectionVisibility: SectionVisibility;
}
