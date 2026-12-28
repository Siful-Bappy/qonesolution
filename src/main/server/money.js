// Currencies and totals for custom offers. Shared by the server and the website/dashboard.

export const CURRENCIES = [
  { code: 'BDT', symbol: '৳', label: 'Bangladeshi Taka (৳)', locale: 'en-IN' },
  { code: 'USD', symbol: '$', label: 'US Dollar ($)', locale: 'en-US' },
  { code: 'EUR', symbol: '€', label: 'Euro (€)', locale: 'en-IE' },
  { code: 'GBP', symbol: '£', label: 'British Pound (£)', locale: 'en-GB' },
  { code: 'AED', symbol: 'AED ', label: 'UAE Dirham (AED)', locale: 'en-US' },
  { code: 'SAR', symbol: 'SAR ', label: 'Saudi Riyal (SAR)', locale: 'en-US' },
  { code: 'KRW', symbol: '₩', label: 'Korean Won (₩)', locale: 'ko-KR', decimals: 0 },
  { code: 'CAD', symbol: 'CA$', label: 'Canadian Dollar (CA$)', locale: 'en-CA' },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar (A$)', locale: 'en-AU' },
];
export const currencyOf = (code) => CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];

/** 120000, 'BDT' → '৳1,20,000'. Whole numbers show no decimals. */
export function money(amount, code = 'BDT') {
  const c = currencyOf(code);
  const n = Number(amount) || 0;
  const whole = Math.abs(n % 1) < 0.005;
  const s = Math.abs(n).toLocaleString(c.locale, { minimumFractionDigits: whole || c.decimals === 0 ? 0 : 2, maximumFractionDigits: c.decimals ?? 2 });
  return `${n < 0 ? '−' : ''}${c.symbol}${s}`;
}

/** '৳1,20,000', 'From $3,000' → { amount: 120000, code: 'BDT' }. Returns amount 0 for 'On request'. */
export function parsePrice(text = '') {
  const t = String(text);
  const code = /৳|tk|bdt/i.test(t) ? 'BDT' : /€/.test(t) ? 'EUR' : /£/.test(t) ? 'GBP' : /₩/.test(t) ? 'KRW' : /aed/i.test(t) ? 'AED' : /\$/.test(t) ? 'USD' : '';
  const m = t.replace(/,/g, '').match(/\d+(\.\d+)?/);
  return { amount: m ? Number(m[0]) : 0, code };
}

/** Totals of an offer: items × qty, then a discount (fixed amount or percent), never below 0. */
export function offerTotals(offer) {
  const items = offer?.items || [];
  const subtotal = items.reduce((s, it) => s + (Number(it.price) || 0) * (Number(it.qty) || 1), 0);
  const d = Number(offer?.discount) || 0;
  const discount = Math.min(subtotal, Math.max(0, offer?.discountType === 'percent' ? (subtotal * Math.min(d, 100)) / 100 : d));
  return { subtotal, discount, total: subtotal - discount };
}
