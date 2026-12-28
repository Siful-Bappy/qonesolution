import { useEffect, useRef, useState } from 'react';
import { Icon, SERVICE_ICONS } from '../lib/icons.jsx';
import { api } from '../lib/api.js';

export const inputCls = 'w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-muted/50 focus:border-primary focus:ring-4 focus:ring-primary/10';

export function Label({ label, hint, children, as: Tag = 'label' }) {
  return (
    <Tag className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-ink/80">{label}</span>}
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </Tag>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex items-center gap-2.5 text-sm">
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-primary' : 'bg-ink/15'}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${checked ? 'left-5.5' : 'left-0.5'}`} />
      </span>
      {label}
    </button>
  );
}

const slugify = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
export const newId = (base) => `${slugify(base) || 'item'}-${Math.random().toString(36).slice(2, 6)}`;

/** Media picker: upload a new image or choose one already uploaded. */
export function ImageField({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const fileRef = useRef(null);

  async function upload(files) {
    if (!files?.length) return;
    setBusy(true); setErr('');
    try {
      const fd = new FormData();
      fd.append('files', files[0]);
      const r = await api('/api/admin/upload', { method: 'POST', body: fd, auth: true });
      onChange(r.files[0].url);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-paper bg-[linear-gradient(45deg,#eee_25%,transparent_25%,transparent_75%,#eee_75%),linear-gradient(45deg,#eee_25%,transparent_25%,transparent_75%,#eee_75%)] bg-[length:12px_12px] bg-[position:0_0,6px_6px]">
          {value ? <img src={value} alt="" className="h-full w-full object-contain" /> : <Icon name="image" className="size-6 text-muted" />}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-sm hover:border-ink/30" disabled={busy}>
            <Icon name="upload" className="size-4" />{busy ? 'Uploading…' : 'Upload'}
          </button>
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-sm hover:border-ink/30"><Icon name="grid" className="size-4" />Library</button>
          {value && <button type="button" onClick={() => onChange('')} className="rounded-lg px-3 py-1.5 text-sm text-red-600 hover:bg-red-50">Remove</button>}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
      </div>
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
      {open && <MediaPicker onPick={(url) => { onChange(url); setOpen(false); }} onClose={() => setOpen(false)} />}
    </div>
  );
}

/** Video: upload an MP4/WebM file, or paste a link (MP4, YouTube or Vimeo). */
export function VideoField({ value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const fileRef = useRef(null);
  async function upload(files) {
    if (!files?.length) return;
    setBusy(true); setErr('');
    try {
      const fd = new FormData();
      fd.append('file', files[0]);
      const r = await api('/api/admin/upload-video', { method: 'POST', body: fd, auth: true });
      onChange(r.url);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  }
  const isFile = value && !/youtube|youtu\.be|vimeo/.test(value);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <input className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-primary" placeholder="https://www.youtube.com/embed/… or upload a file" value={value || ''} onChange={(e) => onChange(e.target.value)} />
        <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-sm hover:border-ink/30" disabled={busy}>
          <Icon name="upload" className="size-4" />{busy ? 'Uploading… (keep this page open)' : 'Upload video'}
        </button>
        {value && <button type="button" onClick={() => onChange('')} className="rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50">Remove</button>}
        <input ref={fileRef} type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
      </div>
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
      {isFile && <video src={value} className="mt-3 aspect-video w-full max-w-md rounded-xl bg-black" controls muted playsInline preload="metadata" />}
    </div>
  );
}

function MediaPicker({ onPick, onClose }) {
  const [files, setFiles] = useState(null);
  useEffect(() => { api('/api/admin/media', { auth: true }).then(setFiles).catch(() => setFiles([])); }, []);
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-ink/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="max-h-[80vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-line p-4"><h3 className="font-semibold">Media library</h3><button onClick={onClose}><Icon name="x" /></button></div>
        <div className="grid max-h-[65vh] grid-cols-3 gap-3 overflow-y-auto p-4 sm:grid-cols-5">
          {files === null && <p className="text-sm text-muted">Loading…</p>}
          {files?.length === 0 && <p className="col-span-full text-sm text-muted">No images yet. Use “Upload”.</p>}
          {files?.filter((f) => !/\.(mp4|webm|mov)$/i.test(f.name)).map((f) => (
            <button key={f.name} onClick={() => onPick(f.url)} className="group aspect-square overflow-hidden rounded-xl border border-line bg-paper hover:ring-2 hover:ring-primary">
              <img src={f.url} alt={f.name} className="h-full w-full object-contain" loading="lazy" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function IconPicker({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {SERVICE_ICONS.map((n) => (
        <button key={n} type="button" title={n} onClick={() => onChange(n)} className={`grid size-10 place-items-center rounded-xl border transition ${value === n ? 'border-primary bg-primary text-white' : 'border-line bg-white hover:border-ink/30'}`}>
          <Icon name={n} className="size-5" />
        </button>
      ))}
    </div>
  );
}

// Inside compact item rows these get a small label (the others use the label as placeholder).
const LABELLED = new Set(['items', 'image', 'video', 'group', 'icon', 'list']);

/** A list of sub-items (e.g. features, FAQs, stats) edited inline. */
function ItemsField({ value = [], onChange, fields, addLabel = 'Add' }) {
  const set = (i, v) => onChange(value.map((x, j) => (j === i ? v : x)));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const blank = () => Object.fromEntries(fields.map((f) => [f.key, f.type === 'list' || f.type === 'items' ? [] : f.type === 'group' ? {} : f.type === 'number' ? 0 : f.type === 'toggle' ? false : '']));
  return (
    <div className="space-y-2">
      {value.map((item, i) => (
        <div key={item.id || i} className="flex gap-2 rounded-xl border border-line bg-paper/60 p-3">
          <div className={`grid flex-1 gap-2 ${fields.length > 1 ? 'sm:grid-cols-2' : ''}`}>
            {fields.map((f) => (
              <div key={f.key} className={f.wide ? 'sm:col-span-2' : ''}>
                {LABELLED.has(f.type) && <div className="mb-1 text-xs font-medium text-muted">{f.label}</div>}
                <FieldInput field={f} value={item[f.key]} onChange={(v) => set(i, { ...item, [f.key]: v })} compact />
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-1">
            <button type="button" onClick={() => move(i, -1)} className="rounded-md p-1 text-muted hover:bg-white" title="Move up"><Icon name="up" className="size-4" /></button>
            <button type="button" onClick={() => move(i, 1)} className="rounded-md p-1 text-muted hover:bg-white" title="Move down"><Icon name="down" className="size-4" /></button>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="rounded-md p-1 text-red-500 hover:bg-red-50" title="Remove"><Icon name="trash" className="size-4" /></button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { id: newId('i'), ...blank() }])} className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-ink/20 px-3 py-2 text-sm text-muted hover:border-primary hover:text-primary">
        <Icon name="plus" className="size-4" />{addLabel}
      </button>
    </div>
  );
}

/** Renders one input from a schema entry: { key, label, type, hint, options, fields }. */
export function FieldInput({ field, value, onChange, compact }) {
  const ph = compact ? field.label : field.placeholder;
  switch (field.type) {
    case 'textarea':
      return <textarea className={`${inputCls} min-h-24`} rows={field.rows || 3} placeholder={ph} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'markdown':
      return <textarea className={`${inputCls} min-h-64 font-mono text-[13px]`} placeholder={ph} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
    case 'list':
      return <textarea className={`${inputCls} min-h-24`} rows={field.rows || 4} placeholder={compact ? `${field.label} (one per line)` : 'One per line'} value={(value || []).join('\n')} onChange={(e) => onChange(e.target.value.split('\n'))} onBlur={(e) => onChange(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))} />;
    case 'toggle':
      return <Toggle checked={value !== false && value !== undefined ? Boolean(value) : false} onChange={onChange} label={compact ? field.label : field.toggleLabel || 'On'} />;
    case 'select':
      return (
        <select className={inputCls} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          {field.allowEmpty !== false && <option value="">{compact ? field.label : '—'}</option>}
          {(field.options || []).map((o) => {
            const [v, l] = Array.isArray(o) ? o : [o, o];
            return <option key={v} value={v}>{l}</option>;
          })}
        </select>
      );
    case 'number':
      return <input type="number" step="any" className={inputCls} placeholder={ph} value={value ?? ''} min={field.min} max={field.max} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} />;
    case 'image':
      return <ImageField value={value} onChange={onChange} />;
    case 'video':
      return <VideoField value={value} onChange={onChange} />;
    case 'icon':
      return <IconPicker value={value} onChange={onChange} />;
    case 'color':
      return (
        <div className="flex items-center gap-2">
          <input type="color" value={value || '#000000'} onChange={(e) => onChange(e.target.value)} className="h-10 w-14 cursor-pointer rounded-lg border border-line bg-white p-1" />
          <input className={inputCls} value={value || ''} onChange={(e) => onChange(e.target.value)} />
        </div>
      );
    case 'items':
      return <ItemsField value={value || []} onChange={onChange} fields={field.fields} addLabel={field.addLabel} />;
    case 'group':
      return (
        <div className="grid gap-4 rounded-xl border border-line bg-paper/50 p-4 sm:grid-cols-2">
          {field.fields.map((f) => (
            <div key={f.key} className={f.wide ? 'sm:col-span-2' : ''}>
              <Label label={f.label} hint={f.hint} as={SIMPLE.has(f.type || 'text') ? 'label' : 'div'}><FieldInput field={f} value={value?.[f.key]} onChange={(v) => onChange({ ...(value || {}), [f.key]: v })} /></Label>
            </div>
          ))}
        </div>
      );
    default:
      return <input className={inputCls} placeholder={ph} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  }
}

const SIMPLE = new Set(['text', 'textarea', 'markdown', 'list', 'select', 'number']);

/** A full form from a schema. */
export function SchemaForm({ schema, value, onChange }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {schema.map((f) => {
        if (f.type === 'heading') return <h3 key={f.label} className="border-t border-line pt-5 text-base font-semibold first:border-t-0 first:pt-0 sm:col-span-2">{f.label}</h3>;
        if (f.type === 'note') return <p key={f.key || f.label} className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:col-span-2">{f.label}</p>;
        const wide = f.wide ?? ['textarea', 'markdown', 'list', 'items', 'group', 'icon', 'image'].includes(f.type);
        return (
          <div key={f.key} className={wide ? 'sm:col-span-2' : ''}>
            <Label label={f.label} hint={f.hint} as={SIMPLE.has(f.type || 'text') ? 'label' : 'div'}>
              <FieldInput field={f} value={value?.[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} />
            </Label>
          </div>
        );
      })}
    </div>
  );
}
