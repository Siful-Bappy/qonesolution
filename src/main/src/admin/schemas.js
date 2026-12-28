// Which fields the dashboard shows for each part of the website.

const HL = 'Wrap a word in *stars* to colour it, e.g. Real problems, *measurable results*.';

// Illustrated screens shown until a real screenshot is uploaded.
import { MOCK_OPTIONS } from '../site/mockList.js';
export { MOCK_OPTIONS };
const mock = (key, label) => ({ key, label, type: 'select', options: MOCK_OPTIONS, hint: 'Used when no image is uploaded.' });

const link = (key, label) => ({ key, label, type: 'group', fields: [{ key: 'label', label: 'Button text' }, { key: 'href', label: 'Link', hint: 'e.g. /contact, /portfolio, /#solutions or https://…' }] });

export const settingsSchema = [
  { type: 'heading', label: 'Brand' },
  { key: 'brandName', label: 'Company name' },
  { key: 'tagline', label: 'Tagline' },
  { key: 'logo', label: 'Logo (for light backgrounds)', type: 'image', hint: 'SVG or PNG with transparent background. Leave empty to use public/brand/logo.* or the text logo.' },
  { key: 'logoDark', label: 'Logo for dark backgrounds (footer)', type: 'image', hint: 'Optional. White version of the logo.' },
  { key: 'favicon', label: 'Browser tab icon (favicon)', type: 'image' },
  { key: 'ctaLabel', label: 'Header button text', placeholder: 'Book a Demo' },
  { key: 'ctaLink', label: 'Header button link', placeholder: '/contact' },
  { key: 'hireLabel', label: '“Hire Us” button text', placeholder: 'Hire Us' },
  { key: 'hireLink', label: '“Hire Us” button link', placeholder: '/hire-us' },
  { key: 'colors', label: 'Brand colours', type: 'group', fields: [
    { key: 'primary', label: 'Primary', type: 'color' },
    { key: 'accent', label: 'Accent (gradient end)', type: 'color' },
    { key: 'ink', label: 'Dark (text & dark sections)', type: 'color' },
  ] },
  { type: 'heading', label: 'Contact' },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Main phone', hint: 'Used only when the list below is empty.' },
  { key: 'phones', label: 'Phone numbers (shown everywhere, with WhatsApp buttons)', type: 'items', addLabel: 'Add number', fields: [
    { key: 'number', label: 'Number, e.g. +880 1355-214357' }, { key: 'label', label: 'Country / label, e.g. Bangladesh' },
    { key: 'whatsapp', label: 'Also on WhatsApp', type: 'toggle' },
  ] },
  { key: 'messenger', label: 'Messenger link', hint: 'Your Facebook page chat link, e.g. https://m.me/yourpage', wide: true },
  { key: 'whatsapp', label: 'Fallback WhatsApp number', hint: 'Only used if no number above has WhatsApp turned on. Digits with country code.' },
  { key: 'whatsappMessage', label: 'WhatsApp first message', wide: true },
  { key: 'hours', label: 'Opening hours' },
  { key: 'promises', label: 'Promises next to the contact form', type: 'list' },
  { key: 'offices', label: 'Offices', type: 'items', addLabel: 'Add office', fields: [
    { key: 'name', label: 'Office name' }, { key: 'phone', label: 'Phone' },
    { key: 'address', label: 'Address', wide: true }, { key: 'map', label: 'Google Maps link (optional)', wide: true },
  ] },
  { key: 'socials', label: 'Social links (leave empty to hide)', type: 'group', fields: [
    { key: 'facebook', label: 'Facebook' }, { key: 'linkedin', label: 'LinkedIn' }, { key: 'instagram', label: 'Instagram' },
    { key: 'youtube', label: 'YouTube' }, { key: 'x', label: 'X (Twitter)' }, { key: 'github', label: 'GitHub' },
  ] },
  { type: 'heading', label: 'Numbers & footer' },
  { key: 'stats', label: 'Numbers (shown under the hero and on About)', type: 'items', addLabel: 'Add number', fields: [{ key: 'value', label: 'Value, e.g. 120+' }, { key: 'label', label: 'Label' }] },
  { key: 'footerText', label: 'Footer text', type: 'textarea' },
  { key: 'currency', label: 'Currency symbol' },
  { key: 'priceNote', label: 'Pricing note (Bangladesh)', wide: true },
  { key: 'priceNoteIntl', label: 'Pricing note (International)', wide: true },
  { key: 'announcement', label: 'Top announcement bar', type: 'group', fields: [
    { key: 'show', label: 'Show', type: 'toggle', toggleLabel: 'Show the bar' }, { key: 'link', label: 'Link' },
    { key: 'text', label: 'Text', wide: true },
  ] },
  { type: 'heading', label: 'Google (SEO)' },
  { key: 'seoTitle', label: 'Page title in Google', wide: true },
  { key: 'seoDescription', label: 'Description in Google', type: 'textarea', hint: 'About 150 characters.' },
];

export const heroSchema = [
  { key: 'eyebrow', label: 'Small line above the headline', wide: true },
  { key: 'titleStart', label: 'Headline, first part', wide: true },
  { key: 'highlight', label: 'Coloured word(s)' },
  { key: 'titleEnd', label: 'Headline, last part' },
  { key: 'subtitle', label: 'Text under the headline', type: 'textarea' },
  link('primaryCta', 'Main button'),
  link('secondaryCta', 'Second button'),
  { key: 'tiles', label: 'Tiles under the buttons', type: 'items', addLabel: 'Add tile', hint: 'With a value it is a number card. Turn on “Big” for the coloured centre card. Otherwise it is an icon tile.', fields: [
    { key: 'label', label: 'Text' }, { key: 'value', label: 'Number (optional), e.g. 120+' },
    { key: 'icon', label: 'Icon', type: 'icon', wide: true }, { key: 'big', label: 'Big coloured card', type: 'toggle' },
  ] },
];

export const aiDemoSchema = [
  { key: 'messages', label: 'Chat demo messages (AI section)', type: 'items', addLabel: 'Add message', fields: [
    { key: 'from', label: 'Who', type: 'select', options: [['user', 'Customer'], ['bot', 'AI']], allowEmpty: false },
    { key: 'text', label: 'Message', wide: true },
  ] },
  { key: 'stats', label: 'Numbers next to the chat', type: 'items', addLabel: 'Add number', fields: [{ key: 'value', label: 'Value' }, { key: 'label', label: 'Label' }] },
];

export const serviceSchema = (groups) => [
  { key: 'title', label: 'Service name' },
  { key: 'group', label: 'Menu group', hint: `Existing: ${groups.join(', ')}. Type a new one to make a new group.` },
  { key: 'id', label: 'Page address', hint: 'Used in the link: /services/<this>. Letters, numbers and dashes.' },
  { key: 'icon', label: 'Icon', type: 'icon' },
  { key: 'short', label: 'Short description (on cards)', type: 'textarea', rows: 2 },
  { key: 'headline', label: 'Headline on the service page', wide: true },
  { key: 'description', label: 'Full description', type: 'textarea', rows: 4 },
  { key: 'bullets', label: 'Key points (cards and "What you get")', type: 'list' },
  { key: 'features', label: 'Features (service page)', type: 'items', addLabel: 'Add feature', fields: [{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text', wide: true }] },
  { key: 'tech', label: 'Technologies used', type: 'list' },
  { key: 'faqs', label: 'Questions for this service', type: 'items', addLabel: 'Add question', fields: [{ key: 'q', label: 'Question', wide: true }, { key: 'a', label: 'Answer', wide: true }] },
];

export const productSchema = [
  { key: 'name', label: 'Product name' },
  { key: 'id', label: 'Page address', hint: '/products/<this>' },
  { key: 'tagline', label: 'Tagline', wide: true },
  { key: 'status', label: 'Status', type: 'select', options: ['Live', 'New', 'Beta', 'Coming soon'] },
  { key: 'price', label: 'Price text', placeholder: 'From ৳4,900 / month' },
  { key: 'icon', label: 'Icon (used when there is no image)', type: 'icon' },
  { key: 'image', label: 'Screenshot / image', type: 'image' },
  mock('mock', 'Illustrated screen'),
  { key: 'description', label: 'Description', type: 'textarea' },
  { key: 'features', label: 'Features', type: 'list' },
  { key: 'modules', label: 'Modules (product page)', type: 'items', addLabel: 'Add module', fields: [
    { key: 'title', label: 'Module name' }, { key: 'text', label: 'Short text' }, { key: 'icon', label: 'Icon', type: 'icon', wide: true },
  ] },
  { key: 'audience', label: 'Built for (who it is for)', type: 'list' },
  { key: 'notice', label: 'Notice box (optional)', type: 'textarea', rows: 2, hint: 'E.g. legal or usage notes. Leave empty to hide.' },
  { key: 'details', label: 'More details (product page)', type: 'markdown', hint: 'Use ## for headings and - for lists.' },
  { key: 'url', label: 'Product website (optional)', wide: true },
  { type: 'heading', label: 'Live demo' },
  { key: 'demo', label: 'Animated demo on the product page', type: 'select', options: [['', 'None'], ['baccarat', 'Baccarat table (deals real hands)'], ['erp-flow', 'ERP data flow']] },
  { key: 'demoTitle', label: 'Demo heading', hint: HL }, { key: 'demoText', label: 'Text under the demo heading', type: 'textarea', rows: 2 },
];

export const projectSchema = (services, caseStudies = []) => [
  { key: 'title', label: 'Project name' },
  { key: 'id', label: 'Page address', hint: '/portfolio/<this>' },
  { key: 'client', label: 'Client' },
  { key: 'country', label: 'Country', placeholder: 'United Kingdom' },
  { key: 'category', label: 'Category (portfolio filter)', placeholder: 'AI Agent, ERP, Web App…' },
  { key: 'service', label: 'Service (shows on that service page)', type: 'select', options: services.map((s) => [s.id, s.title]) },
  { key: 'featured', label: 'Featured', type: 'toggle', toggleLabel: 'Show first on the home page' },
  { type: 'heading', label: 'Website & preview' },
  { key: 'kind', label: 'Project type', type: 'select', options: [['client', 'Client project (real website)'], ['demo', 'Our demo website (/demos/…)'], ['concept', 'Concept / sample']], hint: 'For your own records and filters.' },
  { key: 'url', label: 'Website address or demo link', placeholder: 'https://client.com or /demos/aurelle-beauty/', hint: 'Opens when visitors click the project.', wide: true },
  { key: 'urlLabel', label: 'Link button text', placeholder: 'Visit site / Live demo' },
  { key: 'domain', label: 'Address shown in the browser frame', placeholder: 'client.com' },
  { key: 'preview', label: 'Picture in the frame', type: 'select', options: [['', 'Automatic: cover image, or the illustration'], ['image', 'Cover image (upload below)'], ['shot', 'Automatic screenshot of the website'], ['live', 'The live website itself (scaled down)'], ['mock', 'Illustrated screen']], allowEmpty: false, hint: 'Screenshot uses the free WordPress mShots service and can take a minute the first time. “Live website” only works for sites that allow being shown in a frame.' },
  { key: 'showcase', label: 'List in “Live websites” section', type: 'select', options: [['', 'Automatic (demo links only)'], ['yes', 'Yes, show it there'], ['no', 'No']], allowEmpty: false },
  { key: 'image', label: 'Cover image', type: 'image', hint: '16:10 screenshot (e.g. 1440×900).' },
  mock('mock', 'Illustrated screen'),
  { key: 'caseStudy', label: 'Case study', type: 'select', options: caseStudies.map((c) => [c.id, c.client || c.id]), hint: 'Links the card to a full case study.' },
  { key: 'description', label: 'Short description', type: 'textarea', rows: 2 },
  { key: 'tags', label: 'Tags / technologies', type: 'list' },
  { key: 'results', label: 'Results', type: 'items', addLabel: 'Add result', fields: [{ key: 'value', label: 'Value, e.g. 3.2×' }, { key: 'label', label: 'Label' }] },
  { key: 'challenge', label: 'The challenge', type: 'textarea' },
  { key: 'solution', label: 'What we built', type: 'textarea' },
  { key: 'sample', label: 'Sample entry', type: 'toggle', toggleLabel: 'Sample text: replace with a real project before launch' },
];

export const clientSchema = [
  { key: 'name', label: 'Company name' },
  { key: 'industry', label: 'Industry / country (small line under the name)', hint: 'e.g. Fashion retail · UK' },
  { key: 'logo', label: 'Logo', type: 'image', hint: 'Without a logo, the name is shown as text.' },
];

export const testimonialSchema = [
  { key: 'name', label: 'Name' }, { key: 'role', label: 'Role' },
  { key: 'company', label: 'Company' }, { key: 'rating', label: 'Stars (1–5)', type: 'number', min: 1, max: 5 },
  { key: 'quote', label: 'Quote', type: 'textarea' },
  { key: 'photo', label: 'Photo', type: 'image' },
];

export const planSchema = (groups) => [
  { key: 'name', label: 'Package name' },
  { key: 'group', label: 'Tab', type: 'select', options: groups.map((g) => [g.id, g.title]), allowEmpty: false },
  { key: 'tech', label: 'Technology line', placeholder: 'React / Next.js', hint: 'Small line under the name. Optional.' },
  { key: 'price', label: 'Price in Bangladesh (৳)', placeholder: '৳30,000, From ৳1,20,000 or On request' },
  { key: 'priceIntl', label: 'International price ($)', placeholder: '$800, From $3,000 or On request', hint: 'Shown when a visitor picks International. Empty = same as Bangladesh price.' },
  { key: 'regions', label: 'Show to', type: 'select', options: [['both', 'Everyone'], ['bd', 'Bangladesh only'], ['intl', 'International only']], allowEmpty: false },
  { key: 'period', label: 'After the price', placeholder: 'one-time, / month, setup' },
  { key: 'popular', label: 'Highlight', type: 'toggle', toggleLabel: 'Most popular' },
  { key: 'description', label: 'One-line description', wide: true },
  { key: 'features', label: 'What is included', type: 'list' },
];

export const pricingGroupSchema = [
  { key: 'title', label: 'Tab name' },
  { key: 'id', label: 'Code', hint: 'Short code used by packages. Change carefully.' },
  { key: 'subtitle', label: 'Text under the tabs', type: 'textarea', rows: 2 },
  { key: 'subtitleIntl', label: 'Text for international visitors', type: 'textarea', rows: 2, hint: 'Optional. Empty = same text.' },
  { key: 'icon', label: 'Icon', type: 'icon' },
];

export const faqSchema = [{ key: 'q', label: 'Question', wide: true }, { key: 'a', label: 'Answer', type: 'textarea' }];

export const simpleSchema = [{ key: 'title', label: 'Title', wide: true }, { key: 'text', label: 'Text', type: 'textarea', rows: 2 }];

export const solutionSchema = (services) => [
  { key: 'goal', label: 'Goal (left list)', wide: true },
  { key: 'title', label: 'Recommendation title', wide: true },
  { key: 'points', label: 'Points', type: 'list' },
  { key: 'service', label: 'Linked service', type: 'select', options: services.map((s) => [s.id, s.title]) },
];

export const techSchema = [
  { key: 'group', label: 'Group name' }, { key: 'subtitle', label: 'Small text under the name' },
  { key: 'icon', label: 'Icon', type: 'icon' }, { key: 'items', label: 'Technologies', type: 'list' },
];

export const whySchema = [
  { key: 'title', label: 'Title', wide: true }, { key: 'text', label: 'Text', type: 'textarea', rows: 2 },
  { key: 'icon', label: 'Icon', type: 'icon' }, { key: 'tags', label: 'Tags on the card', type: 'list' },
  { key: 'instead', label: '“Instead of” line', wide: true, hint: 'Shown crossed out, e.g. A separate designer, developer and hosting company.' },
];

export const stepSchema = [{ key: 'title', label: 'Step name' }, { key: 'icon', label: 'Icon', type: 'icon' }, { key: 'text', label: 'Text', type: 'textarea', rows: 2 }];

export const aboutSchema = [
  { key: 'title', label: 'Headline', wide: true, hint: HL },
  { key: 'intro', label: 'Intro', type: 'textarea', rows: 2 },
  { key: 'images', label: 'Photos (up to 3, shown on About and the home page)', type: 'items', addLabel: 'Add photo', hint: 'Office or team photos. Illustrated screens are shown when empty.', fields: [{ key: 'url', label: 'Photo', type: 'image', wide: true }] },
  { key: 'story', label: 'Our story', type: 'markdown', hint: 'Leave an empty line between paragraphs.' },
  { key: 'mission', label: 'Mission', type: 'textarea', rows: 2 },
  { key: 'vision', label: 'Vision', type: 'textarea', rows: 2 },
  { key: 'values', label: 'Values', type: 'items', addLabel: 'Add value', fields: [{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text', wide: true }] },
  { key: 'reach', label: 'Where we work (big map section: Bangladesh and the world)', type: 'group', fields: [
    { key: 'enabled', label: 'Show this section', type: 'toggle' },
    { key: 'eyebrow', label: 'Small label' },
    { key: 'title', label: 'Title (*stars* colour words)', wide: true },
    { key: 'text', label: 'Text under the title', type: 'textarea', rows: 2, wide: true },
    { key: 'bdText', label: 'Bangladesh office card text', type: 'textarea', rows: 2, wide: true },
    { key: 'krText', label: 'South Korea office card text', type: 'textarea', rows: 2, wide: true },
    { key: 'worldTitle', label: 'Countries row title (*stars* colour words)', wide: true },
    { key: 'countries', label: 'Client countries (English names; empty = the film’s country list)', type: 'list', wide: true },
  ] },
  { key: 'makeoverTitle', label: 'Before & after: title', wide: true, hint: HL },
  { key: 'makeoverText', label: 'Before & after: text', type: 'textarea', rows: 2, wide: true },
  { key: 'makeovers', label: 'Before & after websites (drag slider on the About page)', type: 'items', addLabel: 'Add before & after', fields: [
    { key: 'title', label: 'Name, e.g. Aurelle skincare' }, { key: 'industry', label: 'Industry, e.g. E-commerce · Beauty' },
    { key: 'before', label: 'Before screenshot (16:10)', type: 'image' }, { key: 'after', label: 'After screenshot (16:10)', type: 'image' },
    { key: 'url', label: 'Address in the browser bar' }, { key: 'link', label: 'Link to the new website (optional)' },
    { key: 'text', label: 'Short story', type: 'textarea', rows: 2, wide: true },
    { key: 'points', label: 'What changed (one per line)', type: 'list', wide: true },
  ] },
  { key: 'founder', label: 'Founder message (home page; hidden until a real name or photo is filled in)', type: 'group', fields: [
    { key: 'name', label: 'Name' }, { key: 'role', label: 'Role' },
    { key: 'quote', label: 'Message', type: 'textarea', wide: true }, { key: 'photo', label: 'Photo', type: 'image', wide: true },
  ] },
];

export const teamSchema = (groups = []) => [
  { key: 'name', label: 'Name' }, { key: 'role', label: 'Role' },
  { key: 'group', label: 'Team group', type: 'select', options: groups.map((g) => [g.id, g.title]) },
  { key: 'founder', label: 'Founder card', type: 'toggle', toggleLabel: 'Show as the big coloured founder card' },
  { key: 'photo', label: 'Photo', type: 'image', hint: 'Portrait photo with a plain background works best.' },
  { key: 'linkedin', label: 'LinkedIn (optional)', wide: true },
];

export const teamGroupSchema = [
  { key: 'title', label: 'Group name' },
  { key: 'id', label: 'Code', hint: 'Short code used by members. Change carefully.' },
  { key: 'subtitle', label: 'Text next to the group name', type: 'textarea', rows: 2 },
];

export const careerSchema = [
  { key: 'title', label: 'Job title', wide: true },
  { key: 'type', label: 'Type', placeholder: 'Full-time' }, { key: 'location', label: 'Location' },
  { key: 'description', label: 'Description', type: 'textarea' },
];

export const pageSchema = [
  { key: 'title', label: 'Page title' },
  { key: 'id', label: 'Page address', hint: '/legal/<this>' },
  { key: 'body', label: 'Content', type: 'markdown', hint: '## Heading, - list item, empty line between paragraphs.' },
];

const beforeAfter = [
  { key: 'beforeImage', label: 'Before: screenshot', type: 'image' }, { key: 'afterImage', label: 'After: screenshot', type: 'image' },
  mock('beforeMock', 'Before: illustrated screen'), mock('afterMock', 'After: illustrated screen'),
];

export const caseStudySchema = [
  { type: 'heading', label: 'Top of the page' },
  { key: 'client', label: 'Client name (short)', placeholder: 'ShopDesk (fashion retail)' },
  { key: 'id', label: 'Page address', hint: '/case-study/<this>' },
  { key: 'type', label: 'Type of story', placeholder: 'Website redesign, Speed & performance, AI agent…', hint: 'Shown as a badge and used for the filter on the case studies page.' },
  { key: 'title', label: 'Headline', wide: true, hint: HL },
  { key: 'intro', label: 'Intro', type: 'textarea' },
  { key: 'tags', label: 'Tags', type: 'list' },
  { key: 'featured', label: 'Home page', type: 'toggle', toggleLabel: 'Show on the home page' },
  { key: 'url', label: 'Live website (optional)' },
  { key: 'heroImage', label: 'Main screenshot', type: 'image' },
  mock('heroMock', 'Main illustrated screen'),
  { key: 'chips', label: 'Small number cards on the screenshot', type: 'items', addLabel: 'Add number', fields: [{ key: 'value', label: 'Value' }, { key: 'label', label: 'Label' }] },
  { key: 'meta', label: 'Facts strip (industry, services…)', type: 'items', addLabel: 'Add fact', fields: [{ key: 'label', label: 'Label' }, { key: 'value', label: 'Value' }] },

  { type: 'heading', label: 'The starting point' },
  { key: 'startEyebrow', label: 'Small label' }, { key: 'startTitle', label: 'Heading', hint: HL },
  { key: 'startText', label: 'Text', type: 'markdown', hint: 'Leave an empty line between paragraphs.' },
  { key: 'compare', label: 'Before / after slider', type: 'group', fields: [
    ...beforeAfter, { key: 'beforeLabel', label: 'Before label' }, { key: 'afterLabel', label: 'After label' },
    { key: 'url', label: 'Address shown in the browser frame', wide: true },
  ] },
  { key: 'highlights', label: 'Highlight cards', type: 'items', addLabel: 'Add highlight', fields: [{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text', wide: true }] },

  { key: 'speed', label: 'Speed test (for speed stories; leave empty otherwise)', type: 'group', fields: [
    mock('beforeMock', 'Before screen'), { key: 'beforeImage', label: 'Before screenshot', type: 'image' },
    mock('afterMock', 'After screen'), { key: 'afterImage', label: 'After screenshot', type: 'image' },
    { key: 'beforeTime', label: 'Load time before (seconds)', type: 'number' }, { key: 'afterTime', label: 'Load time after (seconds)', type: 'number' },
    { key: 'beforeScore', label: 'Score before (0–100)', type: 'number' }, { key: 'afterScore', label: 'Score after (0–100)', type: 'number' },
    { key: 'url', label: 'Address in the browser frame' },
    { key: 'vitals', label: 'Measurements', type: 'items', addLabel: 'Add measurement', fields: [{ key: 'short', label: 'Short name, e.g. LCP' }, { key: 'label', label: 'Full name' }, { key: 'before', label: 'Before' }, { key: 'after', label: 'After' }] },
  ] },

  { type: 'heading', label: 'Step by step' },
  { key: 'pagesEyebrow', label: 'Small label' }, { key: 'pagesTitle', label: 'Heading', hint: HL },
  { key: 'pagesSubtitle', label: 'Text under the heading', type: 'textarea', rows: 2 },
  { key: 'sections', label: 'Steps (each with its own before / after)', type: 'items', addLabel: 'Add step', fields: [
    { key: 'label', label: 'Small label, e.g. First reply' }, { key: 'url', label: 'Address in the browser frame' },
    { key: 'title', label: 'Heading (use *stars* for colour)', wide: true },
    { key: 'text', label: 'Text', type: 'textarea', rows: 2, wide: true },
    ...beforeAfter,
    { key: 'before', label: 'Before points', type: 'list' }, { key: 'after', label: 'After points', type: 'list' },
  ] },

  { type: 'heading', label: 'Problems and solutions' },
  { key: 'problemsEyebrow', label: 'Small label' }, { key: 'problemsTitle', label: 'Heading', hint: HL },
  { key: 'problems', label: 'Rows', type: 'items', addLabel: 'Add row', fields: [{ key: 'problem', label: 'Problem', wide: true }, { key: 'solution', label: 'Solution', wide: true }] },

  { type: 'heading', label: 'Results' },
  { key: 'resultsEyebrow', label: 'Small label' }, { key: 'resultsTitle', label: 'Heading', hint: HL },
  { key: 'resultsSubtitle', label: 'Text under the heading', wide: true },
  { key: 'results', label: 'Result cards', type: 'items', addLabel: 'Add result', fields: [
    { key: 'label', label: 'What was measured' }, { key: 'badge', label: 'Badge, e.g. -99%' },
    { key: 'before', label: 'Before value' }, { key: 'after', label: 'After value' },
  ] },
  { key: 'screenshots', label: 'Screenshot gallery', type: 'items', addLabel: 'Add screenshot', fields: [{ key: 'image', label: 'Screenshot', type: 'image', wide: true }, { key: 'caption', label: 'Caption', wide: true }] },

  { type: 'heading', label: 'What we did' },
  { key: 'whatEyebrow', label: 'Small label' }, { key: 'whatTitle', label: 'Heading', hint: HL },
  { key: 'whatText', label: 'Text next to the heading', wide: true },
  { key: 'whatWeDid', label: 'Work cards', type: 'items', addLabel: 'Add card', fields: [{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text', wide: true }] },

  { type: 'heading', label: 'Client quote' },
  { key: 'testimonial', label: 'Quote', type: 'group', fields: [
    { key: 'name', label: 'Name' }, { key: 'role', label: 'Role' },
    { key: 'quote', label: 'Quote', type: 'textarea', wide: true },
    { key: 'rating', label: 'Stars (1–5)', type: 'number', min: 1, max: 5 }, { key: 'photo', label: 'Photo', type: 'image' },
  ] },
];

const txt = (key, label, extra = {}) => ({ key, label, ...extra });
export const hireSchema = [
  { type: 'heading', label: 'Top of the page' },
  txt('eyebrow', 'Small label'), txt('title', 'Headline', { hint: HL }),
  txt('subtitle', 'Text under the headline', { type: 'textarea' }),
  txt('highlights', 'Check-mark points', { type: 'list' }),
  { type: 'heading', label: 'Hiring form' },
  txt('formTitle', 'Form title'), txt('formSubtitle', 'Form subtitle'),
  txt('budgets', 'Budget options', { type: 'list' }), txt('timelines', 'Start-time options', { type: 'list' }),
  txt('thanks', 'Message after sending', { type: 'textarea', rows: 2 }),
  { type: 'heading', label: 'Ways to hire (also the choices in the form)' },
  txt('modelsEyebrow', 'Small label'), txt('modelsTitle', 'Heading', { hint: HL }),
  txt('modelsSubtitle', 'Text under the heading', { wide: true }),
  { key: 'models', label: 'Options (the first is shown in colour)', type: 'items', addLabel: 'Add option', fields: [
    { key: 'title', label: 'Title' }, { key: 'tag', label: 'Badge, e.g. Most popular' },
    { key: 'text', label: 'Text', type: 'textarea', rows: 2, wide: true },
    { key: 'icon', label: 'Icon', type: 'icon', wide: true }, { key: 'points', label: 'Points', type: 'list', wide: true },
  ] },
  { type: 'heading', label: 'Who you can hire' },
  txt('rolesEyebrow', 'Small label'), txt('rolesTitle', 'Heading', { hint: HL }),
  txt('rolesSubtitle', 'Text under the heading', { wide: true }),
  { key: 'roles', label: 'Roles', type: 'items', addLabel: 'Add role', fields: [
    { key: 'title', label: 'Role' }, { key: 'text', label: 'Short text' }, { key: 'icon', label: 'Icon', type: 'icon', wide: true },
  ] },
  { type: 'heading', label: 'How it works' },
  txt('stepsEyebrow', 'Small label'), txt('stepsTitle', 'Heading', { hint: HL }),
  { key: 'steps', label: 'Steps', type: 'items', addLabel: 'Add step', fields: [{ key: 'title', label: 'Title' }, { key: 'text', label: 'Text', wide: true }] },
  { type: 'heading', label: 'Questions' },
  txt('faqTitle', 'Heading', { hint: HL }),
  { key: 'faqs', label: 'Questions', type: 'items', addLabel: 'Add question', fields: [{ key: 'q', label: 'Question', wide: true }, { key: 'a', label: 'Answer', type: 'textarea', rows: 2, wide: true }] },
];

export const SCENE_OPTIONS = [['intro', 'Intro: years counter'], ['web', 'Websites & redesign'], ['shop', 'E-commerce'], ['mobile', 'Mobile apps'], ['ai', 'AI agent chat'], ['erp', 'ERP / business software'], ['tracking', 'Tracking & analytics'], ['cloud', 'Cloud & security'], ['outro', 'Ending: call to action']];
export const showreelSchema = [
  { key: 'years', label: 'Years of experience (counter)', type: 'number' },
  { key: 'stats', label: 'Numbers (intro scene and next to the player)', type: 'items', addLabel: 'Add number', fields: [{ key: 'value', label: 'Value, e.g. 120+' }, { key: 'label', label: 'Label' }] },
  { key: 'chips', label: 'Service words on the last scene', type: 'list' },
  { key: 'scenes', label: 'Scenes (about 5.6 seconds each)', type: 'items', addLabel: 'Add scene', fields: [
    { key: 'kind', label: 'Animation', type: 'select', options: SCENE_OPTIONS },
    { key: 'label', label: 'Small label / button text' },
    { key: 'title', label: 'Heading', wide: true },
    { key: 'text', label: 'Text', type: 'textarea', rows: 2, wide: true },
  ] },
  { type: 'heading', label: 'Real video (optional)' },
  { key: 'videoUrl', label: 'Video link', wide: true, hint: 'An .mp4 link or a YouTube/Vimeo embed link. When filled, it replaces the animation.' },
  { key: 'poster', label: 'Video cover image', type: 'image' },
];

export const FILM_OPTIONS = [
  ['logo', 'Logo reveal'], ['story', 'Who we are (text over the office)'], ['office', 'Offices: Dhaka lobby, Dhaka floor, Narayanganj floor'], ['korea', 'South Korea client office (Seoul at night + client call)'], ['founder', 'Founder: client visits from Dhaka on the map'], ['build', 'What we build (5 parts: web, apps, speed, chatbots, automation)'], ['saas', 'Our products (ERP + AI vision)'], ['world', 'World map with offices and countries'],
  ['work', 'Selected work (product videos or scrolling screenshots)'], ['improve', 'Before / after and speed'], ['solutions', 'Services grid'], ['numbers', 'Big numbers'], ['outro', 'Closing with contacts'],
];
export const filmSchema = [
  { key: 'enabled', label: 'Show the film on the About page', type: 'toggle' },
  { key: 'eyebrow', label: 'Small label above the title' },
  { key: 'title', label: 'Title (wrap words in *stars* to colour them)', wide: true },
  { key: 'subtitle', label: 'Text under the title', type: 'textarea', rows: 2, wide: true },
  { key: 'site', label: 'Website shown at the end, e.g. qonesolution.com' },
  { key: 'chapters', label: 'Chapters (each has a fixed animation; change its texts, order or hide it)', type: 'items', addLabel: 'Add chapter', fields: [
    { key: 'kind', label: 'Animation', type: 'select', options: FILM_OPTIONS },
    { key: 'label', label: 'Chapter name' },
    { key: 'title', label: 'Heading', wide: true },
    { key: 'text', label: 'Text', type: 'textarea', rows: 2, wide: true },
    { key: 'voice', label: 'Voice-over (English, what the narrator says)', type: 'textarea', rows: 3, wide: true },
  ] },
  { type: 'heading', label: 'Voice-over' },
  { key: 'voiceNote', type: 'note', label: 'After changing a voice-over text, rebuild the sound once on the computer: conda run -n venv_qonesolution python scripts/media/build-film-audio.py. Until then the old sound plays and chapter timings stay as they were.' },
  { type: 'heading', label: 'Founder chapter' },
  { key: 'founderName', label: 'Founder name (shown on the founder chapter)' },
  { type: 'heading', label: 'Selected work' },
  { key: 'shots', label: 'Projects for “Selected work” (a screen recording, or a tall full-page screenshot about 900 px wide)', type: 'items', addLabel: 'Add project', fields: [
    { key: 'video', label: 'Screen recording (.mp4 link, e.g. /film/clip-aurelle.mp4)', wide: true },
    { key: 'from', label: 'Start the recording at (seconds)', type: 'number' },
    { key: 'image', label: 'Screenshot (used when there is no recording)', type: 'image' },
    { key: 'title', label: 'Project name' },
    { key: 'caption', label: 'Small line, e.g. E-commerce · Beauty' },
    { key: 'url', label: 'Address shown in the browser bar' },
    { key: 'ratio', label: 'Height ÷ width of the screenshot (for the scroll)', type: 'number' },
  ] },
  { key: 'countries', label: 'Client countries on the world map (English names, e.g. United Kingdom)', type: 'list' },
  { key: 'stats', label: 'Numbers (leave empty to use the showreel numbers)', type: 'items', addLabel: 'Add number', fields: [{ key: 'value', label: 'Value, e.g. 120+' }, { key: 'label', label: 'Label' }] },
  { type: 'heading', label: 'Real video (optional)' },
  { key: 'videoUrl', label: 'Your own video (upload an MP4, or paste a YouTube/Vimeo embed link)', type: 'video', wide: true, hint: 'When filled, it replaces the animated film on the About page. It starts playing silently when visitors scroll to it; they can turn the sound on.' },
  { key: 'autoplay', label: 'Start playing (muted) when visitors scroll to it', type: 'toggle' },
  { key: 'poster', label: 'Video cover image', type: 'image' },
];
