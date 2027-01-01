import { AccountVoucher, LoyaltyTier, PaymentPlanId } from '../types';

export interface CreditPlanConfig {
  id: Exclude<PaymentPlanId, 'full'>;
  label: string;
  shortLabel: string;
  months: number;
  annualInterestRate: number; // % p.a.
  monthlyServiceFee: number; // ZAR (illustrative NCA-style disclosure)
  description: string;
}

export const CREDIT_PLANS: CreditPlanConfig[] = [
  {
    id: 'account-3',
    label: '3-Month Interest-Free Plan',
    shortLabel: '3 Months · 0% Interest',
    months: 3,
    annualInterestRate: 0,
    monthlyServiceFee: 0,
    description: 'Split your purchase across three equal monthly instalments with zero interest or service fee.'
  },
  {
    id: 'account-6',
    label: '6-Month Interest-Free Budget Plan',
    shortLabel: '6 Months · 0% Interest',
    months: 6,
    annualInterestRate: 0,
    monthlyServiceFee: 35,
    description: 'Spread seasonal wardrobe essentials over six months with 0% interest and a disclosed monthly account fee.'
  },
  {
    id: 'account-12',
    label: '12-Month Flexible Credit Plan',
    shortLabel: '12 Months · 18.5% p.a.',
    months: 12,
    annualInterestRate: 18.5,
    monthlyServiceFee: 69,
    description: 'Lower monthly instalments across twelve months with transparent cost-of-credit disclosure.'
  }
];

export function getCreditPlanConfig(planId: Exclude<PaymentPlanId, 'full'>): CreditPlanConfig {
  return CREDIT_PLANS.find((p) => p.id === planId) || CREDIT_PLANS[1];
}

export interface PlanBreakdown {
  principal: number;
  months: number;
  annualInterestRate: number;
  monthlyServiceFee: number;
  monthlyPrincipalAndInterest: number;
  monthlyTotal: number;
  totalInterest: number;
  totalServiceFees: number;
  totalRepayable: number;
}

export function calculatePlanBreakdown(
  principal: number,
  planId: Exclude<PaymentPlanId, 'full'>
): PlanBreakdown {
  const plan = getCreditPlanConfig(planId);
  const safePrincipal = Math.max(0, principal);

  if (safePrincipal === 0) {
    return {
      principal: 0,
      months: plan.months,
      annualInterestRate: plan.annualInterestRate,
      monthlyServiceFee: plan.monthlyServiceFee,
      monthlyPrincipalAndInterest: 0,
      monthlyTotal: 0,
      totalInterest: 0,
      totalServiceFees: 0,
      totalRepayable: 0
    };
  }

  let monthlyPrincipalAndInterest = safePrincipal / plan.months;
  if (plan.annualInterestRate > 0) {
    const monthlyRate = plan.annualInterestRate / 100 / 12;
    const factor = Math.pow(1 + monthlyRate, plan.months);
    monthlyPrincipalAndInterest = (safePrincipal * monthlyRate * factor) / (factor - 1);
  }

  const totalServiceFees = plan.monthlyServiceFee * plan.months;
  const totalInterest = Math.max(0, monthlyPrincipalAndInterest * plan.months - safePrincipal);
  const monthlyTotal = monthlyPrincipalAndInterest + plan.monthlyServiceFee;
  const totalRepayable = safePrincipal + totalInterest + totalServiceFees;

  return {
    principal: Math.round(safePrincipal * 100) / 100,
    months: plan.months,
    annualInterestRate: plan.annualInterestRate,
    monthlyServiceFee: plan.monthlyServiceFee,
    monthlyPrincipalAndInterest: Math.round(monthlyPrincipalAndInterest),
    monthlyTotal: Math.round(monthlyTotal),
    totalInterest: Math.round(totalInterest),
    totalServiceFees: Math.round(totalServiceFees),
    totalRepayable: Math.round(totalRepayable)
  };
}

/**
 * Illustrative starter store credit limit for temporary session accounts.
 * Not a real credit assessment.
 */
export const DEFAULT_STARTER_CREDIT_LIMIT = 10000;

export function getLoyaltyTier(lifetimeSpend: number): {
  tier: LoyaltyTier;
  nextTier: LoyaltyTier | null;
  nextThreshold: number | null;
  progressPercent: number;
} {
  if (lifetimeSpend >= 15000) {
    return { tier: 'Atelier Privé', nextTier: null, nextThreshold: null, progressPercent: 100 };
  }
  if (lifetimeSpend >= 5000) {
    const progress = ((lifetimeSpend - 5000) / 10000) * 100;
    return {
      tier: 'Obsidian',
      nextTier: 'Atelier Privé',
      nextThreshold: 15000,
      progressPercent: Math.min(100, Math.max(0, progress))
    };
  }
  const progress = (lifetimeSpend / 5000) * 100;
  return {
    tier: 'Silver',
    nextTier: 'Obsidian',
    nextThreshold: 5000,
    progressPercent: Math.min(100, Math.max(0, progress))
  };
}

export function getNextMonthDueDateLabel(): string {
  const d = new Date();
  d.setMonth(d.getMonth() + 1);
  d.setDate(1);
  return d.toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export function createStarterVouchers(): AccountVoucher[] {
  return [
    {
      code: 'WELCOME10',
      title: '10% Off First Account Order',
      description: 'Exclusive welcome discount when you open your ÉLANE customer account.',
      discountPercent: 10,
      minSpend: 500,
      expires: 'Valid this session',
      used: false
    },
    {
      code: 'LOYALTY15',
      title: '15% Member Archive Offer',
      description: 'Unlock 15% savings on orders over R2,500 paid in full or via instalment plan.',
      discountPercent: 15,
      minSpend: 2500,
      expires: 'Valid this session',
      used: false
    }
  ];
}

export function getPaymentPlanLabel(planId?: PaymentPlanId): string {
  if (!planId || planId === 'full') return 'Full Payment';
  const plan = CREDIT_PLANS.find((p) => p.id === planId);
  return plan ? plan.shortLabel : 'Account Plan';
}
