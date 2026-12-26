// Portfolio: before/after results from the case studies, a redesign (drag slider) and a speed rebuild (loading race).
import { Link } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';
import { useContent, visible } from '../lib/content.jsx';
import { CaseVisual } from './casevisual.jsx';
import { SpeedRace } from './speed.jsx';
import { Button, Container, SectionHead, Title } from './ui.jsx';

function Metrics({ results = [] }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {results.slice(0, 3).map((r) => (
        <div key={r.label} className="rounded-2xl bg-card p-3 ring-1 ring-line sm:p-4">
          <div className="text-[11px] leading-snug text-muted sm:text-[12px]">{r.label}</div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
            {r.before && <span className="font-mono text-xs text-muted sm:text-sm line-through decoration-red-400/60">{r.before}</span>}
            <span className="text-lg font-semibold text-ink sm:text-2xl">{r.after || r.value}</span>
          </div>
          {r.badge && <span className="mt-2 inline-block rounded-full bg-emerald-500/12 px-2 py-0.5 font-mono text-[11px] font-semibold sm:text-xs text-emerald-600 dark:text-emerald-400">{r.badge}</span>}
        </div>
      ))}
    </div>
  );
}

function Story({ cs, kind, children }) {
  const client = (cs.client || '').split('(')[0].trim();
  return (
    <div className="grid items-center gap-8 rounded-[32px] bg-paper p-5 ring-1 ring-line sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12 lg:p-10">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-tint px-3 py-1 text-sm font-medium text-primary"><Icon name={kind === 'speed' ? 'zap' : 'redesign'} className="size-4" />{cs.type}</span>
        <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-balance sm:text-3xl"><Title text={cs.title} /></h3>
        {client && <div className="mt-2 text-sm text-muted">{client}</div>}
        {cs.intro && <p className="mt-4 line-clamp-3 text-muted">{cs.intro}</p>}
        <div className="mt-6"><Metrics results={cs.results} /></div>
        <Link to={`/case-study/${cs.id}`} className="mt-6 inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">Read the full case study<Icon name="arrow" className="size-4" /></Link>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Two flagship results: a redesign and a speed rebuild. Hidden when the case studies have neither. */
export function ResultsShowcase({ className = 'bg-paper' }) {
  const { content } = useContent();
  const cases = visible(content.caseStudies || []);
  const redesign = cases.find((c) => c.compare?.beforeMock || c.compare?.beforeImage);
  const speed = cases.find((c) => c.speed?.beforeTime);
  if (!redesign && !speed) return null;
  return (
    <section className={`py-20 ${className}`}>
      <Container>
        <SectionHead center eyebrow="Redesign & speed results" title="Before and after, *in real numbers*" subtitle="Two projects, side by side with how they started. Drag the slider to see the redesign, and watch the same page load before and after our speed work." />
        <div className="mt-12 space-y-8">
          {redesign && <Story cs={redesign} kind="redesign"><CaseVisual cs={redesign} /></Story>}
          {speed && <Story cs={speed} kind="speed"><SpeedRace speed={speed.speed} /></Story>}
        </div>
        <div className="mt-10 text-center"><Button to="/case-studies" variant="white" icon="arrow">All case studies</Button></div>
      </Container>
    </section>
  );
}
