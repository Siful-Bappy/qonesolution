import { useEffect, useState } from 'react';

// Which price list a visitor sees: 'bd' (Taka) or 'intl' (USD).
// Order: ?region= in the URL, then the visitor's saved choice, then their time zone.
const KEY = 'q1-region';
const EVENT = 'q1-region';

export function detectRegion() {
  if (typeof window === 'undefined') return 'bd';
  const q = new URLSearchParams(window.location.search).get('region');
  if (q === 'bd' || q === 'intl') return q;
  const saved = localStorage.getItem(KEY);
  if (saved === 'bd' || saved === 'intl') return saved;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    return tz === 'Asia/Dhaka' ? 'bd' : 'intl';
  } catch {
    return 'bd';
  }
}

export function useRegion() {
  const [region, set] = useState(detectRegion);
  useEffect(() => {
    const on = () => set(detectRegion());
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  const setRegion = (r) => {
    localStorage.setItem(KEY, r);
    window.dispatchEvent(new Event(EVENT));
  };
  return [region, setRegion];
}

export const planPrice = (plan, region) => (region === 'intl' ? plan.priceIntl || plan.price : plan.price) || 'On request';
export const planInRegion = (plan, region) => !plan.regions || plan.regions === 'both' || plan.regions === region;
export const isOnRequest = (price = '') => /request|demo|quote/i.test(price);
