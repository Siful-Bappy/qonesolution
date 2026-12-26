import { useRef, useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { BrowserFrame, Screen } from './mocks.jsx';

/** Before / after slider inside a browser frame. Drag the handle (or use the arrow keys). */
export function CompareSlider({ compare = {}, className = '' }) {
  const [pos, setPos] = useState(50);
  const ref = useRef(null);
  const drag = useRef(false);

  const move = (clientX) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <BrowserFrame url={compare.url} className={className}>
      <div
        ref={ref}
        className="relative aspect-[16/10] cursor-ew-resize touch-pan-y select-none overflow-hidden"
        onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX); }}
        onPointerMove={(e) => drag.current && move(e.clientX)}
        onPointerUp={() => { drag.current = false; }}
        onPointerCancel={() => { drag.current = false; }}
      >
        <div className="absolute inset-0"><Screen image={compare.afterImage} mock={compare.afterMock} alt="After" /></div>
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Screen image={compare.beforeImage} mock={compare.beforeMock} alt="Before" />
        </div>
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-night/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">{compare.beforeLabel || 'Before'}</span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-card px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary shadow">{compare.afterLabel || 'After'}</span>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-card shadow-[0_0_0_1px_rgba(0,0,0,.08)]" style={{ left: `${pos}%` }} />
        <button
          type="button"
          aria-label="Drag to compare before and after"
          onKeyDown={(e) => { if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 5)); if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 5)); }}
          className="absolute top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-card text-primary shadow-lg ring-4 ring-primary/20"
          style={{ left: `${pos}%` }}
        >
          <span className="flex"><Icon name="chevronLeft" className="size-4" /><Icon name="chevronRight" className="-ml-1.5 size-4" /></span>
        </button>
      </div>
    </BrowserFrame>
  );
}
