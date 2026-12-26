// Development only (/dev/mocks): every illustrated screen on one page, to check how they look.
import { MOCK_OPTIONS } from './mockList.js';
import { BrowserFrame, Screen } from './mocks.jsx';

export default function DevGallery() {
  return (
    <div className="grid gap-6 bg-paper p-6 sm:grid-cols-2 xl:grid-cols-3">
      {MOCK_OPTIONS.map(([k, l]) => (
        <div key={k}>
          <div className="mb-1 font-mono text-xs text-muted">{k} · {l}</div>
          <BrowserFrame url={`${k}.app`}><div className="aspect-[16/10]"><Screen mock={k} /></div></BrowserFrame>
        </div>
      ))}
    </div>
  );
}
