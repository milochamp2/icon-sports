import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import type { CartItem, Product } from '../types';
import { getProduct, productPrice } from '../lib/catalog';
import '../styles/commerce.css';

const STORAGE_KEY = 'icon-demo-cart-v2';
const LEGACY_STORAGE_KEY = 'icon-demo-cart-v1';
const MAX_QUANTITY = 99;

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  addItem: (product: Product, options: Record<string, string>, personalisation: string, quantity: number) => boolean;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  toast: string | null;
  dismissToast: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function normaliseOptions(product: Product, candidate: unknown): Record<string, string> | null {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return null;
  const input = candidate as Record<string, unknown>;
  const options: Record<string, string> = {};
  for (const option of product.options) {
    const value = input[option.name] ?? (option.values.length === 1 ? option.values[0] : undefined);
    if (typeof value !== 'string' || !option.values.includes(value)) return null;
    options[option.name] = value;
  }
  return options;
}

function lineKey(productId: string, options: Record<string, string>, personalisation: string): string {
  const sortedOptions = Object.entries(options).sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify([productId, sortedOptions, personalisation]);
}

function parseStoredItems(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const input: unknown = JSON.parse(raw);
    if (!Array.isArray(input)) return [];
    const clean: CartItem[] = [];
    for (const candidate of input.slice(0, 200)) {
      if (!candidate || typeof candidate !== 'object') continue;
      const value = candidate as Record<string, unknown>;
      const productId = value.productId ?? value.id;
      if (typeof productId !== 'string') continue;
      const product = getProduct(productId);
      if (!product || !Number.isInteger(value.quantity) || Number(value.quantity) < 1 || Number(value.quantity) > MAX_QUANTITY) continue;
      const options = normaliseOptions(product, value.options);
      if (!options) continue;
      const personalisation = product.personalisable && typeof value.personalisation === 'string'
        ? value.personalisation.trim().slice(0, 24)
        : '';
      const key = lineKey(product.id, options, personalisation);
      const existing = clean.find(item => item.key === key);
      if (existing) existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + Number(value.quantity));
      else clean.push({ key, productId: product.id, quantity: Number(value.quantity), options, personalisation });
    }
    return clean;
  } catch {
    return [];
  }
}

function loadCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return parseStoredItems(window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Shopping still works for this visit when browser storage is unavailable.
    }
  }, [items]);

  useEffect(() => {
    const synchronise = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setItems(parseStoredItems(event.newValue));
    };
    window.addEventListener('storage', synchronise);
    return () => window.removeEventListener('storage', synchronise);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const addItem = useCallback((product: Product, candidateOptions: Record<string, string>, candidateName: string, quantity: number) => {
    const options = normaliseOptions(product, candidateOptions);
    if (!options || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      setToast('Choose your product options and a quantity between 1 and 99.');
      return false;
    }
    if (productPrice(product, options) <= 0) {
      setToast('This item is priced on request. Ask our team for a quote.');
      return false;
    }
    const personalisation = product.personalisable ? candidateName.trim().slice(0, 24) : '';
    const key = lineKey(product.id, options, personalisation);
    const existing = items.find(item => item.key === key);
    if (existing && existing.quantity + quantity > MAX_QUANTITY) {
      setToast('Your bag can hold up to 99 of this item. Ask us for a larger team order.');
      return false;
    }
    setItems(current => {
      const matched = current.find(item => item.key === key);
      if (matched) return current.map(item => item.key === key ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + quantity) } : item);
      return [...current, { key, productId: product.id, quantity, options, personalisation }];
    });
    setToast(product.name + ' added to your bag.');
    return true;
  }, [items]);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      setToast('Choose a quantity between 1 and 99.');
      return;
    }
    setItems(current => current.map(item => item.key === key ? { ...item, quantity } : item));
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems(current => current.filter(item => item.key !== key));
    setToast('Item removed from your bag.');
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const dismissToast = useCallback(() => setToast(null), []);
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => {
    const product = getProduct(item.productId);
    return total + (product ? Math.round(productPrice(product, item.options, item.personalisation) * 100) * item.quantity : 0);
  }, 0) / 100;

  const value = useMemo<CartContextValue>(() => ({
    items, count, subtotal, addItem, updateQuantity, removeItem, clearCart, toast, dismissToast,
  }), [items, count, subtotal, addItem, updateQuantity, removeItem, clearCart, toast, dismissToast]);

  return (
    <CartContext.Provider value={value}>
      {children}
      {toast && (
        <div className="commerce-toast" role="status" aria-live="polite">
          <span className="commerce-toast-icon"><Check size={18} aria-hidden="true" /></span>
          <span>{toast}</span>
          <button type="button" onClick={dismissToast} aria-label="Dismiss notification"><X size={16} /></button>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider.');
  return context;
}
