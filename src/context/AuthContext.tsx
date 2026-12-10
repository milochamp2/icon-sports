import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

/**
 * Demo customer sign-in. There is no account server yet, so the signed-in
 * customer is remembered in this browser only. Passwords are never stored.
 */
export interface Customer {
  name: string;
  email: string;
  club: string;
}

interface AuthContextValue {
  customer: Customer | null;
  signIn: (customer: Customer) => void;
  signOut: () => void;
  /** A profile registered earlier in this browser, used to greet returning customers. */
  knownProfile: (email: string) => Customer | null;
}

const SESSION_KEY = 'icon-demo-customer-v1';
const PROFILES_KEY = 'icon-demo-profiles-v1';

function readCustomer(value: unknown): Customer | null {
  if (!value || typeof value !== 'object') return null;
  const { name, email, club } = value as Record<string, unknown>;
  if (typeof name !== 'string' || typeof email !== 'string' || !email.includes('@')) return null;
  return { name: name.slice(0, 100), email: email.slice(0, 150), club: typeof club === 'string' ? club.slice(0, 120) : '' };
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable (private mode); sign-in still works for this visit.
  }
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(() => readCustomer(load<unknown>(SESSION_KEY, null)));

  const signIn = useCallback((next: Customer) => {
    const clean = readCustomer(next);
    if (!clean) return;
    const profiles = load<Record<string, unknown>>(PROFILES_KEY, {});
    profiles[clean.email.toLowerCase()] = clean;
    save(PROFILES_KEY, profiles);
    save(SESSION_KEY, clean);
    setCustomer(clean);
  }, []);

  const signOut = useCallback(() => {
    save(SESSION_KEY, null);
    setCustomer(null);
  }, []);

  const knownProfile = useCallback((email: string) => {
    const profiles = load<Record<string, unknown>>(PROFILES_KEY, {});
    return readCustomer(profiles[email.trim().toLowerCase()]);
  }, []);

  const value = useMemo(() => ({ customer, signIn, signOut, knownProfile }), [customer, signIn, signOut, knownProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}

/** Only same-page hash routes are accepted as a post-login destination. */
export function safeNext(next: string | null | undefined): string {
  return next && /^#[a-z0-9/_-]*$/i.test(next) && next !== '#login' ? next : '#home';
}
