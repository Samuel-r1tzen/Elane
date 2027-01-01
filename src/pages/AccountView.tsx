import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Camera,
  Check,
  Copy,
  Download,
  Lock,
  Trash2
} from 'lucide-react';
import {
  CustomerAccount,
  PageView,
  PaymentPlanId,
  Product
} from '../types';
import {
  CREDIT_PLANS,
  calculatePlanBreakdown,
  getLoyaltyTier,
  getPaymentPlanLabel
} from '../utils/creditAccount';
import { AccountAvatar } from '../components/AccountAvatar';

type AccountTab = 'overview' | 'budget' | 'statements' | 'loyalty' | 'profile';

interface AccountViewProps {
  account: CustomerAccount;
  products: Product[];
  onUpdateAccount: (next: CustomerAccount) => void;
  onMakePayment: (amount: number) => void;
  onSignOut: () => void;
  onNavigate: (view: PageView) => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  account,
  products,
  onUpdateAccount,
  onMakePayment,
  onSignOut,
  onNavigate
}) => {
  const [activeTab, setActiveTab] = useState<AccountTab>('overview');
  const [calcAmount, setCalcAmount] = useState<string>(String(products[1]?.price || 2499));
  const [calcPlanId, setCalcPlanId] = useState<Exclude<PaymentPlanId, 'full'>>('account-6');
  const [paymentInput, setPaymentInput] = useState<string>('');
  const [paymentMessage, setPaymentMessage] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [profileDraft, setProfileDraft] = useState({
    fullName: account.fullName,
    phone: account.phone,
    address: account.address,
    city: account.city,
    postalCode: account.postalCode
  });

  const availableCredit = Math.max(0, account.creditLimit - account.currentBalance);
  const creditUsedPct =
    account.creditLimit > 0
      ? Math.min(100, Math.round((account.currentBalance / account.creditLimit) * 100))
      : 0;
  const minimumMonthlyDue = account.instalmentPlans.reduce(
    (sum, plan) => sum + (plan.remainingBalance > 0 ? Math.min(plan.monthlyInstalment, plan.remainingBalance) : 0),
    0
  );
  const displayDue =
    minimumMonthlyDue > 0
      ? minimumMonthlyDue
      : account.currentBalance > 0
      ? Math.min(account.currentBalance, Math.ceil(account.currentBalance * 0.25))
      : 0;

  const tierInfo = getLoyaltyTier(account.lifetimeSpend);
  const calcBreakdown = calculatePlanBreakdown(Number(calcAmount) || 0, calcPlanId);

  const handleCopyVoucher = (code: string) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentMessage(null);
    const amount = Math.round((Number(paymentInput) || 0) * 100) / 100;
    if (amount <= 0) {
      setPaymentMessage('Enter a payment amount greater than R0.');
      return;
    }
    if (amount > account.currentBalance) {
      setPaymentMessage(`Maximum payment is your current balance of R${account.currentBalance.toLocaleString()}.`);
      return;
    }
    onMakePayment(amount);
    setPaymentInput('');
    setPaymentMessage(`Payment of R${amount.toLocaleString()} applied to your account.`);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAccount({
      ...account,
      fullName: profileDraft.fullName.trim() || account.fullName,
      phone: profileDraft.phone.trim(),
      address: profileDraft.address.trim(),
      city: profileDraft.city.trim(),
      postalCode: profileDraft.postalCode.trim()
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please choose an image file (JPG, PNG, or WebP).');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Image must be 2 MB or smaller.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string' && result.startsWith('data:image/')) {
        onUpdateAccount({
          ...account,
          avatarUrl: result
        });
      }
    };
    reader.onerror = () => {
      setAvatarError('Could not read the selected image.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveAvatar = () => {
    setAvatarError(null);
    onUpdateAccount({
      ...account,
      avatarUrl: undefined
    });
  };

  const handleDownloadStatement = () => {
    const lines = [
      'ELANE ATELIER — CUSTOMER ACCOUNT STATEMENT',
      `Account Number: ${account.accountNumber}`,
      `Account Holder: ${account.fullName} (${account.email})`,
      `Generated: ${new Date().toLocaleString('en-ZA')}`,
      `Loyalty Tier: ${tierInfo.tier} (${account.loyaltyPoints} pts)`,
      `Credit Limit: R${account.creditLimit.toLocaleString()}`,
      `Current Balance: R${account.currentBalance.toLocaleString()}`,
      `Available Credit: R${availableCredit.toLocaleString()}`,
      '',
      'TRANSACTIONS',
      ...account.transactions.map(
        (t) =>
          `${t.date} | ${t.reference} | ${t.description} | ${
            t.amount === 0 ? 'R0' : t.amount > 0 ? `+R${t.amount.toLocaleString()}` : `-R${Math.abs(t.amount).toLocaleString()}`
          }`
      ),
      '',
      'Note: Temporary session statement. Not an official credit bureau or NCA financial document.'
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `elane-statement-${account.accountNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const TABS: { id: AccountTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'budget', label: 'Budget & Plans' },
    { id: 'statements', label: 'Statements & Pay' },
    { id: 'loyalty', label: 'Loyalty & Vouchers' },
    { id: 'profile', label: 'Profile & Credit' }
  ];

  return (
    <div
      data-lenis-prevent
      className="min-h-screen bg-[#0B0B0A] text-[#F3F0E9] pt-24 pb-24 px-5 sm:px-8 md:px-12 touch-pan-y"
    >
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#252422] pb-6">
          <div>
            <button
              onClick={() => onNavigate('home')}
              className="group inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.2em] text-[#77736D] hover:text-[#F3F0E9] transition-colors cursor-pointer mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Return to Store</span>
            </button>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="group relative rounded-full focus:outline-none cursor-pointer shrink-0"
                aria-label="Change profile picture"
                title="Change profile picture"
              >
                <AccountAvatar
                  name={account.fullName}
                  avatarUrl={account.avatarUrl}
                  isSignedIn
                  size="lg"
                  className="group-hover:border-[#F3F0E9]"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#F3F0E9] text-[#0B0B0A] border border-[#0B0B0A] flex items-center justify-center group-hover:bg-[#C9BDAA] transition-colors">
                  <Camera className="w-2.5 h-2.5" />
                </span>
              </button>
              <div>
                <h1 className="font-serif text-3xl sm:text-5xl font-light uppercase tracking-wide text-[#F3F0E9]">
                  {account.fullName}
                </h1>
                <p className="text-xs font-mono text-[#C9BDAA] mt-1 tracking-wider">
                  {account.accountNumber} · {tierInfo.tier} Member · Opened {account.openedDate}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onNavigate('shop')}
              className="px-4 py-2.5 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-[11px] font-mono uppercase tracking-[0.16em] font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Shop Archive</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onSignOut}
              className="px-3.5 py-2.5 border border-[#252422] hover:border-[#C9BDAA] text-[#C9BDAA] hover:text-[#F3F0E9] text-[11px] font-mono uppercase tracking-[0.14em] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Account Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#252422]">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-[11px] font-mono uppercase tracking-[0.15em] whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
                  isActive
                    ? 'border-[#F3F0E9] text-[#F3F0E9]'
                    : 'border-transparent text-[#77736D] hover:text-[#F3F0E9]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Credit KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#252422] divide-x divide-y lg:divide-y-0 divide-[#252422] bg-[#121210]">
              <div className="p-5 sm:p-6">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#77736D]">
                  Available Credit
                </p>
                <p className="font-mono text-2xl sm:text-3xl text-[#F3F0E9] tabular-nums mt-2">
                  R{availableCredit.toLocaleString()}
                </p>
                <p className="text-[11px] font-mono text-[#C9BDAA] tabular-nums mt-1">
                  of R{account.creditLimit.toLocaleString()} limit
                </p>
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#77736D]">
                  Current Balance
                </p>
                <p className="font-mono text-2xl sm:text-3xl text-[#F3F0E9] tabular-nums mt-2">
                  R{account.currentBalance.toLocaleString()}
                </p>
                <p className="text-[11px] font-mono text-[#77736D] tabular-nums mt-1">
                  {creditUsedPct}% utilised
                </p>
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#77736D]">
                  Next Instalment
                </p>
                <p className="font-mono text-2xl sm:text-3xl text-[#F3F0E9] tabular-nums mt-2">
                  R{displayDue.toLocaleString()}
                </p>
                <p className="text-[11px] font-mono text-[#C9BDAA] mt-1">
                  {displayDue > 0 ? `Due ${account.nextDueDate}` : 'Nothing due'}
                </p>
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#77736D]">
                  Loyalty Points
                </p>
                <p className="font-mono text-2xl sm:text-3xl text-[#F3F0E9] tabular-nums mt-2">
                  {account.loyaltyPoints.toLocaleString()}
                </p>
                <p className="text-[11px] font-mono text-[#A66A45] mt-1">
                  {tierInfo.tier} Tier
                </p>
              </div>
            </div>

            {/* Credit Utilisation Bar */}
            <div className="bg-[#121210] border border-[#252422] p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-sans uppercase tracking-[0.14em] text-[#C9BDAA]">
                  Store Credit Utilisation
                </span>
                <span className="font-mono text-[#F3F0E9] tabular-nums">
                  R{account.currentBalance.toLocaleString()} / R{account.creditLimit.toLocaleString()}
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#252422] overflow-hidden">
                <div
                  className="h-full bg-[#C9BDAA] transition-all duration-500"
                  style={{ width: `${creditUsedPct}%` }}
                />
              </div>
              <p className="text-[11px] text-[#77736D]">
                Keeping credit utilisation below 30% and paying on time helps maintain healthy account standing.
              </p>
            </div>

            {/* Split: Standing + Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 bg-[#121210] border border-[#252422] p-6 space-y-5">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#A66A45]">
                    Account Standing
                  </span>
                  <h2 className="font-serif text-2xl uppercase text-[#F3F0E9] mt-1">
                    {account.currentBalance === 0 ? 'Clear & Active' : 'In Good Standing'}
                  </h2>
                  <p className="text-xs text-[#77736D] mt-1 leading-relaxed">
                    On-time repayments build a positive internal payment record and help keep your flexible instalment facility open.
                  </p>
                </div>

                <div className="space-y-2.5 text-xs font-mono pt-2 border-t border-[#252422]">
                  <div className="flex justify-between">
                    <span className="text-[#77736D]">On-Time Payments</span>
                    <span className="text-[#F3F0E9] tabular-nums">{account.onTimePayments}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#77736D]">Active Plans</span>
                    <span className="text-[#F3F0E9] tabular-nums">
                      {account.instalmentPlans.filter((p) => p.remainingBalance > 0).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#77736D]">Available Vouchers</span>
                    <span className="text-[#F3F0E9] tabular-nums">
                      {account.vouchers.filter((v) => !v.used).length}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => setActiveTab('statements')}
                    className="px-4 py-2 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-[11px] font-mono uppercase tracking-wider font-semibold cursor-pointer"
                  >
                    Make a Payment
                  </button>
                  <button
                    onClick={() => setActiveTab('loyalty')}
                    className="px-4 py-2 border border-[#252422] hover:border-[#C9BDAA] text-[#C9BDAA] hover:text-[#F3F0E9] text-[11px] font-mono uppercase tracking-wider cursor-pointer"
                  >
                    View Vouchers
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#121210] border border-[#252422]">
                <div className="px-5 py-4 border-b border-[#252422] flex items-center justify-between">
                  <h2 className="font-serif text-xl uppercase tracking-wide text-[#F3F0E9]">
                    Recent Activity
                  </h2>
                  <button
                    onClick={() => setActiveTab('statements')}
                    className="text-[11px] font-mono uppercase text-[#C9BDAA] hover:text-[#F3F0E9] cursor-pointer"
                  >
                    Full Statement
                  </button>
                </div>
                <div className="divide-y divide-[#252422]">
                  {account.transactions.slice(0, 5).map((txn) => (
                    <div
                      key={txn.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-4 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="text-[#F3F0E9] truncate">{txn.description}</p>
                        <p className="text-[10px] font-mono text-[#77736D] mt-0.5">
                          {txn.date} · {txn.reference}
                        </p>
                      </div>
                      <span
                        className={`font-mono tabular-nums shrink-0 ${
                          txn.amount < 0 ? 'text-[#C9BDAA]' : 'text-[#F3F0E9]'
                        }`}
                      >
                        {txn.amount === 0
                          ? '—'
                          : txn.amount > 0
                          ? `+R${txn.amount.toLocaleString()}`
                          : `-R${Math.abs(txn.amount).toLocaleString()}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BUDGET & PLANS TAB */}
        {activeTab === 'budget' && (
          <div className="space-y-8">
            <div className="bg-[#121210] border border-[#252422] p-5 sm:p-6 space-y-6">
              <div>
                <h2 className="font-serif text-2xl uppercase tracking-wide text-[#F3F0E9]">
                  Budget & Instalment Planner
                </h2>
                <p className="text-xs text-[#77736D] mt-1">
                  Compare monthly instalments, service fees, and interest before purchasing on your ÉLANE account.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-5 space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                      Purchase Amount (R)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={calcAmount}
                      onChange={(e) => setCalcAmount(e.target.value)}
                      className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2.5 text-sm font-mono tabular-nums text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                      Choose Payment Plan
                    </label>
                    {CREDIT_PLANS.map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setCalcPlanId(plan.id)}
                        className={`w-full text-left p-3.5 border transition-colors cursor-pointer ${
                          calcPlanId === plan.id
                            ? 'bg-[#1A1A17] border-[#F3F0E9]'
                            : 'bg-[#0B0B0A] border-[#252422] hover:border-[#77736D]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-sans uppercase tracking-wider text-[#F3F0E9] font-medium">
                            {plan.shortLabel}
                          </span>
                          <span className="text-[10px] font-mono text-[#C9BDAA] tabular-nums">
                            {plan.monthlyServiceFee === 0 ? 'R0 fee' : `R${plan.monthlyServiceFee}/mo fee`}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#77736D] mt-1 leading-snug">
                          {plan.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live NCA Cost Breakdown */}
                <div className="md:col-span-7 bg-[#0B0B0A] border border-[#252422] p-5 sm:p-6 space-y-5">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#A66A45]">
                      Estimated Monthly Instalment
                    </p>
                    <p className="font-mono text-4xl text-[#F3F0E9] tabular-nums mt-1">
                      R{calcBreakdown.monthlyTotal.toLocaleString()}
                      <span className="text-sm text-[#77736D] font-normal"> / month</span>
                    </p>
                  </div>

                  <div className="space-y-2.5 text-xs font-mono pt-4 border-t border-[#252422]">
                    <div className="flex justify-between">
                      <span className="text-[#77736D]">Purchase Principal</span>
                      <span className="text-[#F3F0E9] tabular-nums">
                        R{calcBreakdown.principal.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#77736D]">Term Length</span>
                      <span className="text-[#F3F0E9] tabular-nums">{calcBreakdown.months} months</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#77736D]">Annual Interest Rate</span>
                      <span className="text-[#F3F0E9] tabular-nums">{calcBreakdown.annualInterestRate}% p.a.</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#77736D]">Total Interest</span>
                      <span className="text-[#F3F0E9] tabular-nums">
                        R{calcBreakdown.totalInterest.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#77736D]">Total Monthly Service Fees</span>
                      <span className="text-[#F3F0E9] tabular-nums">
                        R{calcBreakdown.totalServiceFees.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-[#252422] text-sm font-medium">
                      <span className="text-[#C9BDAA]">Total Repayable</span>
                      <span className="text-[#F3F0E9] tabular-nums">
                        R{calcBreakdown.totalRepayable.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#77736D] leading-relaxed">
                    Cost-of-credit disclosure shown for budgeting transparency in line with South African retail credit principles. Exact charges apply only in this simulated session.
                  </p>
                </div>
              </div>
            </div>

            {/* Active Instalment Plans */}
            <div className="bg-[#121210] border border-[#252422]">
              <div className="px-5 py-4 border-b border-[#252422] flex items-center justify-between">
                <h3 className="font-serif text-xl uppercase tracking-wide text-[#F3F0E9]">
                  Active Instalment Plans
                </h3>
                <span className="font-mono text-xs text-[#77736D] tabular-nums">
                  {account.instalmentPlans.length}
                </span>
              </div>
              {account.instalmentPlans.length === 0 ? (
                <div className="p-8 text-xs text-[#77736D]">
                  No active instalment plans yet. Choose an ÉLANE Account payment plan at checkout to see your repayment schedule here.
                </div>
              ) : (
                <div className="divide-y divide-[#252422]">
                  {account.instalmentPlans.map((plan) => (
                    <div
                      key={plan.id}
                      className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-mono text-[#F3F0E9]">
                          {plan.orderNumber} · {getPaymentPlanLabel(plan.planId)}
                        </p>
                        <p className="text-[#77736D] mt-0.5 tabular-nums">
                          Started {plan.dateStarted} · R{plan.monthlyInstalment.toLocaleString()}/month
                        </p>
                      </div>
                      <div className="sm:text-right font-mono tabular-nums">
                        <p className="text-[#F3F0E9]">
                          R{plan.remainingBalance.toLocaleString()} left
                        </p>
                        <p className="text-[10px] text-[#C9BDAA]">
                          {plan.remainingBalance <= 0 ? 'Settled' : `Next due ${account.nextDueDate}`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STATEMENTS & PAY TAB */}
        {activeTab === 'statements' && (
          <div className="space-y-8">
            {/* Make a Payment */}
            <div className="bg-[#121210] border border-[#252422] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl uppercase tracking-wide text-[#F3F0E9]">
                    Make a Payment
                  </h2>
                  <p className="text-xs text-[#77736D] mt-0.5 tabular-nums">
                    Current balance: R{account.currentBalance.toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {displayDue > 0 && (
                    <button
                      type="button"
                      onClick={() => setPaymentInput(String(displayDue))}
                      className="px-3 py-1.5 border border-[#252422] hover:border-[#C9BDAA] text-[11px] font-mono text-[#C9BDAA] hover:text-[#F3F0E9] cursor-pointer tabular-nums"
                    >
                      Pay Due (R{displayDue.toLocaleString()})
                    </button>
                  )}
                  {account.currentBalance > 0 && (
                    <button
                      type="button"
                      onClick={() => setPaymentInput(String(account.currentBalance))}
                      className="px-3 py-1.5 border border-[#252422] hover:border-[#C9BDAA] text-[11px] font-mono text-[#C9BDAA] hover:text-[#F3F0E9] cursor-pointer tabular-nums"
                    >
                      Pay Full Balance
                    </button>
                  )}
                </div>
              </div>

              <form onSubmit={handlePaymentSubmit} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="number"
                  min={1}
                  step="1"
                  value={paymentInput}
                  onChange={(e) => setPaymentInput(e.target.value)}
                  placeholder="Enter amount in ZAR"
                  disabled={account.currentBalance === 0}
                  className="flex-1 bg-[#0B0B0A] border border-[#252422] px-3.5 py-2.5 text-sm font-mono tabular-nums text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none disabled:opacity-40"
                />
                <button
                  type="submit"
                  disabled={account.currentBalance === 0}
                  className="px-6 py-2.5 bg-[#F3F0E9] hover:bg-[#C9BDAA] disabled:opacity-40 text-[#0B0B0A] text-xs font-mono uppercase tracking-[0.16em] font-semibold cursor-pointer whitespace-nowrap"
                >
                  Apply Payment
                </button>
              </form>

              {paymentMessage && (
                <p className="text-xs font-mono text-[#C9BDAA]">{paymentMessage}</p>
              )}
            </div>

            {/* Transaction Ledger */}
            <div className="bg-[#121210] border border-[#252422]">
              <div className="px-5 py-4 border-b border-[#252422] flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-xl uppercase tracking-wide text-[#F3F0E9]">
                  Account Statement
                </h2>
                <button
                  onClick={handleDownloadStatement}
                  className="px-3.5 py-2 border border-[#252422] hover:border-[#C9BDAA] text-[11px] font-mono uppercase tracking-wider text-[#C9BDAA] hover:text-[#F3F0E9] flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Statement</span>
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[560px]">
                  <thead>
                    <tr className="border-b border-[#252422] text-[10px] font-mono uppercase tracking-[0.15em] text-[#77736D]">
                      <th className="py-3 px-4 font-normal">Date</th>
                      <th className="py-3 px-3 font-normal">Reference</th>
                      <th className="py-3 px-3 font-normal">Description</th>
                      <th className="py-3 px-4 font-normal text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#252422] text-xs">
                    {account.transactions.map((txn) => (
                      <tr key={txn.id} className="hover:bg-[#161614]">
                        <td className="py-3 px-4 font-mono text-[#77736D] whitespace-nowrap">
                          {txn.date}
                        </td>
                        <td className="py-3 px-3 font-mono text-[#C9BDAA] whitespace-nowrap">
                          {txn.reference}
                        </td>
                        <td className="py-3 px-3 text-[#F3F0E9]">{txn.description}</td>
                        <td
                          className={`py-3 px-4 font-mono text-right tabular-nums whitespace-nowrap ${
                            txn.amount < 0 ? 'text-[#C9BDAA]' : 'text-[#F3F0E9]'
                          }`}
                        >
                          {txn.amount === 0
                            ? 'R0'
                            : txn.amount > 0
                            ? `+R${txn.amount.toLocaleString()}`
                            : `-R${Math.abs(txn.amount).toLocaleString()}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* LOYALTY & VOUCHERS TAB */}
        {activeTab === 'loyalty' && (
          <div className="space-y-8">
            <div className="bg-[#121210] border border-[#252422] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#A66A45]">
                    ÉLANE Loyalty Programme
                  </span>
                  <h2 className="font-serif text-3xl uppercase text-[#F3F0E9] mt-1">
                    {tierInfo.tier} Tier
                  </h2>
                </div>
                <p className="font-mono text-sm text-[#C9BDAA] tabular-nums">
                  {account.loyaltyPoints.toLocaleString()} pts · R{account.lifetimeSpend.toLocaleString()} spend
                </p>
              </div>
              <div className="w-full h-1.5 bg-[#252422] overflow-hidden">
                <div
                  className="h-full bg-[#A66A45] transition-all duration-500"
                  style={{ width: `${tierInfo.progressPercent}%` }}
                />
              </div>
              <p className="text-xs text-[#77736D]">
                {tierInfo.nextTier && tierInfo.nextThreshold
                  ? `Spend R${Math.max(0, tierInfo.nextThreshold - account.lifetimeSpend).toLocaleString()} more to unlock ${tierInfo.nextTier} benefits.`
                  : 'Highest tier unlocked — full atelier benefits active.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {account.vouchers.map((voucher) => (
                <div
                  key={voucher.code}
                  className="bg-[#121210] border border-[#252422] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.18em]">
                      <span className="text-[#A66A45]">
                        {voucher.discountPercent}% Off
                      </span>
                      <span className="text-[#77736D]">
                        {voucher.used ? 'Used' : 'Available'}
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl uppercase text-[#F3F0E9]">
                      {voucher.title}
                    </h3>
                    <p className="text-xs text-[#77736D] leading-relaxed">
                      {voucher.description} Minimum spend R{voucher.minSpend.toLocaleString()}.
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#252422] flex items-center justify-between gap-3">
                    <span className="font-mono text-sm tracking-[0.18em] text-[#C9BDAA]">
                      {voucher.code}
                    </span>
                    <button
                      type="button"
                      disabled={voucher.used}
                      onClick={() => handleCopyVoucher(voucher.code)}
                      className="px-3 py-1.5 border border-[#252422] hover:border-[#C9BDAA] disabled:opacity-40 text-[11px] font-mono uppercase text-[#F3F0E9] flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedCode === voucher.code ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#C9BDAA]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Code</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROFILE & CREDIT TAB */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-[#121210] border border-[#252422] p-5 sm:p-6 space-y-6"
          >
            <div>
              <h2 className="font-serif text-2xl uppercase tracking-wide text-[#F3F0E9]">
                Profile Picture & Delivery Details
              </h2>
              <p className="text-xs text-[#77736D] mt-1">
                Saved details automatically populate checkout for faster ordering.
              </p>
            </div>

            {/* Profile Picture Picker */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-[#252422]">
              <AccountAvatar
                name={account.fullName}
                avatarUrl={account.avatarUrl}
                isSignedIn
                size="xl"
              />
              <div className="space-y-2.5">
                <p className="text-xs uppercase tracking-[0.14em] text-[#C9BDAA]">
                  Profile Picture
                </p>
                <p className="text-xs text-[#77736D]">
                  Displayed as your round account icon in the top navigation bar. Stored in memory for this session only.
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 border border-[#252422] hover:border-[#C9BDAA] text-[11px] font-mono uppercase tracking-[0.14em] text-[#F3F0E9] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#C9BDAA]" />
                    <span>{account.avatarUrl ? 'Change Photo' : 'Upload Photo'}</span>
                  </button>
                  {account.avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="px-3.5 py-2 border border-[#252422] hover:border-[#EF4444] text-[11px] font-mono uppercase tracking-[0.14em] text-[#77736D] hover:text-[#EF4444] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                {avatarError && (
                  <p role="alert" className="text-[11px] text-[#F87171]">
                    {avatarError}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profileDraft.fullName}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, fullName: e.target.value })
                  }
                  className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2 text-sm text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={profileDraft.phone}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, phone: e.target.value })
                  }
                  className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2 text-sm text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                  Street Address
                </label>
                <input
                  type="text"
                  value={profileDraft.address}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, address: e.target.value })
                  }
                  placeholder="44 Stanley Avenue, Braamfontein Werf"
                  className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2 text-sm text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                  City
                </label>
                <input
                  type="text"
                  value={profileDraft.city}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, city: e.target.value })
                  }
                  className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2 text-sm text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={profileDraft.postalCode}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, postalCode: e.target.value })
                  }
                  placeholder="2092"
                  className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2 text-sm text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs font-mono text-[#C9BDAA]">
                {profileSaved
                  ? 'Profile updated for this session.'
                  : `Current indicative limit: R${account.creditLimit.toLocaleString()}`}
              </p>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-xs font-mono uppercase tracking-[0.18em] font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
