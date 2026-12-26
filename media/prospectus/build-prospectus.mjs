// Q1 Solution company prospectus: 12 A4 pages, same look as the business card (version 3: midnight blue + white).
//
//   conda run -n venv_qonesolution node build-prospectus.mjs
//
// Writes: q1-prospectus-print.pdf (A4 + 3 mm bleed on every side, for the printer)
//         q1-prospectus.pdf       (A4 trimmed, light enough to email or send on WhatsApp)
//         pages/page-NN.jpg       (one preview image per page)
// Text comes from this file (kept in line with the website). Pictures of our builds come from src/main/public/film.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../../src/main');
const require = createRequire(path.join(site, 'package.json'));
const puppeteer = require('puppeteer-core');
const b64 = (f, type) => `data:${type};base64,${readFileSync(f).toString('base64')}`;
const logo = readFileSync(path.join(site, 'public/brand/logo.svg'), 'utf8').replace(/<\?xml[^>]*>/, '').replace(/<title>.*?<\/title>/, '');
// silver version of the logo for dark pages (same as the card front)
let n = 0;
const silver = () => {
  const id = `s${++n}`;
  return logo.replace(/id="q1-/g, `id="${id}-`).replace(/url\(#q1-/g, `url(#${id}-`)
    .replace(new RegExp(`(<linearGradient id="${id}-ring"[^>]*>)[\\s\\S]*?(</linearGradient>)`), '$1<stop offset="0" stop-color="#8ea3c8"/><stop offset=".42" stop-color="#e9f0ff"/><stop offset=".52" stop-color="#ffffff"/><stop offset=".66" stop-color="#a9bbdc"/><stop offset="1" stop-color="#6f86b3"/>$2')
    .replace(new RegExp(`(<linearGradient id="${id}-tail"[^>]*>)[\\s\\S]*?(</linearGradient>)`), '$1<stop offset="0" stop-color="#cfe9ff"/><stop offset="1" stop-color="#22d3ee"/>$2');
};
const color = () => { const id = `c${++n}`; return logo.replace(/id="q1-/g, `id="${id}-`).replace(/url\(#q1-/g, `url(#${id}-`); };
const shot = (name) => b64(path.join(site, `public/film/${name}.jpg`), 'image/jpeg');

const I = {
  bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 16.5h6"/>',
  flow: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  web: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>',
  mobile: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  cloud: '<path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9a4 4 0 0 1-.5 9H7z"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3z"/><path d="m9 12 2 2 4-4"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  phone: '<path d="M5 3h3l1.5 4-2 1.2a10 10 0 0 0 5.3 5.3L14 11.5l4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
};
const ico = (k) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;

const CONTACT = {
  seoul: '+82 10-7906-9920', dhaka: '+880 1355-214357', email: 'qonesolution@gmail.com', web: 'qonesolution.com',
  facebook: 'facebook.com/qonesolution',
};
const COUNTRIES = ['United Kingdom', 'United States', 'Canada', 'Germany', 'Sweden', 'Netherlands', 'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Malaysia', 'Singapore', 'Thailand', 'Japan', 'Australia'];
const SERVICES = [
  { group: 'Automate with AI', items: [
    ['bot', 'AI Chatbots & Agents', 'AI that answers customers on WhatsApp, Messenger and your website, 24/7, in Bangla and English.', ['WhatsApp, Messenger & web chat', 'Order and booking flows', 'Human handover']],
    ['flow', 'AI Workflow Automation', 'Remove repetitive work: invoices, reports, data entry and follow-ups.', ['Document & invoice reading', 'Automatic reports', 'CRM & sheet sync']],
    ['chart', 'Data, Analytics & ML', 'Dashboards, forecasting and custom machine-learning and computer-vision models.', ['Live business dashboards', 'Sales & stock forecasting', 'Private document search (RAG)']],
  ] },
  { group: 'Build', items: [
    ['web', 'Web Design & Development', 'Fast company websites, landing pages and web apps that turn visitors into customers.', ['Company sites & landing pages', 'Custom web apps', 'SEO & analytics']],
    ['refresh', 'Website Redesign & Speed', 'Old, slow websites rebuilt into modern ones that load in about a second.', ['Audit of your current site', 'Mobile-first design', 'No lost rankings']],
    ['layers', 'Custom Software & ERP', 'Business systems for inventory, sales, HR, accounts and more.', ['ERP, CRM & POS', 'Inventory & accounts', 'HR & payroll']],
    ['mobile', 'Mobile App Development', 'iOS and Android apps for customers, staff and delivery teams.', ['iOS & Android', 'Payments & notifications', 'Store publishing']],
  ] },
  { group: 'Grow & run', items: [
    ['target', 'Tracking & Analytics', 'Know exactly where every visitor, lead and sale comes from.', ['GA4 & Tag Manager', 'Meta Pixel & Conversions API', 'Sales & ROAS dashboard']],
    ['cloud', 'Cloud, Hosting & DevOps', 'Secure hosting, migrations, CI/CD and round-the-clock monitoring.', ['AWS, VPS & Cloudflare', 'Daily backups', 'Uptime monitoring']],
    ['shield', 'Cybersecurity & IT Support', 'Security audits, business email, office networks and managed IT support.', ['Security audits', 'Business email', 'Monthly IT support']],
  ] },
];
const WORK = [
  ['bazaro-marketplace', 'Bazaro', 'Multi-vendor marketplace', 'E-commerce'],
  ['careplus-pharmacy', 'CarePlus', 'Online pharmacy with prescription upload', 'Healthcare'],
  ['gadgethive', 'GadgetHive', 'Electronics store with deals engine', 'E-commerce'],
  ['globalpath-study', 'GlobalPath', 'Study-abroad course finder', 'Education'],
  ['luna-fashion', 'LUNA & CO.', 'Headless fashion store built for speed', 'Fashion'],
  ['sattva-yoga', 'Sattva', 'Studio booking and class schedule', 'Booking'],
];
const PROCESS = [
  ['Discover', 'Your business, challenges, users and goals.'],
  ['Strategize', 'The right solution, technology and a fixed plan.'],
  ['Design', 'Wireframes, then high-fidelity screens you approve.'],
  ['Develop', 'The working system, AI and integrations.'],
  ['Test & launch', 'QA, real-data testing, deployment and training.'],
  ['Support & improve', 'Monitoring, maintenance and new features.'],
];
const WHY = [
  ['One team, start to finish', 'Strategy, design, development, AI and hosting under one roof, so nothing gets lost between agencies.'],
  ['AI where it pays off', 'We add AI only where it saves time or makes money, and we tell you honestly when it does not.'],
  ['Clear, honest pricing', 'A written scope and fixed quote before work starts. No surprise invoices.'],
  ['Support after launch', '12 months of support with every project, then simple monthly care plans.'],
  ['Results you can measure', 'Hours saved, replies automated, sales tracked: we report on what changed.'],
  ['Close to every client', 'A client office in Seoul and engineering teams in Bangladesh, working in your time zone when it matters.'],
];
const TECH = [
  ['AI & automation', 'Claude · OpenAI · LangChain · pgvector · n8n · Python'],
  ['Frontend', 'React · Next.js · TypeScript · Tailwind CSS'],
  ['Backend', 'Node.js · NestJS · Express · Laravel · Django'],
  ['Mobile', 'React Native · Flutter · Firebase'],
  ['Data', 'PostgreSQL · MySQL · MongoDB · Redis · BigQuery'],
  ['Cloud & DevOps', 'AWS · Docker · Nginx · Linux · Cloudflare · GitHub Actions'],
];

const pg = (cls, inner, num) => `<section class="page ${cls}">${inner}${num ? `<div class="folio"><span>Q1 Solution · Company Profile</span><span>${String(num).padStart(2, '0')}</span></div>` : ''}</section>`;
const head = (kicker, title, lead) => `<div class="kicker">${kicker}</div><h2>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}`;
const list = (xs) => `<ul class="ticks">${xs.map((x) => `<li>${ico('check')}${x}</li>`).join('')}</ul>`;

const pages = [
  // 1 cover
  pg('dark cover', `
    <div class="orbit"><i></i><i></i><i></i></div>
    <div class="cover-mid">
      <div class="cover-logo">${silver()}</div>
      <div class="wordmark">Q1 <span>Solution</span></div>
      <div class="rule"></div>
      <div class="cover-tag">Technology partner for growing businesses</div>
    </div>
    <div class="cover-foot">
      <div><b>Company Profile</b><span>2027</span></div>
      <div class="cities">Seoul &nbsp;·&nbsp; Dhaka &nbsp;·&nbsp; Narayanganj</div>
    </div>`),
  // 2 welcome / founder
  pg('light', `
    ${head('Welcome', 'We help businesses put AI and software to work.', 'Q1 Solution is an AI and IT company. We build AI agents, custom software, websites and apps, and we run the infrastructure behind them.')}
    <div class="two">
      <div class="story">
        <p>We started as a small team of developers fixing IT problems for local businesses. Over the years we kept seeing the same thing: good businesses held back by manual work, scattered tools and slow replies to customers.</p>
        <p>Today we combine software engineering with practical AI to solve exactly that. We spend time understanding how your business works, then build the simplest thing that makes a real difference, and we stay to keep it running.</p>
        <div class="mv">
          <div><div class="mini">Mission</div><p>Make modern AI and software practical and affordable for every growing business.</p></div>
          <div><div class="mini">Vision</div><p>A future where small teams compete with big companies because their technology works for them.</p></div>
        </div>
      </div>
      <div class="letter">
        <div class="mini lt">A note from our founder</div>
        <p class="quote">“Every business we work with trusts us with something important: their customers, their data and their money. We take that seriously.”</p>
        <p>Our promise is simple. We listen first, build exactly what your business needs, and stay with you after launch, so your technology keeps bringing results, not just compliments.</p>
        <div class="sign"><b>Siful Bappy</b><span>Founder &amp; CEO, Q1 Solution</span></div>
      </div>
    </div>
    <div class="values">
      ${[['Honest advice', 'We tell you what you need, and what you do not.'], ['Ship, then improve', 'Working software early, improved with real feedback.'], ['Own the outcome', 'We measure success by your results, not by hours billed.']].map(([t, d], i) => `<div><span class="vn">0${i + 1}</span><b>${t}</b><p>${d}</p></div>`).join('')}
    </div>`, 2),
  // 3 at a glance
  pg('dark glance', `
    ${head('At a glance', 'Built in Bangladesh and Korea, <br>used around the world.')}
    <div class="stats">
      ${[['8+', 'Years building software'], ['120+', 'Projects delivered'], ['15+', 'Countries served'], ['27', 'In-house experts']].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}
    </div>
    <div class="offices">
      ${[['Seoul', 'South Korea', 'Client office', 'Where our founder and client team work with partners worldwide, from the first call to the final launch.'],
         ['Dhaka', 'Bangladesh', 'Headquarters', 'Home to our engineers, designers and AI specialists, building digital products every day.'],
         ['Narayanganj', 'Bangladesh', 'Delivery centre', 'Development, testing and long-term support for the products we run for clients.']].map(([c, k, r, d]) => `
        <div class="office"><div class="dot"></div><div class="role">${r}</div><h3>${c}</h3><div class="ctry">${k}</div><p>${d}</p></div>`).join('')}
    </div>
    <div class="countries"><div class="mini lt">Where our work is used</div><div class="clist">${COUNTRIES.map((c) => `<span>${c}</span>`).join('')}</div></div>`, 3),
  // 4 what we do
  pg('light', `
    ${head('What we do', 'One team for everything digital.', 'From your first AI chatbot to a complete business system, one team handles it all, so you can focus on running your business.')}
    <div class="groups">
      ${SERVICES.map((g, gi) => `<div class="grp"><div class="gnum">0${gi + 1}</div><h3>${g.group}</h3><ul>${g.items.map(([i, t]) => `<li>${ico(i)}${t}</li>`).join('')}</ul></div>`).join('')}
    </div>
    <div class="goals"><div class="mini">What clients come to us for</div><div class="glist">
      ${[['Answer customers automatically', 'AI chatbot on WhatsApp, Messenger & web'], ['Save hours of manual work', 'Workflow automation with AI'], ['Get a professional website', 'A fast website you can edit yourself'], ['Redesign an old website', 'Modern design without losing Google traffic'], ['Run the business in one system', 'Custom software or Q ERP'], ['Launch a mobile app', 'iOS & Android from one codebase']].map(([g, t]) => `<div><b>${g}</b><span>${t}</span></div>`).join('')}
    </div></div>
    <div class="band">
      <div><b>Websites in 2–4 weeks</b><span>Company sites, landing pages and redesigns</span></div>
      <div><b>AI chatbots in 1–3 weeks</b><span>Trained on your products and policies</span></div>
      <div><b>Custom software in 6–16 weeks</b><span>ERP, CRM, POS and web apps</span></div>
    </div>`, 4),
  // 5-6 services detail
  ...[[0, 1], [2]].map((gs, pi) => pg('light', `
    ${pi === 0 ? head('Services', 'AI and software, built to work.') : head('Services', 'Measured, secure and always on.', 'After launch we keep your systems fast, secure and growing, and show you exactly what is bringing results.')}
    ${gs.map((g) => `<div class="sgroup"><div class="mini">${SERVICES[g].group}</div><div class="scards ${SERVICES[g].items.length === 4 ? 'four' : ''}">
      ${SERVICES[g].items.map(([i, t, d, b]) => `<div class="scard"><div class="ib">${ico(i)}</div><h3>${t}</h3><p>${d}</p>${list(b)}</div>`).join('')}
    </div></div>`).join('')}
    ${pi === 1 ? `<div class="tech"><div class="mini">Technology we use</div>${TECH.map(([g, t]) => `<div class="trow"><b>${g}</b><span>${t}</span></div>`).join('')}</div>` : ''}`, 5 + pi)),
  // 7 Q ERP
  pg('light product', `
    ${head('Our products', 'Q ERP', 'One system to run your whole company.')}
    <div class="prod">
      <div class="pcopy">
        <p>A complete cloud ERP for growing companies: HR and payroll, accounting, inventory, sales and CRM, purchase, POS, projects and reports, all connected in one place, with a mobile app for your team.</p>
        ${list(['All departments in one system', 'Multi-branch & multi-company', 'Role-based access', 'Real-time dashboards', 'Mobile app for staff', 'bKash, SMS & email integration', 'Cloud or on your own server', 'Training & local support'])}
        <div class="price"><span>Subscription</span><b>From ৳2,500 / month</b></div>
      </div>
      <div class="erp">
        <div class="erp-top"><span></span><span></span><span></span><b>Q ERP · Owner dashboard</b></div>
        <div class="erp-kpis">${[['Today’s sales', '৳4,82,300'], ['Orders', '312'], ['Stock alerts', '7'], ['Cash in hand', '৳12.4L']].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>
        <div class="erp-chart">${[38, 52, 44, 61, 58, 72, 66, 80, 74, 88, 83, 95].map((h) => `<i style="height:${h}%"></i>`).join('')}</div>
        <div class="erp-mods">${['Sales', 'Inventory', 'Accounts', 'HR & Payroll', 'Purchase', 'POS', 'CRM', 'Reports'].map((m) => `<span>${m}</span>`).join('')}</div>
        <div class="erp-note">Illustration</div>
      </div>
    </div>
    <div class="flowline"><div class="mini">One sale updates everything</div><div class="steps">${['Counter sale', 'Stock updated', 'Invoice issued', 'Accounts posted', 'Owner dashboard'].map((s) => `<span>${s}</span>`).join('<em></em>')}</div></div>`, 7),
  // 8 Vision AI
  pg('dark product', `
    ${head('Our products', 'Q Baccarat Vision AI', 'An end-to-end computer-vision system for live baccarat tables.')}
    <div class="prod">
      <div class="pcopy">
        <p>Cameras watch the live table, our models detect every card the moment it is dealt, and the system reads the result in milliseconds, with no manual entry. It grew out of our founder’s research and is now delivered to companies as a complete product.</p>
        ${list(['Real-time card detection from live video', 'Automatic result reading in milliseconds', 'Works with existing table cameras', 'Results and road history to your platform by API', 'Audit log of every hand', 'Installation, tuning and support by our team'])}
        <div class="price"><span>Delivery</span><b>Complete product, licensed per company</b></div>
      </div>
      <div class="vision">
        <div class="felt">
          <div class="side"><span>Player</span><div class="cards">${['9♠', 'K♥'].map((c) => `<div class="card">${c}<i></i></div>`).join('')}</div></div>
          <div class="side"><span>Banker</span><div class="cards">${['4♦', '3♣'].map((c) => `<div class="card red2">${c}<i></i></div>`).join('')}</div></div>
          <div class="scan"></div>
        </div>
        <div class="vres"><span>Result</span><b>Player 9 · Banker 7</b><em>Player wins · read in 38 ms</em></div>
        <div class="erp-note">Illustration</div>
      </div>
    </div>
    <div class="flowline"><div class="mini">How it works</div><div class="steps dk">${['Table camera', 'Card detection', 'Result in milliseconds', 'Your platform via API'].map((s) => `<span>${s}</span>`).join('<em></em>')}</div></div>
    <div class="vstats">${[['Real time', 'Every card read as it is dealt'], ['End to end', 'Cameras, models, software and support'], ['Multi-company', 'Delivered to several operators']].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`, 8),
  // 9 work
  pg('light', `
    ${head('Selected work', 'Products we have built, end to end.', 'Online stores, marketplaces, pharmacies, education platforms and booking systems: fully working products, designed for speed, for mobile and for turning visitors into customers.')}
    <div class="work">${WORK.map(([f, t, d, c]) => `
      <div class="wcard"><div class="frame"><div class="bar"><i></i><i></i><i></i></div><div class="img" style="background-image:url(${shot(f)})"></div></div>
      <div class="wmeta"><span class="cat">${c}</span><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div>
    <p class="note">Live versions of these builds can be opened at qonesolution.com/portfolio.</p>`, 9),
  // 10 how we work
  pg('light', `
    ${head('How we work', 'A clear plan, then steady delivery.', 'Every project follows the same six steps, with a written scope and a fixed quote before any work starts.')}
    <div class="process">${PROCESS.map(([t, d], i) => `<div class="step"><div class="sn">${String(i + 1).padStart(2, '0')}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
    <div class="why"><div class="mini">Why clients choose us</div><div class="wgrid">${WHY.map(([t, d]) => `<div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></div>`, 10),
  // 11 working together
  pg('light', `
    ${head('Working together', 'Three simple ways to start.')}
    <div class="models">
      ${[['Fixed-scope project', 'Websites, apps, AI agents and software with a written scope, a fixed price and a timeline. Includes 12 months of support.', ['Free consultation & written estimate', 'Milestone payments', 'Source code is yours']],
         ['Dedicated team', 'Your own AI engineers, developers and designers, working as an extension of your team, month by month.', ['Start within a week', 'Weekly demos & reports', 'Scale up or down any month']],
         ['Care & product plans', 'Monthly plans for hosting, security and support, and subscriptions to our own products such as Q ERP.', ['Monitoring & backups', 'Priority fixes', 'Continuous improvements']]].map(([t, d, b], i) => `
        <div class="model ${i === 1 ? 'hl' : ''}"><div class="mn">0${i + 1}</div><h3>${t}</h3><p>${d}</p>${list(b)}</div>`).join('')}
    </div>
    <div class="promise">
      <div class="mini">Our promise when you contact us</div>
      <div class="pgrid">${['Reply within one business day', 'Written scope & estimate', 'No commitment to talk', 'NDA on request'].map((p) => `<div>${ico('check')}${p}</div>`).join('')}</div>
    </div>
    <div class="who"><div class="mini">Industries we work with</div><p>Retail & e-commerce · Healthcare & pharmacy · Education · Logistics · Manufacturing · Hospitality & booking · Gaming technology · Service businesses</p></div>`, 11),
  // 12 back cover
  pg('dark back', `
    <div class="orbit small"><i></i><i></i></div>
    <div class="back-top">
      <div class="back-logo">${silver()}</div>
      <h2>Let’s build what’s next.</h2>
      <p class="lead">Tell us about your business. We reply within one business day with a plan, a price and the people who will build it.</p>
    </div>
    <div class="contacts">
      <div class="crow">${ico('phone')}<div><b>${CONTACT.seoul}</b><span>Seoul · WhatsApp</span></div></div>
      <div class="crow">${ico('phone')}<div><b>${CONTACT.dhaka}</b><span>Bangladesh · WhatsApp</span></div></div>
      <div class="crow">${ico('mail')}<div><b>${CONTACT.email}</b><span>Email</span></div></div>
      <div class="crow">${ico('globe')}<div><b>${CONTACT.web}</b><span>${CONTACT.facebook}</span></div></div>
    </div>
    <div class="back-foot">
      <div class="addr">${[['Seoul', 'South Korea'], ['Dhaka', 'Bangladesh'], ['Narayanganj', 'Bangladesh']].map(([c, k]) => `<div>${ico('pin')}<b>${c}</b><span>${k}</span></div>`).join('')}</div>
      <div class="qr"><img src="${b64(path.join(here, 'qr-web.png'), 'image/png')}"><span>Scan to visit</span></div>
    </div>
    <div class="edge"></div>`),
];

const css = (bleed) => `
@page { size: ${210 + 2 * bleed}mm ${297 + 2 * bleed}mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: Geist, sans-serif; color: #0a1430; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { position: relative; width: ${210 + 2 * bleed}mm; height: ${297 + 2 * bleed}mm; padding: ${bleed + 20}mm ${bleed + 18}mm ${bleed + 24}mm; overflow: hidden; page-break-after: always; }
.light { background: #fff; }
.dark { color: #fff; background: radial-gradient(80% 60% at 50% 30%, #173a86 0%, #0b1d4d 50%, #050b1f 100%); }
.i { width: 4.6mm; height: 4.6mm; flex: none; }
.folio { position: absolute; left: ${bleed + 18}mm; right: ${bleed + 18}mm; bottom: ${bleed + 11}mm; display: flex; justify-content: space-between; font-size: 7pt; letter-spacing: .08em; color: rgba(10,20,48,.4); border-top: .2mm solid rgba(10,20,48,.08); padding-top: 3mm; }
.dark .folio { color: rgba(255,255,255,.4); border-color: rgba(255,255,255,.1); }
.kicker { display: inline-flex; align-items: center; gap: 2.5mm; font-size: 8pt; font-weight: 500; letter-spacing: .22em; text-transform: uppercase; color: #1f5fe0; }
.kicker::before { content: ''; width: 8mm; height: .3mm; background: linear-gradient(90deg, #1f6bff, #22d3ee); }
.dark .kicker { color: #8fd8ff; }
h2 { margin-top: 5mm; font-size: 27pt; line-height: 1.1; font-weight: 600; letter-spacing: -.025em; max-width: 160mm; }
h3 { font-size: 11pt; font-weight: 600; letter-spacing: -.01em; }
.lead { margin-top: 5mm; font-size: 11.5pt; line-height: 1.55; color: rgba(10,20,48,.68); max-width: 150mm; font-weight: 400; }
.dark .lead { color: rgba(225,235,255,.72); }
p { font-size: 9.2pt; line-height: 1.6; color: rgba(10,20,48,.72); }
.dark p { color: rgba(225,235,255,.7); }
.mini { font-size: 7.4pt; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; color: #1f5fe0; margin-bottom: 3mm; }
.mini.lt, .dark .mini { color: #8fd8ff; }
.ticks { list-style: none; display: grid; gap: 1.8mm; margin-top: 3.5mm; }
.ticks li { display: flex; gap: 2mm; align-items: flex-start; font-size: 8.6pt; line-height: 1.4; color: rgba(10,20,48,.8); }
.ticks .i { width: 3.6mm; height: 3.6mm; color: #1f6bff; margin-top: .3mm; }
.dark .ticks li { color: rgba(235,242,255,.85); }
.dark .ticks .i { color: #5fd3ff; }
.note { margin-top: 6mm; font-size: 8pt; color: rgba(10,20,48,.45); }

/* cover */
.cover { padding: 0; }
.orbit { position: absolute; left: 50%; top: 41%; transform: translate(-50%, -50%); }
.orbit i { position: absolute; left: 50%; top: 50%; border-radius: 50%; border: .25mm solid rgba(200,220,255,.10); transform: translate(-50%, -50%); }
.orbit i:nth-child(1) { width: 78mm; height: 78mm; border-color: rgba(200,220,255,.14); }
.orbit i:nth-child(2) { width: 118mm; height: 118mm; }
.orbit i:nth-child(3) { width: 170mm; height: 170mm; border-color: rgba(200,220,255,.06); }
.cover-mid { position: absolute; left: 0; right: 0; top: 41%; transform: translateY(-28mm); display: flex; flex-direction: column; align-items: center; }
.cover-logo { width: 44mm; height: 44mm; filter: drop-shadow(0 0 9mm rgba(60,140,255,.38)); }
.cover-logo svg, .back-logo svg { width: 100%; height: 100%; display: block; }
.wordmark { margin-top: 30mm; font-size: 34pt; font-weight: 600; letter-spacing: -.025em; line-height: 1; }
.wordmark span { font-weight: 300; }
.rule { margin: 7mm 0 6mm; width: 14mm; height: .35mm; background: rgba(170,200,255,.55); }
.cover-tag { font-size: 12pt; letter-spacing: .04em; color: rgba(225,235,255,.72); }
.cover-foot { position: absolute; left: ${bleed + 18}mm; right: ${bleed + 18}mm; bottom: ${bleed + 18}mm; display: flex; justify-content: space-between; align-items: flex-end; border-top: .25mm solid rgba(255,255,255,.14); padding-top: 6mm; }
.cover-foot b { display: block; font-size: 11pt; font-weight: 500; letter-spacing: .02em; }
.cover-foot span { font-size: 9pt; color: rgba(225,235,255,.55); letter-spacing: .1em; }
.cover-foot .cities { font-size: 9pt; letter-spacing: .16em; color: rgba(225,235,255,.6); text-transform: uppercase; }

/* welcome */
.two { display: grid; grid-template-columns: 1.05fr 1fr; gap: 10mm; margin-top: 11mm; }
.story p + p { margin-top: 3.5mm; }
.mv { display: grid; gap: 5mm; margin-top: 8mm; padding-top: 6mm; border-top: .25mm solid rgba(10,20,48,.08); }
.letter { border-radius: 4mm; padding: 9mm 8mm; color: #fff; background: radial-gradient(90% 80% at 30% 20%, #173a86, #0b1d4d 60%, #050b1f); }
.letter p { color: rgba(225,235,255,.75); }
.letter .quote { font-size: 12.5pt; line-height: 1.45; color: #fff; font-weight: 400; margin-bottom: 4mm; letter-spacing: -.005em; }
.sign { margin-top: 7mm; padding-top: 5mm; border-top: .25mm solid rgba(255,255,255,.15); }
.sign b { display: block; font-size: 11pt; font-weight: 600; }
.sign span { font-size: 8.4pt; color: rgba(225,235,255,.6); }
.values { position: absolute; left: ${bleed + 18}mm; right: ${bleed + 18}mm; bottom: ${bleed + 26}mm; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; }
.values > div { padding-top: 4mm; border-top: .5mm solid #1f6bff; }
.values .vn { font-size: 8pt; color: #1f6bff; font-weight: 600; letter-spacing: .1em; }
.values b { display: block; margin: 1.5mm 0 1mm; font-size: 10.5pt; font-weight: 600; }
.values p { font-size: 8.6pt; }

/* glance */
.stats { display: grid; grid-template-columns: repeat(4, 1fr); margin-top: 13mm; border-top: .25mm solid rgba(255,255,255,.14); border-bottom: .25mm solid rgba(255,255,255,.14); }
.stats > div { padding: 8mm 0 7mm; }
.stats > div + div { padding-left: 6mm; border-left: .25mm solid rgba(255,255,255,.1); }
.stats b { display: block; font-size: 32pt; font-weight: 600; letter-spacing: -.03em; line-height: 1;
  background: linear-gradient(180deg, #fff, #9fc4ff); -webkit-background-clip: text; color: transparent; }
.stats span { display: block; margin-top: 2.5mm; font-size: 8.6pt; color: rgba(225,235,255,.65); }
.offices { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 7mm; margin-top: 13mm; }
.offices::before { content: ''; position: absolute; left: 1.4mm; right: 30%; top: 1.4mm; height: .3mm; background: linear-gradient(90deg, rgba(143,216,255,.7), rgba(143,216,255,.15)); }
.office .dot { position: relative; width: 3mm; height: 3mm; border-radius: 50%; background: #fff; box-shadow: 0 0 0 1.2mm rgba(143,216,255,.18), 0 0 4mm rgba(143,216,255,.9); }
.office .role { margin-top: 6mm; font-size: 7.4pt; letter-spacing: .2em; text-transform: uppercase; color: #8fd8ff; font-weight: 600; }
.office h3 { margin-top: 2mm; font-size: 17pt; font-weight: 600; letter-spacing: -.02em; }
.office .ctry { font-size: 9pt; color: rgba(225,235,255,.55); margin-bottom: 3mm; }
.office p { font-size: 8.8pt; }
.countries { position: absolute; left: ${bleed + 18}mm; right: ${bleed + 18}mm; bottom: ${bleed + 26}mm; }
.clist { display: flex; flex-wrap: wrap; gap: 2.2mm; }
.clist span { font-size: 8.4pt; padding: 1.6mm 3.4mm; border-radius: 99px; border: .25mm solid rgba(200,220,255,.22); color: rgba(235,242,255,.85); }

/* what we do */
.groups { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; margin-top: 12mm; }
.grp { border-radius: 4mm; padding: 7mm 6mm; background: linear-gradient(180deg, #f4f7fd, #fff); border: .25mm solid #e3e9f5; }
.gnum { font-size: 8pt; font-weight: 600; color: #1f6bff; letter-spacing: .1em; }
.grp h3 { margin: 2mm 0 5mm; font-size: 14pt; }
.grp ul { list-style: none; display: grid; gap: 3.6mm; }
.grp li { display: flex; gap: 2.6mm; align-items: center; font-size: 9.2pt; font-weight: 500; color: #14203f; }
.grp li .i { color: #1f6bff; }
.band { position: absolute; left: ${bleed + 18}mm; right: ${bleed + 18}mm; bottom: ${bleed + 26}mm; display: grid; grid-template-columns: repeat(3, 1fr); border-radius: 4mm; overflow: hidden; color: #fff;
  background: linear-gradient(115deg, #0b1d4d, #0f3bc4 55%, #1f6bff 80%, #22c6ee); }
.band > div { padding: 7mm 6mm; }
.band > div + div { border-left: .25mm solid rgba(255,255,255,.15); }
.band b { display: block; font-size: 11pt; font-weight: 600; }
.band span { display: block; margin-top: 1.5mm; font-size: 8.4pt; color: rgba(235,242,255,.75); }

.goals { margin-top: 10mm; }
.glist { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0 10mm; }
.glist > div { padding: 3.4mm 0; border-top: .25mm solid #e5ebf6; }
.glist b { display: block; font-size: 10pt; font-weight: 600; }
.glist span { font-size: 8.6pt; color: rgba(10,20,48,.6); }

/* services */
.sgroup { margin-top: 8mm; }
.scards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5mm; }
.scards.four { grid-template-columns: repeat(2, 1fr); }
.scard { border-radius: 4mm; padding: 5mm 5.5mm; border: .25mm solid #e3e9f5; background: #fff; }
.ib { width: 9mm; height: 9mm; border-radius: 2.6mm; display: grid; place-items: center; color: #fff; background: linear-gradient(135deg, #0f3bc4, #1f8bff); margin-bottom: 3mm; }
.scard h3 { margin-bottom: 1.8mm; }
.scard p { font-size: 8.8pt; }
.tech { margin-top: 10mm; }
.trow { display: grid; grid-template-columns: 38mm 1fr; padding: 2.6mm 0; border-top: .25mm solid #e8edf6; font-size: 9pt; }
.trow b { font-weight: 600; }
.trow span { color: rgba(10,20,48,.7); }

/* products */
.product h2 { font-size: 34pt; }
.prod { display: grid; grid-template-columns: 1fr 1fr; gap: 10mm; margin-top: 10mm; align-items: start; }
.price { margin-top: 7mm; padding: 4mm 5mm; border-radius: 3mm; background: #f2f6fd; border: .25mm solid #e1e8f5; }
.dark .price { background: rgba(255,255,255,.06); border-color: rgba(255,255,255,.12); }
.price span { display: block; font-size: 7.4pt; letter-spacing: .18em; text-transform: uppercase; color: #1f5fe0; font-weight: 600; }
.dark .price span { color: #8fd8ff; }
.price b { display: block; margin-top: 1mm; font-size: 11pt; font-weight: 600; }
.erp { position: relative; border-radius: 4mm; padding: 5mm; color: #fff; background: radial-gradient(100% 90% at 30% 10%, #173a86, #0b1d4d 60%, #050b1f); box-shadow: 0 6mm 14mm -6mm rgba(10,30,90,.45); }
.erp-top { display: flex; align-items: center; gap: 1.3mm; font-size: 7.6pt; color: rgba(225,235,255,.7); }
.erp-top span { width: 1.8mm; height: 1.8mm; border-radius: 50%; background: rgba(255,255,255,.25); }
.erp-top b { margin-left: 2mm; font-weight: 500; }
.erp-kpis { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm; margin-top: 4mm; }
.erp-kpis div { padding: 3mm; border-radius: 2.2mm; background: rgba(255,255,255,.07); }
.erp-kpis span { display: block; font-size: 6.8pt; color: rgba(225,235,255,.6); }
.erp-kpis b { font-size: 12pt; font-weight: 600; }
.erp-chart { display: flex; align-items: flex-end; gap: 1.6mm; height: 26mm; margin-top: 4mm; padding: 3mm; border-radius: 2.2mm; background: rgba(255,255,255,.05); }
.erp-chart i { flex: 1; border-radius: .8mm .8mm 0 0; background: linear-gradient(180deg, #5fd3ff, #1f6bff); }
.erp-mods { display: flex; flex-wrap: wrap; gap: 1.5mm; margin-top: 4mm; }
.erp-mods span { font-size: 7pt; padding: 1.1mm 2.4mm; border-radius: 99px; background: rgba(255,255,255,.1); }
.erp-note { position: absolute; right: 4mm; bottom: -5mm; font-size: 6.6pt; color: rgba(10,20,48,.35); letter-spacing: .1em; text-transform: uppercase; }
.dark .erp-note { color: rgba(255,255,255,.35); }
.flowline { position: absolute; left: ${bleed + 18}mm; right: ${bleed + 18}mm; bottom: ${bleed + 26}mm; }
.steps { display: flex; align-items: center; gap: 2mm; }
.steps span { flex: none; font-size: 8.6pt; font-weight: 500; padding: 2.4mm 3.6mm; border-radius: 99px; background: #f2f6fd; border: .25mm solid #dfe7f5; }
.steps em { flex: 1; height: .3mm; background: linear-gradient(90deg, #1f6bff, #22d3ee); }
.vision { position: relative; }
.steps.dk span { background: rgba(255,255,255,.07); border-color: rgba(255,255,255,.16); color: #fff; }
.vstats { position: absolute; left: ${bleed + 18}mm; right: ${bleed + 18}mm; bottom: ${bleed + 50}mm; display: grid; grid-template-columns: repeat(3, 1fr); border-top: .25mm solid rgba(255,255,255,.14); }
.vstats > div { padding: 6mm 0; }
.vstats > div + div { padding-left: 6mm; border-left: .25mm solid rgba(255,255,255,.1); }
.vstats b { display: block; font-size: 17pt; font-weight: 600; letter-spacing: -.02em; background: linear-gradient(180deg, #fff, #9fc4ff); -webkit-background-clip: text; color: transparent; }
.vstats span { display: block; margin-top: 1.5mm; font-size: 8.6pt; color: rgba(225,235,255,.65); }
.felt { position: relative; overflow: hidden; display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; padding: 9mm 6mm; border-radius: 4mm; background: radial-gradient(90% 80% at 50% 40%, #0f6b4f, #08402f 70%, #052a20); border: .25mm solid rgba(255,255,255,.12); }
.side span { display: block; text-align: center; font-size: 7.4pt; letter-spacing: .2em; text-transform: uppercase; color: rgba(255,255,255,.75); margin-bottom: 3mm; }
.cards { display: flex; justify-content: center; gap: 2mm; }
.card { position: relative; width: 15mm; height: 21mm; border-radius: 1.6mm; background: #fff; color: #0a1430; font-size: 12pt; font-weight: 600; padding: 1.6mm 2mm; }
.card.red2 { color: #c81e3a; }
.card i { position: absolute; inset: -1.4mm; border: .35mm solid #22d3ee; border-radius: 2.4mm; box-shadow: 0 0 3mm rgba(34,211,238,.6); }
.scan { position: absolute; left: 0; right: 0; top: 58%; height: .4mm; background: linear-gradient(90deg, transparent, #5fe9ff, transparent); box-shadow: 0 0 3mm #5fe9ff; }
.vres { margin-top: 4mm; padding: 4mm 5mm; border-radius: 3mm; background: rgba(255,255,255,.06); border: .25mm solid rgba(255,255,255,.12); }
.vres span { display: block; font-size: 7.2pt; letter-spacing: .18em; text-transform: uppercase; color: #8fd8ff; font-weight: 600; }
.vres b { display: block; margin-top: 1mm; font-size: 13pt; font-weight: 600; }
.vres em { font-style: normal; font-size: 8.4pt; color: rgba(225,235,255,.65); }

/* work */
.work { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7mm 5mm; margin-top: 10mm; }
.frame { border-radius: 2.6mm; overflow: hidden; border: .25mm solid #dfe6f2; box-shadow: 0 4mm 10mm -5mm rgba(10,30,90,.3); background: #fff; }
.bar { display: flex; gap: 1mm; padding: 1.6mm 2mm; background: #f1f4fa; border-bottom: .25mm solid #e3e8f2; }
.bar i { width: 1.4mm; height: 1.4mm; border-radius: 50%; background: #c9d3e6; }
.img { height: 50mm; background-size: 100% auto; background-position: top center; background-repeat: no-repeat; }
.wmeta { margin-top: 3.4mm; }
.cat { font-size: 7pt; letter-spacing: .18em; text-transform: uppercase; color: #1f5fe0; font-weight: 600; }
.wmeta h3 { margin-top: 1mm; }
.wmeta p { font-size: 8.4pt; line-height: 1.45; }

/* process */
.process { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5mm; margin-top: 11mm; }
.step { position: relative; padding: 6mm; border-radius: 4mm; background: #f5f8fd; border: .25mm solid #e5ebf6; }
.sn { font-size: 20pt; font-weight: 600; letter-spacing: -.02em; background: linear-gradient(180deg, #1f6bff, #22c6ee); -webkit-background-clip: text; color: transparent; margin-bottom: 2mm; }
.step p { font-size: 8.8pt; margin-top: 1.2mm; }
.why { margin-top: 12mm; }
.wgrid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0 10mm; }
.wgrid > div { padding: 4.5mm 0; border-top: .25mm solid #e5ebf6; }
.wgrid p { font-size: 8.8pt; margin-top: 1.2mm; }

/* working together */
.models { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5mm; margin-top: 11mm; }
.model { padding: 7mm 6mm; border-radius: 4mm; border: .25mm solid #e3e9f5; }
.model.hl { color: #fff; border-color: transparent; background: radial-gradient(100% 90% at 30% 10%, #173a86, #0b1d4d 60%, #050b1f); }
.model.hl p, .model.hl .ticks li { color: rgba(225,235,255,.78); }
.model.hl .ticks .i { color: #5fd3ff; }
.mn { font-size: 8pt; font-weight: 600; color: #1f6bff; letter-spacing: .1em; }
.model.hl .mn { color: #8fd8ff; }
.model h3 { margin: 2mm 0 2.4mm; font-size: 13pt; }
.model p { font-size: 8.8pt; }
.promise { margin-top: 12mm; }
.pgrid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 3mm; }
.pgrid div { display: flex; gap: 2.4mm; align-items: center; font-size: 9.6pt; font-weight: 500; padding: 3.6mm 4mm; border-radius: 3mm; background: #f4f7fd; }
.pgrid .i { width: 4mm; height: 4mm; color: #1f6bff; }
.who { margin-top: 11mm; }
.who p { font-size: 10pt; line-height: 1.7; color: #14203f; }

/* back cover */
.back { display: flex; flex-direction: column; }
.orbit.small { top: 26%; }
.orbit.small i:nth-child(1) { width: 60mm; height: 60mm; }
.orbit.small i:nth-child(2) { width: 100mm; height: 100mm; }
.back-top { text-align: center; display: flex; flex-direction: column; align-items: center; margin-top: 18mm; }
.back-logo { width: 26mm; height: 26mm; filter: drop-shadow(0 0 6mm rgba(60,140,255,.4)); }
.back-top h2 { margin-top: 26mm; font-size: 32pt; }
.back-top .lead { margin: 5mm auto 0; text-align: center; max-width: 130mm; }
.contacts { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; margin-top: 16mm; }
.crow { display: flex; gap: 3.6mm; align-items: center; padding: 5mm 5.5mm; border-radius: 3.5mm; background: rgba(255,255,255,.06); border: .25mm solid rgba(255,255,255,.12); }
.crow .i { width: 6mm; height: 6mm; color: #5fd3ff; }
.crow b { display: block; font-size: 11.5pt; font-weight: 600; }
.crow span { font-size: 8.4pt; color: rgba(225,235,255,.6); }
.back-foot { margin-top: auto; margin-bottom: 8mm; display: flex; justify-content: space-between; align-items: flex-end; }
.addr { display: flex; gap: 9mm; }
.addr div { display: flex; flex-direction: column; gap: .6mm; }
.addr .i { width: 4.6mm; height: 4.6mm; color: #8fd8ff; margin-bottom: 1.5mm; }
.addr b { font-size: 11pt; font-weight: 600; }
.addr span { font-size: 8.4pt; color: rgba(225,235,255,.55); }
.qr { text-align: center; }
.qr img { display: block; width: 24mm; height: 24mm; padding: 1.4mm; border-radius: 2.4mm; background: #fff; image-rendering: pixelated; }
.qr span { display: block; margin-top: 2mm; font-size: 7.4pt; letter-spacing: .16em; text-transform: uppercase; color: rgba(225,235,255,.6); }
.edge { position: absolute; left: 0; right: 0; bottom: 0; height: ${bleed + 5}mm; background: linear-gradient(90deg, #0f3bc4, #1f6bff 55%, #22d3ee); }
`;

const html = (bleed) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>${css(bleed)}</style></head><body>${pages.join('\n')}</body></html>`;

mkdirSync(path.join(here, 'pages'), { recursive: true });
const chrome = process.env.CHROME || '/usr/bin/google-chrome';
const br = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox'] });
const p = await br.newPage();
p.setDefaultTimeout(300000);
for (const [bleed, file] of [[3, 'q1-prospectus-print.pdf'], [0, 'q1-prospectus.pdf']]) {
  writeFileSync(path.join(here, 'prospectus.html'), html(bleed));
  await p.goto('file://' + path.join(here, 'prospectus.html'), { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(here, file), width: `${210 + 2 * bleed}mm`, height: `${297 + 2 * bleed}mm`, printBackground: true });
}
// page previews (trimmed version), 1240 px wide
await p.setViewport({ width: 800, height: 1200, deviceScaleFactor: 1240 / 793.7 });
const els = await p.$$('.page');
for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: path.join(here, 'pages', `page-${String(i + 1).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 88 });
await br.close();
console.log(`wrote q1-prospectus-print.pdf, q1-prospectus.pdf and ${els.length} page previews`);
