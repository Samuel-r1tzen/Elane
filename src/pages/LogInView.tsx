import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { CustomerAccount } from '../types';
import {
  constantTimeEqual,
  generateSaltHex,
  hashPasswordWithSalt,
  normalizeEmail
} from '../utils/adminAuth';
import {
  DEFAULT_STARTER_CREDIT_LIMIT,
  createStarterVouchers,
  getNextMonthDueDateLabel
} from '../utils/creditAccount';

interface LogInViewProps {
  existingAccount: CustomerAccount | null;
  onCreateAccount: (account: CustomerAccount) => void;
  onLoggedIn: () => void;
  onResetAccount: () => void;
  onGoToSignUp: () => void;
  onBackHome: () => void;
}

export const LogInView: React.FC<LogInViewProps> = ({
  existingAccount,
  onCreateAccount,
  onLoggedIn,
  onResetAccount,
  onGoToSignUp,
  onBackHome
}) => {
  const [email, setEmail] = useState(existingAccount?.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanedEmail = normalizeEmail(email);
    if (!cleanedEmail || !cleanedEmail.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (!existingAccount) {
        // Start a temporary in-memory session directly on first Log In
        const saltHex = generateSaltHex();
        const hashHex = await hashPasswordWithSalt(password, saltHex);
        const nowDate = new Date().toLocaleDateString('en-ZA', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });
        const localPart = cleanedEmail.split('@')[0] || 'Member';
        const derivedName = localPart
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (ch) => ch.toUpperCase())
          .trim();
        const tempAccount: CustomerAccount = {
          accountNumber: `EL-ACC-${Math.floor(100000 + Math.random() * 899999)}`,
          openedDate: nowDate,
          fullName: derivedName || 'ÉLANE Member',
          email: cleanedEmail,
          phone: '+27 ',
          address: '',
          city: 'Johannesburg',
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
              id: `txn-login-${Date.now()}`,
              date: nowDate,
              type: 'voucher',
              description: 'Temporary Session Started — Welcome Bonus (150 pts & WELCOME10 voucher)',
              reference: 'SESSION',
              amount: 0
            }
          ],
          instalmentPlans: []
        };

        onCreateAccount(tempAccount);
        setPassword('');
        onLoggedIn();
        return;
      }

      const candidateHash = await hashPasswordWithSalt(password, existingAccount.saltHex);
      const emailMatches = constantTimeEqual(cleanedEmail, existingAccount.email);
      const passwordMatches = constantTimeEqual(candidateHash, existingAccount.hashHex);
      if (!emailMatches || !passwordMatches) {
        setError('Incorrect email or password for this session account.');
        setIsSubmitting(false);
        return;
      }
      setPassword('');
      onLoggedIn();
    } catch {
      setError('Unable to verify credentials in this browser. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-lenis-prevent
      className="min-h-screen bg-[#0B0B0A] text-[#F3F0E9] pt-24 pb-20 px-5 sm:px-8 md:px-12 flex flex-col"
    >
      <div className="max-w-5xl w-full mx-auto">
        <div className="flex items-center justify-between border-b border-[#252422] pb-5 mb-12">
          <button
            onClick={onBackHome}
            className="group inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.2em] text-[#77736D] hover:text-[#F3F0E9] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Store</span>
          </button>
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C9BDAA]">
            Log In
          </span>
        </div>

        <div className="max-w-md mx-auto">
          <div className="text-center space-y-3 mb-8">
            <span className="text-[11px] font-mono uppercase tracking-[0.3em] text-[#A66A45] block">
              ÉLANE Customer Account
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-light uppercase tracking-wide text-[#F3F0E9]">
              Log In
            </h1>
            <p className="text-xs text-[#77736D] leading-relaxed">
              {existingAccount
                ? `Log back into your active session account (${existingAccount.email}). Session data clears when you refresh the page.`
                : 'Enter any email and password (6+ characters) to log in for a temporary session. Nothing is saved after refresh.'}
            </p>
          </div>

          <div className="bg-[#121210] border border-[#252422] p-6 sm:p-8 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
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
                {isSubmitting ? 'Please wait...' : 'Log In'}
              </button>
            </form>

            {existingAccount && (
              <div className="pt-4 border-t border-[#252422] flex items-center justify-between text-[11px] font-mono gap-3">
                {confirmReset ? (
                  <>
                    <span className="text-[#C9BDAA]">Clear session account?</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAccount();
                          setEmail('');
                          setPassword('');
                          setConfirmReset(false);
                        }}
                        className="text-[#EF4444] uppercase cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="text-[#77736D] hover:text-[#F3F0E9] uppercase cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="text-[#77736D]">Need to start over?</span>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="text-[#C9BDAA] hover:text-[#F3F0E9] uppercase tracking-wider cursor-pointer"
                    >
                      Reset Account
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="pt-4 border-t border-[#252422] text-center text-xs text-[#77736D]">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={onGoToSignUp}
                className="text-[#C9BDAA] hover:text-[#F3F0E9] uppercase tracking-[0.14em] font-mono text-[11px] ml-1 cursor-pointer"
              >
                Sign Up
              </button>
            </div>
          </div>

          <div className="mt-6 p-4 bg-[#121210] border border-[#252422] flex items-start gap-3 text-[11px] text-[#77736D] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#C9BDAA] shrink-0 mt-0.5" />
            <span>
              Temporary session mode. Your password is verified in memory with salted SHA-256 and never sent to a server or saved in browser storage.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
