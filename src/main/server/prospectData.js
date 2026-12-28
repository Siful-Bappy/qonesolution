// Lead finder: countries, business categories, what you want to sell (target), and the lead score.
// Shared by the server and the dashboard.

/** Countries with their larger cities. You can also type any city name in the dashboard. */
export const COUNTRIES = [
  { code: 'BD', name: 'Bangladesh', region: 'bd', cities: ['Dhaka', 'Narayanganj', 'Gazipur', 'Chattogram', 'Sylhet', 'Khulna', 'Rajshahi', 'Cumilla', 'Barishal', 'Rangpur', 'Mymensingh', 'Bogura', "Cox's Bazar", 'Jessore', 'Savar', 'Tongi'] },
  { code: 'KR', name: 'South Korea', region: 'intl', cities: ['Seoul', 'Busan', 'Incheon', 'Daegu', 'Daejeon', 'Gwangju', 'Suwon', 'Ulsan', 'Ansan'] },
  { code: 'AE', name: 'United Arab Emirates', region: 'intl', cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Al Ain'] },
  { code: 'SA', name: 'Saudi Arabia', region: 'intl', cities: ['Riyadh', 'Jeddah', 'Dammam', 'Mecca', 'Medina', 'Khobar'] },
  { code: 'QA', name: 'Qatar', region: 'intl', cities: ['Doha', 'Al Wakrah', 'Al Rayyan'] },
  { code: 'KW', name: 'Kuwait', region: 'intl', cities: ['Kuwait City', 'Hawalli', 'Salmiya'] },
  { code: 'OM', name: 'Oman', region: 'intl', cities: ['Muscat', 'Salalah', 'Sohar'] },
  { code: 'MY', name: 'Malaysia', region: 'intl', cities: ['Kuala Lumpur', 'Penang', 'Johor Bahru', 'Petaling Jaya', 'Shah Alam'] },
  { code: 'SG', name: 'Singapore', region: 'intl', cities: ['Singapore'] },
  { code: 'GB', name: 'United Kingdom', region: 'intl', cities: ['London', 'Birmingham', 'Manchester', 'Leeds', 'Glasgow', 'Bradford', 'Leicester', 'Luton', 'Bristol', 'Liverpool'] },
  { code: 'US', name: 'United States', region: 'intl', cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Dallas', 'Miami', 'Atlanta', 'San Francisco', 'Seattle', 'Detroit'] },
  { code: 'CA', name: 'Canada', region: 'intl', cities: ['Toronto', 'Montreal', 'Vancouver', 'Calgary', 'Ottawa', 'Mississauga'] },
  { code: 'AU', name: 'Australia', region: 'intl', cities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'] },
  { code: 'DE', name: 'Germany', region: 'intl', cities: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Cologne'] },
  { code: 'IT', name: 'Italy', region: 'intl', cities: ['Rome', 'Milan', 'Naples', 'Turin'] },
  { code: 'JP', name: 'Japan', region: 'intl', cities: ['Tokyo', 'Osaka', 'Nagoya', 'Fukuoka'] },
];
export const countryByName = (name) => COUNTRIES.find((c) => c.name.toLowerCase() === String(name || '').toLowerCase());

/**
 * Business categories and the OpenStreetMap tags that find them.
 * Each filter is [tag, regex of values]. `fit` = how likely they buy each service (0–1).
 */
export const CATEGORIES = [
  { id: 'restaurants', label: 'Restaurants & cafés', filters: [['amenity', 'restaurant|cafe|fast_food|ice_cream|food_court'], ['shop', 'bakery|confectionery|pastry']], fit: { website: 0.8, redesign: 0.7, app: 0.8, ai: 1 } },
  { id: 'hotels', label: 'Hotels & resorts', filters: [['tourism', 'hotel|motel|guest_house|resort|hostel|apartment']], fit: { website: 1, redesign: 1, app: 0.6, ai: 1 } },
  { id: 'health', label: 'Clinics, doctors & dentists', filters: [['amenity', 'clinic|doctors|dentist|hospital'], ['healthcare', 'clinic|doctor|dentist|laboratory|physiotherapist|optometrist|centre']], fit: { website: 1, redesign: 0.9, app: 0.9, ai: 0.9 } },
  { id: 'pharmacy', label: 'Pharmacies', filters: [['amenity', 'pharmacy'], ['shop', 'chemist|medical_supply']], fit: { website: 0.7, redesign: 0.5, app: 0.8, ai: 0.6 } },
  { id: 'education', label: 'Schools, coaching & training', filters: [['amenity', 'school|college|kindergarten|language_school|music_school|driving_school|training|prep_school'], ['office', 'educational_institution|tutoring']], fit: { website: 1, redesign: 0.9, app: 0.9, ai: 0.7 } },
  { id: 'beauty', label: 'Salons, spas & beauty', filters: [['shop', 'beauty|hairdresser|cosmetics|massage|perfumery'], ['leisure', 'spa']], fit: { website: 0.9, redesign: 0.7, app: 0.6, ai: 0.9 } },
  { id: 'fitness', label: 'Gyms & sports', filters: [['leisure', 'fitness_centre|sports_centre|fitness_station|swimming_pool'], ['shop', 'sports']], fit: { website: 0.9, redesign: 0.7, app: 1, ai: 0.7 } },
  { id: 'fashion', label: 'Fashion, shoes & jewellery', filters: [['shop', 'clothes|shoes|jewelry|boutique|fashion|bag|tailor|fabric|watches']], fit: { website: 1, redesign: 0.8, app: 0.7, ai: 0.8 } },
  { id: 'electronics', label: 'Electronics & mobile shops', filters: [['shop', 'electronics|mobile_phone|computer|appliance|hifi']], fit: { website: 0.9, redesign: 0.7, app: 0.6, ai: 0.8 } },
  { id: 'retail', label: 'Supermarkets & other shops', filters: [['shop', 'supermarket|department_store|furniture|hardware|houseware|gift|books|toys|interior_decoration|kitchen|bed|car_parts|stationery|florist']], fit: { website: 0.8, redesign: 0.6, app: 0.7, ai: 0.6 } },
  { id: 'realestate', label: 'Real estate & builders', filters: [['office', 'estate_agent|property_management|construction_company|architect'], ['shop', 'estate_agent']], fit: { website: 1, redesign: 1, app: 0.6, ai: 0.8 } },
  { id: 'professional', label: 'Lawyers, accountants & consultants', filters: [['office', 'lawyer|accountant|consulting|tax_advisor|notary|financial|insurance|financial_advisor']], fit: { website: 1, redesign: 0.9, app: 0.3, ai: 0.6 } },
  { id: 'travel', label: 'Travel & visa agencies', filters: [['shop', 'travel_agency'], ['office', 'travel_agent|visa|tourism']], fit: { website: 1, redesign: 0.9, app: 0.6, ai: 1 } },
  { id: 'automotive', label: 'Car dealers, rental & repair', filters: [['shop', 'car|car_repair|motorcycle|tyres|motorcycle_repair'], ['amenity', 'car_rental|car_wash']], fit: { website: 0.9, redesign: 0.8, app: 0.6, ai: 0.7 } },
  { id: 'companies', label: 'Companies & offices', filters: [['office', 'company|it|telecommunication|logistics|advertising_agency|employment_agency|ngo|association|research|courier']], fit: { website: 1, redesign: 1, app: 0.5, ai: 0.7 } },
  { id: 'industry', label: 'Factories & manufacturers', filters: [['man_made', 'works'], ['industrial', '.+'], ['craft', 'clothes|shoemaker|textile|garment|furniture|printer|metal_construction']], fit: { website: 1, redesign: 1, app: 0.3, ai: 0.5 } },
  { id: 'events', label: 'Events, venues & photography', filters: [['amenity', 'events_venue|conference_centre|community_centre'], ['shop', 'photo|party'], ['craft', 'photographer']], fit: { website: 1, redesign: 0.8, app: 0.4, ai: 0.8 } },
];
export const categoryById = (id) => CATEGORIES.find((c) => c.id === id);

/** What you want to sell them. Changes the score and the suggested message. */
export const TARGETS = [
  { id: 'website', label: 'New website', hint: 'Best: businesses with a phone but no website.' },
  { id: 'redesign', label: 'Website redesign', hint: 'Best: old, slow or not mobile-friendly websites.' },
  { id: 'app', label: 'Mobile app', hint: 'Best: established businesses with many repeat customers.' },
  { id: 'ai', label: 'AI chatbot / automation', hint: 'Best: businesses that get many messages on Facebook or WhatsApp.' },
];

export const PROSPECT_STATUSES = [
  ['new', 'New'], ['contacted', 'Contacted'], ['replied', 'Replied'], ['interested', 'Interested'],
  ['offer', 'Offer sent'], ['won', 'Won'], ['lost', 'Not interested'], ['dnc', 'Do not contact'],
];

/** Problems found on a website, in words you can put in a message. */
export function auditIssues(a) {
  if (!a || a.state !== 'done') return [];
  const out = [];
  const year = new Date().getFullYear();
  if (!a.ok) out.push('the website does not open');
  else {
    if (!a.https) out.push('the website is not secure (no https)');
    if (!a.viewport) out.push('the website is not mobile-friendly');
    if (a.loadMs > 4000) out.push(`the website takes ${(a.loadMs / 1000).toFixed(1)}s to load`);
    if (a.year && a.year < year - 2) out.push(`the website was last updated around ${a.year}`);
    if (a.builder) out.push(`it is built on ${a.builder}`);
  }
  return out;
}

/**
 * Lead score 0–100 and grade A/B/C.
 *  - Can we reach them? (email, phone, Facebook…)        up to 40
 *  - Do they need what we sell? (depends on the target)   up to 40
 *  - Is it a real, active business that fits?            up to 20
 */
export function scoreProspect(p, target = 'website') {
  const t = TARGETS.some((x) => x.id === target) ? target : 'website';
  const a = p.audit || {};
  const emails = [p.email, ...(a.emails || [])].filter(Boolean);
  const reasons = [];

  let reach = 0;
  if (emails.length) { reach += 18; reasons.push('Has email'); }
  if (p.phone) { reach += 14; reasons.push('Has phone'); }
  if (p.whatsapp || a.whatsapp) { reach += 4; reasons.push('Has WhatsApp'); }
  if (p.facebook || a.facebook) { reach += 4; reasons.push('Has Facebook'); }
  reach = Math.min(40, reach);

  let need = 0;
  const hasSite = Boolean(p.website);
  const issues = auditIssues(a);
  if (t === 'website') {
    if (!hasSite) { need = 40; reasons.push('No website'); }
    else if (a.state === 'done' && !a.ok) { need = 34; reasons.push('Website does not open'); }
    else { need = Math.min(24, issues.length * 8); if (issues.length) reasons.push('Weak website'); }
  } else if (t === 'redesign') {
    if (!hasSite) need = 6;
    else if (a.state !== 'done') need = 14;
    else if (!a.ok) { need = 36; reasons.push('Website does not open'); }
    else {
      need = Math.min(40, (a.https ? 0 : 10) + (a.viewport ? 0 : 14) + (a.loadMs > 4000 ? 8 : 0) + (a.year && a.year < new Date().getFullYear() - 2 ? 10 : 0) + (a.builder ? 4 : 0));
      if (need >= 14) reasons.push('Old or weak website');
      else if (need === 0) reasons.push('Website looks fine');
    }
  } else if (t === 'app') {
    need = (hasSite ? 16 : 6) + (p.openingHours ? 6 : 0) + (p.facebook || a.facebook ? 6 : 0) + (p.brand ? 12 : 0);
    if (hasSite) reasons.push('Established online');
    if (p.brand) reasons.push('Brand or chain');
  } else if (t === 'ai') {
    need = (p.facebook || a.facebook ? 14 : 0) + (p.whatsapp || a.whatsapp ? 10 : 0) + (hasSite ? 8 : 0) + (p.phone ? 4 : 0) + (p.openingHours ? 4 : 0);
    if (p.facebook || a.facebook || p.whatsapp || a.whatsapp) reasons.push('Gets customer messages');
  }
  need = Math.min(40, need);

  const cat = categoryById(p.category);
  const fit = Math.round((cat?.fit?.[t] ?? 0.6) * 10) + (p.openingHours ? 4 : 0) + (p.address ? 3 : 0) + (p.name && p.name.length > 2 ? 3 : 0);
  const score = Math.max(0, Math.min(100, reach + need + Math.min(20, fit)));
  return { score, grade: score >= 70 ? 'A' : score >= 45 ? 'B' : 'C', reasons };
}

/** Message templates. Placeholders: {{name}} {{city}} {{category}} {{website}} {{issue}} {{sender}} {{company}} {{phone}} {{siteUrl}} {{pricing}} */
export const DEFAULT_TEMPLATES = [
  {
    id: 'email-website', channel: 'email', target: 'website', name: 'New website (email)',
    subject: 'A website for {{name}}',
    body: 'Hello {{name}} team,\n\nI found {{name}} on the map in {{city}}, but I could not find a website for you. Today most customers search online before they call or visit.\n\nWe build fast, mobile-friendly websites with an easy dashboard, so you can change prices, photos and offers yourself. Packages start at {{pricing}}, with domain, hosting and 12 months of support.\n\nWould you like me to send you two or three examples from businesses like yours?\n\nBest regards,\n{{sender}}\n{{company}} · {{phone}}\n{{siteUrl}}',
  },
  {
    id: 'email-redesign', channel: 'email', target: 'redesign', name: 'Website redesign (email)',
    subject: 'A quick note about {{website}}',
    body: 'Hello {{name}} team,\n\nI had a quick look at {{website}}. A few things may be costing you customers: {{issue}}.\n\nWe redesign websites to be fast, secure and easy to use on phones, without losing your Google ranking. You also get a dashboard to update everything yourself.\n\nIf it helps, I can send you a free short report with what to fix first.\n\nBest regards,\n{{sender}}\n{{company}} · {{phone}}\n{{siteUrl}}',
  },
  {
    id: 'email-app', channel: 'email', target: 'app', name: 'Mobile app (email)',
    subject: 'An app for {{name}} customers',
    body: 'Hello {{name}} team,\n\nBusinesses like yours in {{city}} are using their own mobile app for orders, bookings, offers and loyalty points, so customers come back more often.\n\nWe build Android and iOS apps from one codebase, with an admin dashboard and store publishing included. Packages start at {{pricing}}.\n\nWould a 15-minute call this week be useful? I can show you a demo.\n\nBest regards,\n{{sender}}\n{{company}} · {{phone}}\n{{siteUrl}}',
  },
  {
    id: 'email-ai', channel: 'email', target: 'ai', name: 'AI chatbot (email)',
    subject: 'Answer every {{name}} customer in seconds',
    body: 'Hello {{name}} team,\n\nMany customers send a message on Facebook or WhatsApp and buy from whoever replies first. Our AI assistant replies in seconds, day and night, in Bangla and English. It answers prices and questions, takes orders and bookings, and hands over to your team when needed.\n\nSet-up starts at {{pricing}}. Can I show you a short demo with your own products?\n\nBest regards,\n{{sender}}\n{{company}} · {{phone}}\n{{siteUrl}}',
  },
  {
    id: 'wa-website-bn', channel: 'whatsapp', target: 'website', name: 'New website (WhatsApp, Bangla)',
    subject: '',
    body: 'আসসালামু আলাইকুম, {{name}}।\nআমি {{sender}}, {{company}} থেকে। ম্যাপে আপনাদের ব্যবসা দেখলাম, কিন্তু কোনো ওয়েবসাইট পেলাম না। আমরা কম খরচে দ্রুত, মোবাইল-ফ্রেন্ডলি ওয়েবসাইট বানাই, ড্যাশবোর্ড থেকে নিজেরাই সব আপডেট করতে পারবেন। প্যাকেজ শুরু {{pricing}} থেকে।\nআপনাদের মতো ব্যবসার কয়েকটা নমুনা পাঠাব?',
  },
  {
    id: 'wa-ai-bn', channel: 'whatsapp', target: 'ai', name: 'AI chatbot (WhatsApp, Bangla)',
    subject: '',
    body: 'আসসালামু আলাইকুম, {{name}}।\nআমি {{sender}}, {{company}} থেকে। ফেসবুক/হোয়াটসঅ্যাপে কাস্টমারের মেসেজের উত্তর দিতে দেরি হলে অনেক অর্ডার হারিয়ে যায়। আমাদের AI অ্যাসিস্ট্যান্ট ২৪ ঘণ্টা বাংলা ও ইংরেজিতে সাথে সাথে উত্তর দেয়, অর্ডার ও বুকিং নেয়।\nআপনাদের প্রোডাক্ট দিয়ে একটা ছোট ডেমো দেখাতে পারি?',
  },
  {
    id: 'wa-website-en', channel: 'whatsapp', target: 'website', name: 'New website (WhatsApp, English)',
    subject: '',
    body: 'Hi {{name}}, this is {{sender}} from {{company}}. I found your business on the map but could not find a website. We build fast, mobile-friendly websites with a simple dashboard, from {{pricing}}. Can I send you a few examples?',
  },
];

/** Fills {{placeholders}} in a template. Unknown ones are left empty. */
export function fillTemplate(text = '', vars = {}) {
  return String(text).replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => (vars[k] ?? '').toString());
}
