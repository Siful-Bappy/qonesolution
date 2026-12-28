// Who can do what in the dashboard. Shared by the server (which enforces it) and the dashboard (which hides
// what a person cannot use). Each area is one tick box on the "Team accounts" page.

export const AREAS = [
  { id: 'leads', label: 'Enquiries', hint: 'Read and answer messages from the website forms, change their status, notes and CSV export', keys: [] },
  { id: 'prospects', label: 'Lead finder & outreach', hint: 'Find businesses by country and category, score them, and contact them by email, WhatsApp or phone', keys: [] },
  { id: 'offers', label: 'Custom offers', hint: 'Make personal price offers for one client and share them as a private link', keys: [] },
  { id: 'home', label: 'Home page', hint: 'Hero, sections and order, showreel, AI chat demo, solution finder, why us, process, tech stack', keys: ['hero', 'sections', 'showreel', 'aiDemo', 'solutions', 'why', 'process', 'tech'] },
  { id: 'catalog', label: 'Services & products', hint: 'Service pages, Q ERP and other products', keys: ['services', 'products'] },
  { id: 'work', label: 'Portfolio & case studies', hint: 'Projects, case studies, client logos, testimonials', keys: ['projects', 'caseStudies', 'clients', 'testimonials'] },
  { id: 'pricing', label: 'Pricing & FAQ', hint: 'Packages, pricing tabs and questions', keys: ['plans', 'pricingGroups', 'faqs'] },
  { id: 'company', label: 'Company pages', hint: 'About and founder, About film, team, Hire Us page, careers, legal pages', keys: ['about', 'film', 'team', 'teamGroups', 'hire', 'careers', 'pages'] },
  { id: 'media', label: 'Media library', hint: 'See and delete uploaded images (anyone who edits can upload)', keys: [] },
  { id: 'settings', label: 'Settings & backup', hint: 'Brand, logo, colours, phone numbers, offices, SEO, and the full backup download', keys: ['settings'] },
  { id: 'users', label: 'Team accounts', hint: 'Add, change and remove lower accounts (never the owner or another manager)', keys: [] },
];
export const AREA_IDS = AREAS.map((a) => a.id);

/** Ready-made sets of tick boxes. The owner always has everything and cannot be changed. */
export const ROLES = [
  { id: 'owner', label: 'Owner', hint: 'Full control. Only one, cannot be removed.', permissions: AREA_IDS },
  { id: 'manager', label: 'Manager', hint: 'Runs the website and sales: content, pricing, enquiries, lead finder, offers, and the marketing and support accounts.', permissions: ['leads', 'prospects', 'offers', 'home', 'catalog', 'work', 'pricing', 'company', 'media', 'users'] },
  { id: 'marketing', label: 'Marketing', hint: 'Website texts, portfolio, case studies, testimonials and images.', permissions: ['home', 'catalog', 'work', 'company', 'media'] },
  { id: 'support', label: 'Sales & support', hint: 'Answers enquiries, finds new leads, contacts them and sends custom offers.', permissions: ['leads', 'prospects', 'offers'] },
  { id: 'custom', label: 'Custom', hint: 'Only the boxes you tick.', permissions: [] },
];
export const roleById = (id) => ROLES.find((r) => r.id === id);

/** Areas a user really has: the owner always has all of them. */
export const permsOf = (user) => (user?.role === 'owner' ? AREA_IDS : (user?.permissions || []).filter((p) => AREA_IDS.includes(p)));
export const can = (user, area) => permsOf(user).includes(area);
/** The area that controls one content key (e.g. 'plans' → 'pricing'). */
export const areaOfKey = (key) => AREAS.find((a) => a.keys.includes(key))?.id;
/** Anyone who edits any content may upload images from an image field. */
const NO_UPLOAD = ['leads', 'prospects', 'offers', 'users'];
export const canUpload = (user) => permsOf(user).some((p) => !NO_UPLOAD.includes(p));

/**
 * Can `actor` add, change or remove the account `target`?
 * The owner manages everyone but themselves through this (they edit their own account under "My account").
 * A manager (has 'users') manages only accounts that are not owner or manager.
 */
export function canManage(actor, target) {
  if (!actor || !target || actor.id === target.id) return false;
  if (target.role === 'owner') return false;
  if (actor.role === 'owner') return true;
  return can(actor, 'users') && target.role !== 'manager';
}

/** Roles `actor` may give to others. Nobody can create a second owner; only the owner creates managers. */
export const assignableRoles = (actor) => ROLES.filter((r) => r.id !== 'owner' && (actor?.role === 'owner' || (r.id !== 'manager' && can(actor, 'users'))));

/** Tick boxes `actor` may give: never more than they have, and only the owner gives 'users'. */
export const grantable = (actor) => permsOf(actor).filter((p) => actor?.role === 'owner' || p !== 'users');
