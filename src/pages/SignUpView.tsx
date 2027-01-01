import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { CustomerAccount } from '../types';
import {
  generateSaltHex,
  hashPasswordWithSalt,
  normalizeEmail
} from '../utils/adminAuth';
import {
  DEFAULT_STARTER_CREDIT_LIMIT,
  createStarterVouchers,
  getNextMonthDueDateLabel
} from '../utils/creditAccount';

interface SignUpViewProps {
  onCreateAccount: (account: CustomerAccount) => void;
  onSignedUp: () => void;
  onGoToLogIn: () => void;
  onBackHome: () => void;
}

const BENEFITS = [
  {
    title: 'Flexible Instalments',
    detail: 'Buy now and spread purchases over 3 or 6 months interest-free, or 12 months with disclosed low interest.'
  },
  {
    title: 'Member Rewards & Vouchers',
    detail: 'Receive welcome savings, earn loyalty points on every Rand spent, and unlock Silver to Atelier Privé perks.'
  },
  {
    title: 'Transparent Credit & Fee Summary',
    detail: 'Upfront service fee disclosure and full monthly cost breakdown before ordering.'
  },
  {
    title: 'Budgeting & Statements',
    detail: 'Track every purchase, repayment, and voucher in one statement ledger with downloadable snapshots.'
  },
  {
    title: 'On-Time Payment Record',
    detail: 'Monitor your repayment consistency over time to understand responsible account management.'
  },
  {
    title: 'Faster Checkout',
    detail: 'Save your Johannesburg or national delivery details once for quicker repeat ordering.'
  }
];

export const SignUpView: React.FC<SignUpViewProps> = ({
  onCreateAccount,
  onSignedUp,
  onGoToLogIn,
  onBackHome
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Johannesburg');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedDisclosure, setAcceptedDisclosure] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Enter your full name to sign up.');
      return;
    }

    const cleanedEmail = normalizeEmail(email);
    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!acceptedDisclosure) {
      setError('Please acknowledge the demo store account disclosure.');
      return;
    }

    setIsSubmitting(true);
    try {
      const saltHex = generateSaltHex();
      const hashHex = await hashPasswordWithSalt(password, saltHex);
      const nowDate = new Date().toLocaleDateString('en-ZA', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });

      const account: CustomerAccount = {
        accountNumber: `EL-ACC-${Math.floor(100000 + Math.random() * 899999)}`,
        openedDate: nowDate,
        fullName: fullName.trim(),
        email: cleanedEmail,
        phone: phone.trim() || '+27 ',
        address: '',
        city: city.trim() || 'Johannesburg',
        postalCode: '',
        saltHex,
        hashHex,
        creditLimit: DEFAULT_STARTER_CREDIT_LIMIT,
        currentBalance: 0,
        lifetimeSpend: 0,
        loyaltyPoints: 150,
        onTimePayments: 0,
        nextDueDate: getNextMonthDueDateLabel(),
        vouchers: createStarterVouchers(),
        transactions: [
          {
            id: `txn-signup-${Date.now()}`,
            date: nowDate,
            type: 'voucher',
            description: 'Account Opened — Welcome Bonus (150 pts & WELCOME10 voucher)',
            reference: 'WELCOME',
            amount: 0
          }
        ],
        instalmentPlans: []
      };

      onCreateAccount(account);
      setPassword('');
      setConfirmPassword('');
      onSignedUp();
    } catch {
      setError('Unable to create your session account in this browser. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-lenis-prevent
      className="min-h-screen bg-[#0B0B0A] text-[#F3F0E9] pt-24 pb-20 px-5 sm:px-8 md:px-12"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between border-b border-[#252422] pb-5 mb-10">
          <button
            onClick={onBackHome}
            className="group inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.2em] text-[#77736D] hover:text-[#F3F0E9] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Store</span>
          </button>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C9BDAA]">
            Sign Up
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Account Benefits */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <span className="text-[11px] font-mono uppercase tracking-[0.3em] text-[#A66A45] block">
                South Africa Store Account
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-light uppercase tracking-tight leading-[1.06] text-[#F3F0E9]">
                Sign Up for Your ÉLANE Account.
              </h1>
              <p className="text-sm text-[#C9BDAA] font-light leading-relaxed max-w-lg">
                Pair flexible monthly payment plans with loyalty vouchers, clear statements, and faster repeat checkout.
              </p>
            </div>

            <div className="divide-y divide-[#252422] border-t border-b border-[#252422]">
              {BENEFITS.map((item, idx) => (
                <div key={item.title} className="py-4 flex items-start gap-4">
                  <span className="font-mono text-xs text-[#A66A45] tabular-nums pt-0.5 shrink-0">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="text-xs font-sans uppercase tracking-[0.14em] text-[#F3F0E9] font-medium">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#77736D] mt-1 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-[#121210] border border-[#252422] flex items-start gap-3 text-[11px] text-[#77736D] leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#C9BDAA] shrink-0 mt-0.5" />
              <span>
                Demo account aligned with South Africa&apos;s National Credit Act disclosure format. No real credit check, bureau reporting, or payment collection occurs, and session data resets when you refresh.
              </span>
            </div>
          </div>

          {/* Right: Dedicated Sign Up Form */}
          <div className="lg:col-span-6 bg-[#121210] border border-[#252422] p-6 sm:p-8 md:p-10">
            <div className="border-b border-[#252422] pb-4 mb-6">
              <h2 className="font-serif text-3xl uppercase tracking-wide text-[#F3F0E9]">
                Sign Up
              </h2>
              <p className="text-xs text-[#77736D] mt-1">
                Create your temporary session account for flexible plans, vouchers, and saved checkout.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Thabo Mokoena"
                    className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2.5 text-sm text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Johannesburg"
                    className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2.5 text-sm text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                  Mobile Number (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+27 82 000 0000"
                  className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2.5 text-sm text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                  Email Address
                </label>
                <input
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2.5 text-sm text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                  Create Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full bg-[#0B0B0A] border border-[#252422] pl-3 pr-10 py-2.5 text-sm text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77736D] hover:text-[#F3F0E9] cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#C9BDAA]">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full bg-[#0B0B0A] border border-[#252422] px-3 py-2.5 text-sm text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none"
                />
              </div>

              {/* Demo Disclosure */}
              <div className="pt-3 mt-2 border-t border-[#252422]">
                <label className="flex items-start gap-2.5 text-[11px] text-[#77736D] cursor-pointer leading-relaxed">
                  <input
                    type="checkbox"
                    checked={acceptedDisclosure}
                    onChange={(e) => setAcceptedDisclosure(e.target.checked)}
                    className="mt-0.5 accent-[#C9BDAA]"
                  />
                  <span>
                    I understand this is a temporary, simulated store account with illustrative instalment fees (up to 18.5% p.a. on 12-month plans) and no real credit agreement.
                  </span>
                </label>
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs text-[#F87171] border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 bg-[#F3F0E9] hover:bg-[#C9BDAA] disabled:opacity-50 text-[#0B0B0A] text-xs font-sans uppercase tracking-[0.22em] font-semibold transition-colors cursor-pointer"
              >
                {isSubmitting ? 'Please wait...' : 'Sign Up'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#252422] text-center text-xs text-[#77736D]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={onGoToLogIn}
                className="text-[#C9BDAA] hover:text-[#F3F0E9] uppercase tracking-[0.14em] font-mono text-[11px] ml-1 cursor-pointer"
              >
                Log In
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
