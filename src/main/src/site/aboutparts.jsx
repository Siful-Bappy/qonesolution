// About page sections: "Where we work" (Bangladesh + the world, on a large map) and real before / after makeovers.
// Texts, places, countries and screenshots come from content.about.reach and content.about.makeovers (dashboard → About).
import { memo, useEffect, useMemo, useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { useContent, visible } from '../lib/content.jsx';
import { PLACES, mapDots, proj } from './brandfilm.jsx';
import { CompareSlider } from './compare.jsx';
import { Button, Container, Reveal, SectionHead, Title } from './ui.jsx';

/* ---------------------------------------------------------------- countries */
const REGION = {
  Europe: ['united kingdom', 'germany', 'sweden', 'netherlands', 'france', 'italy', 'spain', 'ireland', 'norway', 'denmark', 'switzerland', 'poland'],
  'North America': ['united states', 'canada', 'mexico'],
  'Middle East': ['united arab emirates', 'saudi arabia', 'qatar', 'kuwait', 'oman', 'bahrain', 'turkey', 'egypt'],
  'Asia-Pacific': ['malaysia', 'singapore', 'thailand', 'japan', 'australia', 'new zealand', 'india', 'indonesia', 'vietnam', 'philippines', 'china', 'hong kong', 'south korea', 'sri lanka', 'nepal', 'maldives', 'pakistan'],
};
const CODE = {
  'united kingdom': 'GB', germany: 'DE', sweden: 'SE', netherlands: 'NL', france: 'FR', italy: 'IT', spain: 'ES', ireland: 'IE', norway: 'NO', denmark: 'DK', switzerland: 'CH', poland: 'PL',
  'united states': 'US', canada: 'CA', mexico: 'MX', 'united arab emirates': 'AE', 'saudi arabia': 'SA', qatar: 'QA', kuwait: 'KW', oman: 'OM', bahrain: 'BH', turkey: 'TR', egypt: 'EG',
  malaysia: 'MY', singapore: 'SG', thailand: 'TH', japan: 'JP', australia: 'AU', 'new zealand': 'NZ', india: 'IN', indonesia: 'ID', vietnam: 'VN', philippines: 'PH', china: 'CN',
  'hong kong': 'HK', 'south korea': 'KR', 'sri lanka': 'LK', nepal: 'NP', maldives: 'MV', pakistan: 'PK', bangladesh: 'BD',
};
const regionOf = (name) => Object.keys(REGION).find((r) => REGION[r].includes(name.toLowerCase())) || 'Other';

/* ---------------------------------------------------------------- map */
const VB = { x: 40, y: 96, w: 1200, h: 500 };
const Dots = memo(function Dots() {
  return <g>{mapDots().map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.3" fill="#6d8fd6" opacity=".38" />)}</g>;
});

function ReachMap({ countries, offices }) {
  const home = proj(...PLACES.dhaka);
  const pins = countries.map((c) => ({ name: c, p: PLACES[c.toLowerCase()] })).filter((c) => c.p);
  const officePins = offices.map((o) => ({ name: o, p: PLACES[o.toLowerCase()] })).filter((o) => o.p);
  return (
    <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="h-full w-full" role="img" aria-label={`World map: our offices and the ${pins.length} countries we work with`}>
      <defs>
        <linearGradient id="rc-arc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#22d3ee" /><stop offset="1" stopColor="#3b82ff" /></linearGradient>
        <radialGradient id="rc-home"><stop offset="0" stopColor="#fbbf24" stopOpacity=".55" /><stop offset="1" stopColor="#fbbf24" stopOpacity="0" /></radialGradient>
      </defs>
      <Dots />
      <circle cx={home[0]} cy={home[1]} r="70" fill="url(#rc-home)" />
      {pins.map((c, i) => {
        const [x2, y2] = proj(...c.p);
        const [x1, y1] = home;
        const mx = (x1 + x2) / 2; const my = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.26 - 26;
        return (
          <g key={c.name}>
            <path d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke="url(#rc-arc)" strokeWidth="1.6" strokeLinecap="round" className="reach-arc" style={{ animationDelay: `${i * 0.18}s` }} pathLength="1" />
            <circle cx={x2} cy={y2} r="4" fill="#fff" />
            <circle cx={x2} cy={y2} r="11" fill="none" stroke="#22d3ee" strokeOpacity=".45" className="reach-ping" style={{ animationDelay: `${(i % 6) * 0.4}s` }} />
          </g>
        );
      })}
      {officePins.map((o) => {
        const [x2, y2] = proj(...o.p); const [x1, y1] = home;
        if (Math.abs(x2 - x1) < 30) return null;
        const mx = (x1 + x2) / 2; const my = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.35 - 20;
        return <path key={`arc-${o.name}`} d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="6 6" />;
      })}
      {officePins.map((o, i) => {
        const [x, y] = proj(...o.p);
        const dup = officePins.slice(0, i).some((q) => { const [qx, qy] = proj(...q.p); return Math.hypot(qx - x, qy - y) < 30; });
        return (
          <g key={o.name}>
            {!dup && <g><rect x={x + 14} y={y - 30} width={o.name.length * 9.5 + 22} height="26" rx="13" fill="#fbbf24" /><text x={x + 25} y={y - 12.5} fontSize="14" fontWeight="700" fill="#071026" fontFamily="system-ui, sans-serif">{o.name}</text></g>}
            <circle cx={x} cy={y} r="16" fill="none" stroke="#fbbf24" strokeWidth="2" className="reach-ping" style={{ animationDelay: `${i * 0.5}s` }} />
            <circle cx={x} cy={y} r="6.5" fill="#fbbf24" stroke="#071026" strokeWidth="2" />
          </g>
        );
      })}
    </svg>
  );
}

function LocalTime({ tz, dark }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(id); }, []);
  if (!tz) return null;
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(now);
  return <span className={`text-right font-mono text-sm ${dark ? 'text-white/60' : 'text-muted'}`}><span className={`block text-2xl font-semibold ${dark ? 'text-white' : 'text-ink'}`}>{time}</span>local time</span>;
}

/* ---------------------------------------------------------------- Where we work */
export function Reach() {
  const { content } = useContent();
  const r = content.about?.reach || {};
  const s = content.settings || {};
  if (r.enabled === false) return null;
  const countries = (r.countries?.length ? r.countries : content.film?.countries) || [];
  const offices = (s.offices || []).map((o) => ({ name: o.name || '', city: (o.address || o.name || '').split(',')[0].trim(), bd: /bangladesh|dhaka|narayanganj|chatt?ogram|sylhet|khulna|rajshahi/i.test(`${o.name} ${o.address}`) }));
  const officeCities = [...new Set(offices.map((o) => o.city).filter(Boolean))];
  const mapOffices = officeCities;
  const groups = useMemo(() => {
    const g = {};
    countries.forEach((c) => { const k = regionOf(c); (g[k] = g[k] || []).push(c); });
    return Object.entries(g);
  }, [countries]);
  const sites = useMemo(() => {
    const byCountry = {};
    (s.offices || []).forEach((o) => {
      const country = ((o.address || '').split(',').pop() || '').trim() || 'Bangladesh';
      (byCountry[country] = byCountry[country] || []).push(o);
    });
    return Object.entries(byCountry).map(([country, list], i) => {
      const kr = /korea/i.test(country);
      return {
        country, offices: list, phone: list[0]?.phone, code: CODE[country.toLowerCase()] || country.slice(0, 2).toUpperCase(),
        tz: kr ? 'Asia/Seoul' : /bangladesh/i.test(country) ? 'Asia/Dhaka' : undefined,
        role: i === 0 ? 'Headquarters' : 'Regional office',
        text: kr ? (r.krText || 'Our office in Seoul works face to face with clients in Korea and East Asia, with the build team in Dhaka behind it.') : (r.bdText || 'Our headquarters and main delivery team: design, development, AI and support under one roof.'),
      };
    });
  }, [s.offices, r.bdText, r.krText]);
  const stats = [
    { value: `${countries.length}+`, label: 'countries with clients' },
    { value: String(offices.length || 3), label: offices.length === 1 ? 'office' : 'offices' },
    ...((s.stats || []).filter((x) => /project/i.test(x.label)).slice(0, 1)),
  ];
  return (
    <section className="relative overflow-hidden bg-paper py-24">
      <Container>
        <SectionHead center eyebrow={r.eyebrow || 'Where we work'} title={r.title || 'From Bangladesh *to the world*'} subtitle={r.text} />
        <Reveal className="relative overflow-hidden rounded-[36px] bg-[#071026] text-white shadow-[0_40px_90px_-40px_rgba(7,16,38,.7)] ring-1 ring-white/10">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_68%_45%,rgba(31,107,255,.28),transparent_70%)]" />
          <div className="relative aspect-[12/5] min-h-[260px] w-full"><ReachMap countries={countries} offices={mapOffices} /></div>
          <div className="relative grid gap-4 border-t border-white/10 p-6 sm:grid-cols-3 sm:p-8">
            {stats.map((x) => (
              <div key={x.label} className="flex items-baseline gap-3">
                <span className="text-4xl font-semibold tracking-tight sm:text-5xl">{x.value}</span>
                <span className="text-sm leading-tight text-white/60">{x.label}</span>
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute left-6 top-6 flex flex-wrap gap-2 sm:left-8 sm:top-8">
            <span className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium ring-1 ring-white/15 backdrop-blur"><span className="size-2 rounded-full bg-amber-400" />Our offices</span>
            <span className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium ring-1 ring-white/15 backdrop-blur"><span className="size-2 rounded-full bg-white" />Client countries</span>
          </div>
        </Reveal>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {sites.map((o, i) => (
            <Reveal key={o.country} className={`relative overflow-hidden rounded-[32px] p-8 ring-1 ${i === 0 ? 'bg-night text-white ring-white/10' : 'bg-card ring-line'}`}>
              {i === 0 && <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/35 blur-3xl" />}
              <div className="relative flex items-start justify-between gap-4">
                <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ring-1 ${i === 0 ? 'bg-white/10 ring-white/15' : 'bg-tint text-primary ring-primary/10'}`}><span className="font-mono">{o.code}</span>{o.role}</span>
                <LocalTime tz={o.tz} dark={i === 0} />
              </div>
              <h3 className="relative mt-8 text-4xl font-semibold tracking-tight">{o.country}</h3>
              <p className={`relative mt-3 max-w-md ${i === 0 ? 'text-white/70' : 'text-muted'}`}>{o.text}</p>
              <div className="relative mt-6 flex flex-wrap gap-2">
                {o.offices.map((x) => <span key={x.name} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ring-1 ${i === 0 ? 'bg-white/10 ring-white/15' : 'bg-paper ring-line'}`}><Icon name="pin" className="size-3.5" />{x.name}</span>)}
              </div>
              {o.phone && <a href={`tel:${o.phone.replace(/[^+\d]/g, '')}`} className={`relative mt-6 inline-flex items-center gap-2 text-sm font-semibold ${i === 0 ? 'text-sky-300' : 'text-primary'}`}><Icon name="phone" className="size-4" />{o.phone}</a>}
            </Reveal>
          ))}
        </div>

        {countries.length > 0 && (
          <Reveal className="mt-6 rounded-[32px] bg-card p-6 ring-1 ring-line sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="text-2xl font-semibold tracking-tight"><Title text={r.worldTitle || `Clients in *${countries.length} countries*`} /></h3>
              <span className="text-sm text-muted">{groups.map(([g]) => g).join(' · ')}</span>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {countries.map((c) => (
                <span key={c} className="flex items-center gap-2 rounded-full bg-paper py-1.5 pl-1.5 pr-3.5 text-sm font-medium ring-1 ring-line">
                  <span className="grid h-6 w-8 place-items-center rounded-full bg-night font-mono text-[10px] font-bold text-white">{CODE[c.toLowerCase()] || c.slice(0, 2).toUpperCase()}</span>{c}
                </span>
              ))}
            </div>
          </Reveal>
        )}
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- Before / after */
export function Makeovers() {
  const { content } = useContent();
  const a = content.about || {};
  const list = visible(a.makeovers || []).filter((m) => m.before && m.after);
  const [i, setI] = useState(0);
  if (!list.length) return null;
  const m = list[Math.min(i, list.length - 1)];
  const points = (m.points || []).filter(Boolean);
  return (
    <section className="bg-card py-24">
      <Container>
        <SectionHead eyebrow={a.makeoverEyebrow || 'Before & after'} title={a.makeoverTitle || 'Same business, *a new first impression*'} subtitle={a.makeoverText} side />
        {list.length > 1 && (
          <div className="no-scrollbar -mx-5 mb-6 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            {list.map((x, j) => (
              <button key={x.id || j} type="button" onClick={() => setI(j)} className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${j === i ? 'bg-night text-white' : 'bg-paper ring-1 ring-line hover:ring-ink/20'}`}>
                {x.industry && <span className={`text-xs font-medium ${j === i ? 'text-white/60' : 'text-muted'}`}>{x.industry}</span>}{x.title}
              </button>
            ))}
          </div>
        )}
        <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
          <Reveal key={m.id || i}>
            <CompareSlider compare={{ beforeImage: m.before, afterImage: m.after, url: m.url, beforeLabel: 'Before', afterLabel: 'After' }} />
            <p className="mt-3 flex items-center gap-2 text-sm text-muted"><Icon name="chevronLeft" className="size-4" />Drag the handle to compare<Icon name="chevronRight" className="size-4" /></p>
          </Reveal>
          <div className="rounded-[28px] bg-paper p-7 ring-1 ring-line">
            {m.industry && <div className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">{m.industry}</div>}
            <h3 className="mt-2 text-2xl font-semibold tracking-tight">{m.title}</h3>
            {m.text && <p className="mt-3 text-muted">{m.text}</p>}
            {points.length > 0 && (
              <ul className="mt-5 space-y-3">
                {points.map((p) => <li key={p} className="flex items-start gap-3 text-[15px]"><span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-white"><Icon name="check" className="size-3" /></span>{p}</li>)}
              </ul>
            )}
            {m.link && <div className="mt-6"><Button to={m.link} variant="white" icon="arrow">See the new website</Button></div>}
          </div>
        </div>
      </Container>
    </section>
  );
}
