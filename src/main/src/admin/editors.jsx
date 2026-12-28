import { useEffect, useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { api } from '../lib/api.js';
import { useContent } from '../lib/content.jsx';
import { SchemaForm, Toggle, newId } from './fields.jsx';

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Btn({ variant = 'outline', className = '', icon, children, ...rest }) {
  const v = {
    primary: 'bg-ink text-white hover:bg-primary',
    gradient: 'bg-brand text-white hover:brightness-110',
    outline: 'border border-line bg-white hover:border-ink/30',
    danger: 'border border-red-200 bg-white text-red-600 hover:bg-red-50',
    ghost: 'hover:bg-ink/5',
  }[variant];
  return (
    <button type="button" className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition disabled:opacity-50 ${v} ${className}`} {...rest}>
      {icon && <Icon name={icon} className="size-4" />}{children}
    </button>
  );
}

export function Card({ className = '', children }) {
  return <div className={`rounded-2xl border border-line bg-white p-5 sm:p-6 ${className}`}>{children}</div>;
}

/** Draft copy of one content key, with save / discard / reset-to-default. */
export function useDraft(key) {
  const { content, patch } = useContent();
  const [draft, setDraft] = useState(() => structuredClone(content[key]));
  const [status, setStatus] = useState({ saving: false, msg: '', error: '' });
  const dirty = JSON.stringify(draft) !== JSON.stringify(content[key]);

  useEffect(() => { setDraft(structuredClone(content[key])); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const warn = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function save(next = draft) {
    setStatus({ saving: true, msg: '', error: '' });
    try {
      const r = await api(`/api/admin/content/${key}`, { method: 'PUT', body: { value: next }, auth: true });
      patch(key, r.value);
      setDraft(structuredClone(r.value));
      setStatus({ saving: false, msg: 'Saved. The website is updated.', error: '' });
      setTimeout(() => setStatus((s) => ({ ...s, msg: '' })), 2500);
    } catch (e) {
      setStatus({ saving: false, msg: '', error: e.message });
    }
  }

  async function resetDefault() {
    if (!confirm('Replace this section with the original demo content? Your changes here will be lost.')) return;
    const r = await api(`/api/admin/content/${key}/reset`, { method: 'POST', auth: true });
    patch(key, r.value);
    setDraft(structuredClone(r.value));
  }

  const discard = () => setDraft(structuredClone(content[key]));
  return { draft, setDraft, dirty, save, discard, resetDefault, status };
}

/** Sticky bar shown while there are unsaved changes. */
export function SaveBar({ d }) {
  if (!d.dirty && !d.status.msg && !d.status.error) return null;
  return (
    <div className="sticky bottom-4 z-30 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-ink px-5 py-3 text-white shadow-2xl">
      <span className="text-sm">
        {d.status.error ? <span className="text-red-300">{d.status.error}</span> : d.status.msg ? <span className="text-green-300">✓ {d.status.msg}</span> : 'You have unsaved changes'}
      </span>
      {d.dirty && (
        <div className="flex gap-2">
          <button onClick={d.discard} className="rounded-xl px-3.5 py-2 text-sm text-white/70 hover:text-white">Discard</button>
          <button onClick={() => d.save()} disabled={d.status.saving} className="rounded-xl bg-brand px-4 py-2 text-sm font-medium">{d.status.saving ? 'Saving…' : 'Save changes'}</button>
        </div>
      )}
    </div>
  );
}

/** Edit an object (settings, hero, about…) with a schema form. */
export function ObjectEditor({ contentKey, schema, title, subtitle, preview }) {
  const d = useDraft(contentKey);
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle}>
        {preview && <a href={preview} target="_blank" rel="noreferrer"><Btn icon="external">View on site</Btn></a>}
        <Btn variant="ghost" onClick={d.resetDefault}>Reset to demo</Btn>
      </PageHeader>
      <Card><SchemaForm schema={schema} value={d.draft} onChange={d.setDraft} /></Card>
      <SaveBar d={d} />
    </div>
  );
}

/**
 * Edit a list of items (services, projects, FAQs…): reorder, show/hide, duplicate, delete, and edit one item at a time.
 * `display(item)` gives { title, subtitle, image, icon } for the row.
 */
export function CollectionEditor({ contentKey, schema, title, subtitle, display, blank, preview, hasVisible = true, filter, actions, intro }) {
  const d = useDraft(contentKey);
  const [editing, setEditing] = useState(null);
  const [q, setQ] = useState('');
  const list = d.draft || [];
  const shown = list.map((item, i) => ({ item, i })).filter(({ item }) => {
    if (filter && !filter(item)) return false;
    if (!q) return true;
    return JSON.stringify(item).toLowerCase().includes(q.toLowerCase());
  });

  const update = (i, v) => d.setDraft(list.map((x, j) => (j === i ? v : x)));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    d.setDraft(next);
  };
  const add = () => {
    const item = { id: newId(blank?.title || blank?.name || 'item'), ...(hasVisible ? { visible: true } : {}), ...structuredClone(blank || {}) };
    item.id = newId(blank?.title || blank?.name || 'item');
    d.setDraft([item, ...list]);
    setEditing(item.id);
  };
  const duplicate = (i) => {
    const copy = { ...structuredClone(list[i]), id: newId(display(list[i]).title) };
    const next = [...list];
    next.splice(i + 1, 0, copy);
    d.setDraft(next);
  };
  const remove = (i) => {
    if (!confirm(`Delete “${display(list[i]).title || 'this item'}”?`)) return;
    d.setDraft(list.filter((_, j) => j !== i));
  };

  const editIndex = list.findIndex((x) => x.id === editing);
  // Lets a page add a ready-made item (e.g. a project read from a website address).
  const addItem = (item) => { const it = { visible: true, ...item, id: newId(item.title || 'item') }; d.setDraft([it, ...list]); setEditing(it.id); };

  return (
    <div>
      <PageHeader title={title} subtitle={subtitle}>
        {preview && <a href={preview} target="_blank" rel="noreferrer"><Btn icon="external">View on site</Btn></a>}
        <Btn variant="ghost" onClick={d.resetDefault}>Reset to demo</Btn>
        {actions && actions({ addItem, list })}
        <Btn variant="primary" icon="plus" onClick={add}>Add new</Btn>
      </PageHeader>
      {intro && intro({ addItem, list })}

      {list.length > 6 && (
        <input className="mb-4 w-full max-w-sm rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
      )}

      <div className="space-y-2">
        {shown.length === 0 && <Card className="text-center text-sm text-muted">Nothing here yet. Click “Add new”.</Card>}
        {shown.map(({ item, i }) => {
          const info = display(item);
          const isOpen = editing === item.id;
          const hidden = hasVisible && item.visible === false;
          return (
            <div key={item.id || i} className={`overflow-hidden rounded-2xl border bg-white transition ${isOpen ? 'border-primary/40 shadow-lg' : 'border-line'}`}>
              <div className="flex items-center gap-3 p-3 sm:p-4">
                <div className="flex flex-col">
                  <button onClick={() => move(i, -1)} className="rounded p-0.5 text-muted hover:bg-paper hover:text-ink" title="Move up"><Icon name="up" className="size-4" /></button>
                  <button onClick={() => move(i, 1)} className="rounded p-0.5 text-muted hover:bg-paper hover:text-ink" title="Move down"><Icon name="down" className="size-4" /></button>
                </div>
                {info.image ? <img src={info.image} alt="" className="size-11 shrink-0 rounded-xl border border-line object-cover" />
                  : info.icon ? <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon name={info.icon} /></span> : null}
                <button className="min-w-0 flex-1 text-left" onClick={() => setEditing(isOpen ? null : item.id)}>
                  <div className={`truncate font-medium ${hidden ? 'text-muted line-through' : ''}`}>{info.title || <span className="text-muted">Untitled</span>}</div>
                  {info.subtitle && <div className="truncate text-sm text-muted">{info.subtitle}</div>}
                </button>
                {info.badge && <span className="hidden rounded-full bg-paper px-2.5 py-1 text-xs text-muted sm:inline">{info.badge}</span>}
                {hasVisible && (
                  <button onClick={() => update(i, { ...item, visible: item.visible === false })} className={`rounded-lg p-2 ${hidden ? 'text-muted' : 'text-green-600'} hover:bg-paper`} title={hidden ? 'Hidden: click to show' : 'Visible: click to hide'}>
                    <Icon name={hidden ? 'eyeOff' : 'eye'} className="size-4" />
                  </button>
                )}
                <button onClick={() => duplicate(i)} className="hidden rounded-lg p-2 text-muted hover:bg-paper sm:block" title="Duplicate"><Icon name="copy" className="size-4" /></button>
                <button onClick={() => remove(i)} className="rounded-lg p-2 text-red-500 hover:bg-red-50" title="Delete"><Icon name="trash" className="size-4" /></button>
                <Btn variant={isOpen ? 'primary' : 'outline'} icon={isOpen ? 'check' : 'edit'} onClick={() => setEditing(isOpen ? null : item.id)}>{isOpen ? 'Done' : 'Edit'}</Btn>
              </div>
              {isOpen && editIndex === i && (
                <div className="border-t border-line bg-paper/40 p-4 sm:p-6">
                  <SchemaForm schema={schema} value={item} onChange={(v) => update(i, v)} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <SaveBar d={d} />
    </div>
  );
}

export { Toggle };
