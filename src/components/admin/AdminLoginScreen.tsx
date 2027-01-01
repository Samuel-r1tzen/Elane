import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import {
  AdminCredential,
  constantTimeEqual,
  generateSaltHex,
  hashPasswordWithSalt,
  normalizeEmail
} from '../../utils/adminAuth';

interface AdminLoginScreenProps {
  credential: AdminCredential | null;
  onClaimSession: (credential: AdminCredential) => void;
  onAuthenticated: () => void;
  onResetSession: () => void;
  onBackToStorefront: () => void;
}

export const AdminLoginScreen: React.FC<AdminLoginScreenProps> = ({
  credential,
  onClaimSession,
  onAuthenticated,
  onResetSession,
  onBackToStorefront
}) => {
  const isSetupMode = credential === null;
  const [email, setEmail] = useState(credential?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
      if (isSetupMode) {
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setIsSubmitting(false);
          return;
        }
        const saltHex = generateSaltHex();
        const hashHex = await hashPasswordWithSalt(password, saltHex);
        onClaimSession({ email: cleanedEmail, saltHex, hashHex });
        setPassword('');
        setConfirmPassword('');
        onAuthenticated();
      } else {
        const candidateHash = await hashPasswordWithSalt(password, credential.saltHex);
        const emailMatches = constantTimeEqual(cleanedEmail, credential.email);
        const passwordMatches = constantTimeEqual(candidateHash, credential.hashHex);
        if (!emailMatches || !passwordMatches) {
          setError('Incorrect email or password for this session.');
          setIsSubmitting(false);
          return;
        }
        setPassword('');
        onAuthenticated();
      }
    } catch {
      setError('Unable to verify credentials in this browser. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      data-lenis-prevent
      className="min-h-screen w-full bg-[#0B0B0A] text-[#F3F0E9] flex flex-col justify-between px-5 sm:px-8 py-8"
    >
      {/* Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between border-b border-[#252422] pb-5">
        <button
          onClick={onBackToStorefront}
          className="group inline-flex items-center gap-2 text-xs font-sans tracking-[0.2em] uppercase text-[#77736D] hover:text-[#F3F0E9] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Store</span>
        </button>

        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#77736D]">
          /admin
        </span>
      </div>

      {/* Centered Editorial Login Card */}
      <div className="w-full max-w-md mx-auto my-12 bg-[#121210] border border-[#252422] p-7 sm:p-10">
        <div className="space-y-2 mb-8">
          <div className="flex items-center gap-2 text-[#A66A45]">
            <Lock className="w-3.5 h-3.5" />
            <span className="text-[11px] font-mono uppercase tracking-[0.22em]">
              {isSetupMode ? 'First-Run Setup' : 'Session Locked'}
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-light uppercase tracking-[0.1em] text-[#F3F0E9]">
            ÉLANE Admin
          </h1>

          <p className="text-xs text-[#77736D] leading-relaxed">
            {isSetupMode
              ? 'Create a temporary email and password for this browser session. Nothing is saved after you refresh.'
              : 'Sign in with the email and password you set for this session to resume editing.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="admin-email"
              className="block text-[11px] font-sans uppercase tracking-[0.16em] text-[#C9BDAA]"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-[#0B0B0A] border border-[#252422] px-3.5 py-2.5 text-sm text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-[11px] font-sans uppercase tracking-[0.16em] text-[#C9BDAA]"
            >
              {isSetupMode ? 'Create Session Password' : 'Password'}
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full bg-[#0B0B0A] border border-[#252422] pl-3.5 pr-10 py-2.5 text-sm text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none transition-colors"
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

          {isSetupMode && (
            <div className="space-y-1.5">
              <label
                htmlFor="admin-password-confirm"
                className="block text-[11px] font-sans uppercase tracking-[0.16em] text-[#C9BDAA]"
              >
                Confirm Password
              </label>
              <input
                id="admin-password-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full bg-[#0B0B0A] border border-[#252422] px-3.5 py-2.5 text-sm text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none transition-colors"
              />
            </div>
          )}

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
            className="w-full py-3 bg-[#F3F0E9] hover:bg-[#C9BDAA] disabled:opacity-50 text-[#0B0B0A] text-xs font-sans uppercase tracking-[0.22em] font-semibold transition-colors cursor-pointer"
          >
            {isSubmitting
              ? 'Verifying...'
              : isSetupMode
              ? 'Set Password & Enter'
              : 'Sign In'}
          </button>
        </form>

        {!isSetupMode && (
          <div className="mt-6 pt-5 border-t border-[#252422] flex items-center justify-between gap-3 text-[11px] font-mono">
            {confirmReset ? (
              <>
                <span className="text-[#C9BDAA]">Reset temporary session?</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onResetSession();
                      setEmail('');
                      setPassword('');
                      setError(null);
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
                <span className="text-[#77736D]">Forgot session password?</span>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-[#C9BDAA] hover:text-[#F3F0E9] uppercase tracking-wider cursor-pointer"
                >
                  Reset Session
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Footer Note */}
      <div className="max-w-5xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-[#77736D] border-t border-[#252422] pt-5">
        <span>Temporary in-memory access · Resets on refresh</span>
        <span>ÉLANE Atelier</span>
      </div>
    </div>
  );
};
