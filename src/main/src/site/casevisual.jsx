// Pictures for case study cards: before/after split, speed badge or a single screen.
import { Icon } from '../lib/icons.jsx';
import { BrowserFrame, Screen } from './mocks.jsx';
import { CompareSlider } from './compare.jsx';

/** Icon for a case study type label. */
export function typeIcon(type = '') {
  const t = type.toLowerCase();
  if (t.includes('speed') || t.includes('perform')) return 'zap';
  if (t.includes('redesign')) return 'redesign';
  if (t.includes('ai')) return 'bot';
  if (t.includes('platform') || t.includes('market')) return 'layers';
  if (t.includes('app')) return 'mobile';
  return 'briefcase';
}

export function TypeBadge({ type, className = '' }) {
  if (!type) return null;
  return <span className={`inline-flex items-center gap-1.5 rounded-full bg-night px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white ${className}`}><Icon name={typeIcon(type)} className="size-3.5" />{type}</span>;
}

function SpeedBadge({ speed }) {
  return (
    <div className="absolute bottom-3 left-3 right-3 flex items-center gap-3 rounded-2xl bg-night/90 p-3 text-white shadow-xl backdrop-blur">
      <span className="grid size-9 place-items-center rounded-xl bg-brand"><Icon name="zap" className="size-5" /></span>
      <div className="flex items-baseline gap-2 font-mono"><s className="text-sm text-red-300">{speed.beforeTime}s</s><Icon name="arrow" className="size-3.5 text-accent" /><b className="text-xl text-emerald-300">{speed.afterTime}s</b></div>
      {speed.afterScore && <span className="ml-auto rounded-full bg-emerald-400/15 px-2.5 py-1 font-mono text-sm font-semibold text-emerald-300">{speed.beforeScore} → {speed.afterScore}</span>}
    </div>
  );
}

/** Static picture for a card (safe inside links). */
export function CaseThumb({ cs }) {
  const c = cs.compare;
  if (c && (c.beforeMock || c.beforeImage)) {
    return (
      <BrowserFrame url={c.url}>
        <div className="relative aspect-[16/10]">
          <div className="absolute inset-0"><Screen image={c.afterImage} mock={c.afterMock} /></div>
          <div className="absolute inset-0" style={{ clipPath: 'inset(0 50% 0 0)' }}><Screen image={c.beforeImage} mock={c.beforeMock} /></div>
          <div className="absolute inset-y-0 left-1/2 w-0.5 bg-white shadow" />
          <span className="absolute left-3 top-3 rounded-full bg-night/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">{c.beforeLabel || 'Before'}</span>
          <span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary shadow">{c.afterLabel || 'After'}</span>
        </div>
      </BrowserFrame>
    );
  }
  return (
    <BrowserFrame url={cs.speed?.url || c?.url}>
      <div className="relative aspect-[16/10]">
        <Screen image={cs.heroImage} mock={cs.heroMock || cs.speed?.afterMock} />
        {cs.speed?.afterTime && <SpeedBadge speed={cs.speed} />}
      </div>
    </BrowserFrame>
  );
}

/** Interactive picture for a showcase: draggable slider when there is a before/after. */
export function CaseVisual({ cs }) {
  const c = cs.compare;
  if (c && (c.beforeMock || c.beforeImage)) return <><CompareSlider compare={c} /><p className="mt-3 text-center text-xs text-muted">Drag the handle to compare before and after.</p></>;
  return <CaseThumb cs={cs} />;
}
