import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';
import { api } from '../lib/api.js';
import { money } from '../../server/money.js';
import { Logo, waFor } from './ui.jsx';

// A client's personal offer at /offer/<token>. Shown without the site menu, like a printed proposal.
export function OfferPage() {
  const { token } = useParams();
  const [params] = useSearchParams();
  const preview = params.get('preview') === '1';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState(''); // '', 'accept', 'decline'
  const [form, setForm] = useState({ name: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    // Private page: keep it out of search engines.
    const m = Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex, nofollow' });
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
  useEffect(() => {
    api(`/api/offers/${encodeURIComponent(token)}${preview ? '?preview=1' : ''}`)
      .then((r) => { setData(r); setForm((f) => ({ ...f, name: r.offer.client?.name || '' })); document.title = `${r.offer.title} · ${r.company.name}`; })
      .catch((e) => setError(e.message));
  }, [token, preview]);

  async function respond() {
    setBusy(true); setMsg('');
    try {
      const r = await api(`/api/offers/${encodeURIComponent(token)}/respond`, { method: 'POST', body: { action: mode, ...form } });
      setData((d) => ({ ...d, offer: { ...d.offer, status: r.status } }));
      setMode('');
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper p-6 text-center">
        <div><Logo className="justify-center" /><p className="mt-8 text-lg font-semibold">{error}</p><Link to="/contact" className="mt-4 inline-block text-sm font-semibold text-primary">Contact us</Link></div>
      </div>
    );
  }
  if (!data) return <div className="grid min-h-screen place-items-center"><div className="size-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" /></div>;

  const { offer: o, company } = data;
  const c = o.client || {};
  const cur = o.currency;
  const t = o.totals;
  const wa = (company.phones || []).find((p) => p.whatsapp)?.number || company.whatsapp;
  const done = o.status === 'accepted' || o.status === 'declined';
  const forName = c.company || c.name;
  const created = new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const until = o.validUntil && new Date(`${o.validUntil}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="min-h-screen bg-paper pb-20 print:bg-white print:pb-0">
      {preview && <div className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900 print:hidden">Preview: this visit is not counted as a client view.</div>}
      <header className="relative overflow-hidden bg-night text-white">
        <div className="pointer-events-none absolute -right-32 -top-40 size-[28rem] rounded-full bg-primary/40 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-5 pb-16 pt-8 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link to="/"><Logo dark small /></Link>
            <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium ring-1 ring-white/15 hover:bg-white/15 print:hidden"><Icon name="download" className="size-4" />Save as PDF</button>
          </div>
          <div className="mt-14 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent">Personal offer{forName ? ` for ${forName}` : ''}</div>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">{o.title}</h1>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm text-white/60">
            <span>Date: <span className="text-white">{created}</span></span>
            {until && <span>Valid until: <span className="text-white">{until}</span></span>}
            {o.contactName && <span>Your contact: <span className="text-white">{o.contactName}</span></span>}
          </div>
        </div>
      </header>

      <main className="relative mx-auto -mt-8 max-w-4xl space-y-5 px-5 sm:px-8">
        {o.expired && <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">This offer has expired. Contact us and we will gladly send you an updated one.</div>}
        {o.status === 'accepted' && <div className="flex items-center gap-3 rounded-2xl bg-green-50 p-4 text-sm text-green-900 ring-1 ring-green-200"><Icon name="checkCircle" className="size-5 shrink-0" />Thank you! You accepted this offer. We will contact you shortly to start.</div>}
        {o.status === 'declined' && <div className="rounded-2xl bg-card p-4 text-sm text-muted ring-1 ring-line">You declined this offer. Thank you for letting us know. If anything changes, we are happy to help.</div>}

        <section className="rounded-[28px] bg-card p-6 shadow-soft ring-1 ring-line sm:p-9">
          {(c.name || c.company) && (
            <div className="mb-7 grid gap-1 text-sm sm:grid-cols-2">
              <div><div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">Prepared for</div><div className="mt-1 font-semibold">{c.name}</div>{c.company && <div className="text-muted">{c.company}</div>}{c.country && <div className="text-muted">{c.country}</div>}</div>
              <div className="sm:text-right"><div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">From</div><div className="mt-1 font-semibold">{company.name}</div>{company.email && <div className="text-muted">{company.email}</div>}</div>
            </div>
          )}
          {o.intro && <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink/80">{o.intro}</p>}

          <div className={`${o.intro ? 'mt-8' : ''} divide-y divide-line border-y border-line`}>
            {o.items.map((it, i) => (
              <div key={it.id || i} className="grid gap-3 py-6 sm:grid-cols-[1fr_auto] sm:gap-8">
                <div>
                  <div className="flex items-baseline gap-3"><span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, '0')}</span><h2 className="text-lg font-semibold">{it.name}</h2></div>
                  {it.description && <p className="mt-1.5 pl-8 text-sm text-muted">{it.description}</p>}
                  {it.features?.length > 0 && (
                    <ul className="mt-3 grid gap-1.5 pl-8 text-sm sm:grid-cols-2">
                      {it.features.map((f) => <li key={f} className="flex gap-2"><Icon name="check" className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={2.6} />{f}</li>)}
                    </ul>
                  )}
                </div>
                <div className="pl-8 sm:pl-0 sm:text-right">
                  <div className="text-lg font-semibold tabular-nums">{money(it.price * it.qty, cur)}</div>
                  <div className="text-xs text-muted">{it.qty > 1 ? `${it.qty} × ${money(it.price, cur)}` : ''}{it.period ? ` ${it.period}` : ''}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="ml-auto mt-6 max-w-sm space-y-2 text-sm">
            {t.discount > 0 && <>
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span className="tabular-nums">{money(t.subtotal, cur)}</span></div>
              <div className="flex justify-between text-green-700"><span>{o.discountLabel || 'Special discount'}{o.discountType === 'percent' ? ` (${o.discount}%)` : ''}</span><span className="tabular-nums">−{money(t.discount, cur)}</span></div>
            </>}
            <div className="flex items-end justify-between border-t border-line pt-3"><span className="font-semibold">Total</span><span className="text-3xl font-semibold tracking-tight tabular-nums">{money(t.total, cur)}</span></div>
          </div>

          {o.terms && <div className="mt-8 rounded-2xl bg-paper p-5 text-sm"><div className="font-semibold">Terms & notes</div><p className="mt-2 whitespace-pre-line text-muted">{o.terms}</p></div>}
        </section>

        {!done && !o.expired && (
          <section className="rounded-[28px] bg-card p-6 ring-1 ring-line sm:p-8 print:hidden">
            {!mode ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div><h2 className="text-lg font-semibold">Ready to start?</h2><p className="text-sm text-muted">Accept the offer and we will contact you with the next steps.</p></div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setMode('decline')} className="rounded-full px-5 py-3 text-sm font-semibold text-muted ring-1 ring-line hover:text-ink">Decline</button>
                  <button onClick={() => setMode('accept')} className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-brand hover:brightness-110"><Icon name="check" className="size-4" strokeWidth={2.6} />Accept offer</button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold">{mode === 'accept' ? 'Accept this offer' : 'Decline this offer'}</h2>
                <input className="w-full rounded-xl bg-paper px-4 py-3 text-[15px] ring-1 ring-line outline-none focus:ring-2 focus:ring-primary/40" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <textarea className="min-h-24 w-full rounded-xl bg-paper px-4 py-3 text-[15px] ring-1 ring-line outline-none focus:ring-2 focus:ring-primary/40" placeholder={mode === 'accept' ? 'Anything we should know? (optional)' : 'What could we do better? (optional)'} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                {msg && <p className="text-sm text-red-600">{msg}</p>}
                <div className="flex gap-2">
                  <button disabled={busy} onClick={respond} className={`rounded-full px-6 py-3 text-sm font-semibold text-white disabled:opacity-50 ${mode === 'accept' ? 'bg-brand' : 'bg-ink'}`}>{busy ? 'Sending…' : mode === 'accept' ? 'Confirm and accept' : 'Send'}</button>
                  <button onClick={() => setMode('')} className="rounded-full px-5 py-3 text-sm font-semibold text-muted">Back</button>
                </div>
              </div>
            )}
          </section>
        )}

        <section className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] bg-night p-6 text-white sm:p-8 print:hidden">
          <div><h2 className="font-semibold">Questions about this offer?</h2><p className="text-sm text-white/60">Talk to us. We reply within one business day.</p></div>
          <div className="flex flex-wrap gap-2">
            {wa && <a href={waFor(wa, `Hi, I have a question about the offer "${o.title}".`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white"><Icon name="whatsapp" className="size-4" />WhatsApp</a>}
            {company.email && <a href={`mailto:${company.email}?subject=${encodeURIComponent(`About: ${o.title}`)}`} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold ring-1 ring-white/15"><Icon name="mail" className="size-4" />Email</a>}
          </div>
        </section>
        <p className="pt-2 text-center text-xs text-muted">This offer was made for {forName || 'you'} and is private. Please do not share the link.</p>
      </main>
    </div>
  );
}
