import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, UserPlus, User, LogOut } from 'lucide-react';
import { AccountAvatar } from './AccountAvatar';

interface ProfileMenuDropdownProps {
  isSignedIn?: boolean;
  customerName?: string;
  customerEmail?: string;
  customerAvatarUrl?: string;
  isActiveRoute?: boolean;
  onLogIn: () => void;
  onSignUp: () => void;
  onOpenAccount: () => void;
  onSignOut?: () => void;
  onBeforeNavigate?: () => void;
}

export const ProfileMenuDropdown: React.FC<ProfileMenuDropdownProps> = ({
  isSignedIn = false,
  customerName,
  customerEmail,
  customerAvatarUrl,
  isActiveRoute = false,
  onLogIn,
  onSignUp,
  onOpenAccount,
  onSignOut,
  onBeforeNavigate
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const runAction = (action: () => void) => {
    setIsOpen(false);
    onBeforeNavigate?.();
    action();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`group flex items-center justify-center rounded-full focus:outline-none cursor-pointer transition-transform duration-200 hover:scale-105 ${
          isActiveRoute || isOpen
            ? 'ring-1 ring-[#C9BDAA] ring-offset-2 ring-offset-[#0B0B0A]'
            : ''
        }`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={
          isSignedIn
            ? `Account menu (${customerName || 'Signed in'})`
            : 'Account menu'
        }
        title={isSignedIn ? customerName || 'My Account' : 'Account'}
      >
        <AccountAvatar
          name={customerName}
          avatarUrl={customerAvatarUrl}
          isSignedIn={isSignedIn}
          size="md"
          className="group-hover:border-[#C9BDAA] group-hover:text-[#C9BDAA]"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 mt-3 w-52 bg-[#121210] border border-[#252422] shadow-2xl shadow-black/60 z-[90] overflow-hidden"
          >
            {isSignedIn ? (
              <>
                <div className="px-4 py-3 border-b border-[#252422]">
                  <p className="text-xs font-serif uppercase tracking-wider text-[#F3F0E9] truncate">
                    {customerName || 'Member'}
                  </p>
                  {customerEmail && (
                    <p className="text-[10px] font-mono text-[#77736D] truncate mt-0.5">
                      {customerEmail}
                    </p>
                  )}
                </div>
                <div className="py-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => runAction(onOpenAccount)}
                    className="w-full px-4 py-2.5 text-left text-[11px] font-mono uppercase tracking-[0.16em] text-[#F3F0E9] hover:bg-[#1A1A17] hover:text-[#C9BDAA] flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-[#C9BDAA]" />
                    <span>My Account</span>
                  </button>
                  {onSignOut && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => runAction(onSignOut)}
                      className="w-full px-4 py-2.5 text-left text-[11px] font-mono uppercase tracking-[0.16em] text-[#77736D] hover:bg-[#1A1A17] hover:text-[#F3F0E9] flex items-center gap-2.5 transition-colors cursor-pointer border-t border-[#252422]/60"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="py-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runAction(onLogIn)}
                  className="w-full px-4 py-3 text-left text-[11px] font-mono uppercase tracking-[0.16em] text-[#F3F0E9] hover:bg-[#1A1A17] hover:text-[#C9BDAA] flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#C9BDAA]" />
                  <span>Log In</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runAction(onSignUp)}
                  className="w-full px-4 py-3 text-left text-[11px] font-mono uppercase tracking-[0.16em] text-[#C9BDAA] hover:bg-[#1A1A17] hover:text-[#F3F0E9] flex items-center gap-2.5 transition-colors cursor-pointer border-t border-[#252422]"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#A66A45]" />
                  <span>Sign Up</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
