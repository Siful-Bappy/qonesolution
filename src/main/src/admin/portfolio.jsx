// Portfolio page in the dashboard: the project list plus "Add from a website address",
// which reads a live site (title, description, share image) and creates a ready project.
import { useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { api } from '../lib/api.js';
import { useContent } from '../lib/content.jsx';
import { Btn, Card, CollectionEditor } from './editors.jsx';
import { inputCls } from './fields.jsx';
import * as S from './schemas.js';

const shot = (url) => `https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=1280&h=800`;

function AddFromWebsite({ addItem, list, services }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState({});
  const [added, setAdded] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function read(e) {
    e.preventDefault();
    setBusy(true); setErr(''); setInfo(null); setAdded('');
    try {
      const r = await api('/api/admin/site-info', { method: 'POST', body: { url }, auth: true });
      const dup = list.find((p) => (p.domain || '').replace(/^www\./, '') === r.domain);
      if (dup) setErr(`Already in your portfolio as “${dup.title}”. You can still add it again.`);
      setInfo(r);
      const name = r.siteName || r.title.split(/\s[|–—-]\s/)[0] || r.domain;
      setForm({
        title: name, client: r.siteName || '', description: r.description, category: 'Website', country: '',
        service: services.find((s) => /web/i.test(s.id))?.id || services[0]?.id || '',
        preview: r.image ? 'image' : 'shot', showcase: true, featured: false, urlLabel: 'Visit site',
      });
    } catch (e2) { setErr(e2.message); }
    setBusy(false);
  }

  function add() {
    addItem({
      kind: 'client', title: form.title || info.domain, client: form.client, country: form.country, category: form.category, service: form.service,
      domain: info.domain, url: info.url, urlLabel: form.urlLabel || 'Visit site', description: form.description,
      image: info.image || '', preview: form.preview, showcase: form.showcase ? 'yes' : '', mock: 'site',
      tags: [], results: [], challenge: '', solution: '', caseStudy: '', featured: !!form.featured, sample: false,
    });
    setAdded(form.title || info.domain); setInfo(null); setUrl('');
  }

  const img = info && (form.preview === 'image' && info.image ? info.image : shot(info.url));
  return (
    <Card className="mb-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Icon name="globe" /></span>
          <div><div className="font-semibold">Add a project from its website address</div><div className="text-sm text-muted">Type a client’s domain. We read the site’s name, description and share image, and you check it before saving.</div></div>
        </div>
        <Btn icon={open ? 'up' : 'plus'} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Add from website'}</Btn>
      </div>
      {open && (
        <div className="mt-5 border-t border-line pt-5">
          <form onSubmit={read} className="flex flex-wrap gap-2">
            <input className={`${inputCls} min-w-64 flex-1`} placeholder="client.com or https://client.com/shop" value={url} onChange={(e) => setUrl(e.target.value)} required />
            <Btn type="submit" variant="primary" icon="search" disabled={busy}>{busy ? 'Reading the website…' : 'Read website'}</Btn>
          </form>
          {err && <p className={`mt-3 text-sm ${info ? 'text-amber-700' : 'text-red-600'}`}>{err}</p>}
          {added && <p className="mt-3 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">“{added}” was added at the top of the list below. Check the details, then press <b>Save changes</b> to publish it.</p>}
          {info && (
            <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
              <div>
                <div className="overflow-hidden rounded-xl border border-line bg-paper">
                  <div className="flex items-center gap-1.5 border-b border-line px-3 py-2"><i className="size-2.5 rounded-full bg-red-300" /><i className="size-2.5 rounded-full bg-amber-300" /><i className="size-2.5 rounded-full bg-green-300" /><span className="ml-2 truncate text-xs text-muted">{info.domain}</span></div>
                  <div className="aspect-[16/10] bg-white"><img src={img} alt="" className="h-full w-full object-cover object-top" /></div>
                </div>
                <p className="mt-2 text-xs text-muted">{form.preview === 'image' && info.image ? 'The site’s share image was saved to your media library.' : 'Automatic screenshot. The first one can take up to a minute to appear; it then refreshes on its own.'}</p>
              </div>
              <div className="grid content-start gap-3">
                <label className="text-sm font-medium">Project name<input className={`${inputCls} mt-1`} value={form.title} onChange={set('title')} /></label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-sm font-medium">Client<input className={`${inputCls} mt-1`} value={form.client} onChange={set('client')} placeholder="Company name" /></label>
                  <label className="text-sm font-medium">Country<input className={`${inputCls} mt-1`} value={form.country} onChange={set('country')} placeholder="Bangladesh" /></label>
                  <label className="text-sm font-medium">Category<input className={`${inputCls} mt-1`} value={form.category} onChange={set('category')} /></label>
                  <label className="text-sm font-medium">Service<select className={`${inputCls} mt-1`} value={form.service} onChange={set('service')}>{services.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
                </div>
                <label className="text-sm font-medium">Short description<textarea className={`${inputCls} mt-1`} rows={3} value={form.description} onChange={set('description')} /></label>
                <label className="text-sm font-medium">Picture in the frame
                  <select className={`${inputCls} mt-1`} value={form.preview} onChange={set('preview')}>
                    {info.image && <option value="image">Share image from the website</option>}
                    <option value="shot">Automatic screenshot</option>
                    <option value="live">The live website itself (scaled down)</option>
                  </select>
                </label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.showcase} onChange={set('showcase')} /> Show in the “Live websites” section</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={set('featured')} /> Featured on the home page</label>
                <div className="flex gap-2 pt-1"><Btn variant="primary" icon="plus" onClick={add}>Add to portfolio</Btn><Btn variant="ghost" onClick={() => setInfo(null)}>Cancel</Btn></div>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export function PortfolioAdmin() {
  const { content } = useContent();
  const services = content.services || [];
  return (
    <CollectionEditor contentKey="projects" title="Portfolio" subtitle="Projects for the home page carousel, the portfolio page, the live websites section and each service page." schema={S.projectSchema(services, content.caseStudies || [])} preview="/portfolio"
      intro={({ addItem, list }) => <AddFromWebsite addItem={addItem} list={list} services={services} />}
      display={(x) => ({ title: x.title, subtitle: [x.client, x.domain].filter(Boolean).join(' · '), image: x.image, icon: 'briefcase', badge: `${x.kind === 'client' ? 'Client' : x.kind === 'demo' || (x.url || '').startsWith('/demos/') ? 'Demo' : 'Sample'} · ${x.featured ? '★ ' : ''}${x.category || ''}` })}
      blank={{ title: 'New project', kind: 'client', client: '', category: '', service: '', mock: 'site', caseStudy: '', domain: '', description: '', image: '', preview: '', showcase: '', url: '', urlLabel: 'Visit site', tags: [], results: [], challenge: '', solution: '', featured: false }} />
  );
}
