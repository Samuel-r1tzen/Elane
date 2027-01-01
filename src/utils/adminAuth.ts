/**
 * Temporary in-memory admin session helpers (no persistent storage).
 */

export interface AdminCredential {
  email: string;
  saltHex: string;
  hashHex: string;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateSaltHex(length = 16): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export async function hashPasswordWithSalt(password: string, saltHex: string): Promise<string> {
  const data = new TextEncoder().encode(`${saltHex}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return true;
  }
  if (/^data:image\/(png|jpe?g|webp|gif|avif);base64,/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Detects whether the current browser URL requests the /admin route.
 * Strictly matches /admin (with optional trailing slash) — no hash or typo aliases.
 */
export function isAdminUrlLocation(loc: Location = window.location): boolean {
  const path = loc.pathname.toLowerCase();
  return /(?:^|\/)admin\/?$/i.test(path);
}

/**
 * Detects whether the current browser URL requests the Customer Account route.
 */
export function isAccountUrlLocation(loc: Location = window.location): boolean {
  const decodedPath = (() => {
    try {
      return decodeURIComponent(loc.pathname).toLowerCase();
    } catch {
      return loc.pathname.toLowerCase();
    }
  })();
  if (/(?:^|\/)(?:account|my-account)\/?$/i.test(decodedPath)) return true;

  const decodedHash = (() => {
    try {
      return decodeURIComponent(loc.hash).toLowerCase();
    } catch {
      return loc.hash.toLowerCase();
    }
  })();
  if (/^#\/?(?:account|my-account)(?:\/|$|\?)/i.test(decodedHash)) return true;

  const decodedSearch = (() => {
    try {
      return decodeURIComponent(loc.search).toLowerCase();
    } catch {
      return loc.search.toLowerCase();
    }
  })();
  if (/^\?\/(?:account|my-account)(?:\/|$|&)/i.test(decodedSearch)) return true;

  return false;
}

/**
 * Detects whether the current browser URL requests the Log In route.
 */
export function isLoginUrlLocation(loc: Location = window.location): boolean {
  const decode = (val: string) => {
    try {
      return decodeURIComponent(val).toLowerCase();
    } catch {
      return val.toLowerCase();
    }
  };
  const path = decode(loc.pathname);
  if (/(?:^|\/)(?:login|log-in|signin|sign-in)\/?$/i.test(path)) return true;
  const hash = decode(loc.hash);
  if (/^#\/?(?:login|log-in|signin|sign-in)(?:\/|$|\?)/i.test(hash)) return true;
  const search = decode(loc.search);
  if (/^\?\/(?:login|log-in|signin|sign-in)(?:\/|$|&)/i.test(search)) return true;
  return false;
}

/**
 * Detects whether the current browser URL requests the Sign Up route.
 */
export function isSignUpUrlLocation(loc: Location = window.location): boolean {
  const decode = (val: string) => {
    try {
      return decodeURIComponent(val).toLowerCase();
    } catch {
      return val.toLowerCase();
    }
  };
  const path = decode(loc.pathname);
  if (/(?:^|\/)(?:signup|sign-up|register)\/?$/i.test(path)) return true;
  const hash = decode(loc.hash);
  if (/^#\/?(?:signup|sign-up|register)(?:\/|$|\?)/i.test(hash)) return true;
  const search = decode(loc.search);
  if (/^\?\/(?:signup|sign-up|register)(?:\/|$|&)/i.test(search)) return true;
  return false;
}
