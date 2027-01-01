import React from 'react';
import { User } from 'lucide-react';

interface AccountAvatarProps {
  name?: string;
  avatarUrl?: string;
  isSignedIn?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

function getInitials(name?: string): string {
  if (!name) return '';
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const SIZE_CLASSES: Record<NonNullable<AccountAvatarProps['size']>, string> = {
  sm: 'w-7 h-7 text-[10px]',
  md: 'w-8 h-8 text-[11px]',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl'
};

const ICON_CLASSES: Record<NonNullable<AccountAvatarProps['size']>, string> = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-6 h-6',
  xl: 'w-8 h-8'
};

export const AccountAvatar: React.FC<AccountAvatarProps> = ({
  name,
  avatarUrl,
  isSignedIn = false,
  size = 'md',
  className = ''
}) => {
  const initials = isSignedIn ? getInitials(name) : '';
  const hasPhoto = Boolean(avatarUrl && avatarUrl.startsWith('data:image/'));

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 border transition-colors ${
        isSignedIn
          ? 'border-[#C9BDAA]/80 bg-[#1A1A17] text-[#F3F0E9]'
          : 'border-[#F3F0E9]/45 bg-[#141412]/70 text-[#F3F0E9]'
      } ${SIZE_CLASSES[size]} ${className}`}
    >
      {hasPhoto ? (
        <img
          src={avatarUrl}
          alt={name ? `${name} profile picture` : 'Profile picture'}
          className="w-full h-full object-cover"
        />
      ) : initials ? (
        <span className="font-serif tracking-[0.06em] uppercase leading-none select-none">
          {initials}
        </span>
      ) : (
        <User className={`${ICON_CLASSES[size]} stroke-[1.5]`} />
      )}
    </span>
  );
};
