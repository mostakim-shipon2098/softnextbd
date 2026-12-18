import { useEffect, useState } from 'react'; import { api } from '../api';
const MOCKS = [['', 'None'], ['ecom', 'E-commerce dashboard'], ['lms', 'LMS dashboard'], ['erp', 'ERP dashboard'], ['gps', 'GPS map']];
const BLANK = { banners: { id: '', title: '', subtitle: '', cta: '', link: '', image: '', active: true }, products: { id: '', name: '', price: '', short: '', features: [], color: '#7c5cff', image: '', shot: null, mock: '', active: true } };
// Resize in the browser so uploads stay small and fast.
async function shrink(file, maxW) {
  const bmp = await createImageBitmap(file), k = Math.min(1, maxW / bmp.width), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
  return new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(blob); });
}
function Editor({ kind, item, busy, onSave, onCancel }) {
  const [f, setF] = useState({ ...item, features: (item.features || []).join('\n') }), [e, setE] = useState(''), [up, setUp] = useState(false), set = (k, v) => setF(x => ({ ...x, [k]: v })), B = kind === 'banners';
  const pick = async ev => {
    const file = ev.target.files[0]; ev.target.value = ''; if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setE('Choose a JPG, PNG or WEBP image.');
    setUp(true); setE('');
    try { const data = await shrink(file, B ? 1600 : 900); set('image', (await api('/upload', { method: 'POST', body: { type: 'image/jpeg', data } })).url); } catch (x) { setE(x.message || 'Upload failed'); }
    setUp(false);
  };
  const submit = ev => { ev.preventDefault(); if (!(B ? f.title : f.name).trim()) return setE(B ? 'Enter a title.' : 'Enter a product name.');
    onSave({ ...f, features: String(f.features).split('\n').map(x => x.trim()).filter(Boolean) }); };
  return <form className="c" onSubmit={submit}><h3>{item.id || (B ? item.title : item.name) ? 'Edit' : 'New'} {B ? 'banner' : 'product'}</h3>{e && <p className="fl er">{e}</p>}<div className="f">
    {B ? <><div><label>Title</label><input value={f.title} maxLength={80} onChange={x => set('title', x.target.value)} autoFocus /></div><div><label>Subtitle</label><input value={f.subtitle} maxLength={160} onChange={x => set('subtitle', x.target.value)} /></div>
      <div><label>Button text</label><input value={f.cta} maxLength={30} onChange={x => set('cta', x.target.value)} placeholder="See products" /></div><div><label>Button link</label><input value={f.link} onChange={x => set('link', x.target.value)} placeholder="/products" /></div></>
    : <><div><label>Product name</label><input value={f.name} maxLength={60} onChange={x => set('name', x.target.value)} autoFocus /></div><div><label>Starting price</label><input value={f.price} maxLength={30} onChange={x => set('price', x.target.value)} placeholder="৳30,000" /></div>
      <div><label>Accent colour</label><input type="color" value={f.color} onChange={x => set('color', x.target.value)} style={{ padding: 4, height: 42 }} /></div>
      <div><label>Dashboard preview</label><select value={f.mock} onChange={x => set('mock', x.target.value)}>{MOCKS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></div></>}
    <div><label>{B ? 'Banner image (wide, about 1600×600)' : 'Product screenshot'}</label><input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} />
      <p className="k">{up ? 'Uploading…' : f.image ? 'Custom image uploaded.' : !B && f.shot != null ? 'Using the built-in screenshot.' : 'No image.'} {f.image && <a href="#" onClick={x => { x.preventDefault(); set('image', ''); }}>Remove</a>}</p>
      {f.image && <img src={f.image} alt="" style={{ maxWidth: 220, maxHeight: 120, borderRadius: 4, border: '1px solid var(--line)' }} />}</div></div>
    {!B && <><label>Short description</label><textarea rows="3" maxLength={300} value={f.short} onChange={x => set('short', x.target.value)} /><br /><label>Features (one per line)</label><textarea rows="5" value={f.features} onChange={x => set('features', x.target.value)} /><br /></>}
    <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" style={{ width: 'auto' }} checked={f.active} onChange={x => set('active', x.target.checked)} /> Show on the website</label><br />
    <div className="row"><button disabled={busy || up}>{busy ? 'Saving…' : 'Save'}</button><button type="button" className="b2" onClick={onCancel}>Cancel</button></div></form>;
}
export default function Website() {
  const [tab, setTab] = useState('banners'), [d, setD] = useState(null), [err, setErr] = useState(''), [msg, setMsg] = useState(''), [edit, setEdit] = useState(null), [busy, setBusy] = useState(false);
  useEffect(() => { api('/content?all=1').then(setD).catch(x => setErr(x.message)); }, []);
  if (!d) return <><h1>Website</h1>{err ? <p className="fl er">{err}</p> : <p>Loading…</p>}</>;
  const list = d[tab], B = tab === 'banners';
  const save = async next => { setErr(''); setMsg(''); setBusy(true);
    try { setD(await api('/content', { method: 'PUT', body: { banners: d.banners, products: d.products, ...next } })); setMsg('Saved. The live website shows the change within about a minute.'); return true; } catch (x) { setErr(x.message); return false; } finally { setBusy(false); } };
  const move = (i, n) => { const a = [...list], j = i + n; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; save({ [tab]: a }); };
  const submit = async item => { const a = edit.index === -1 ? [...list, item] : list.map((x, k) => k === edit.index ? item : x); if (await save({ [tab]: a })) setEdit(null); };
  return <><h1>Website</h1><div className="row" style={{ marginBottom: 18 }}>
    {[['banners', 'Home banners'], ['products', 'Products']].map(([k, n]) => <button key={k} className={tab === k ? '' : 'b2'} onClick={() => { setTab(k); setEdit(null); setMsg(''); setErr(''); }}>{n}</button>)}</div>
    {msg && <p className="fl">{msg}</p>}{err && <p className="fl er">{err}</p>}
    {d.stored === false && <p className="k">You are seeing the built-in content. Your first save stores your own version for the live website.</p>}
    {edit ? <Editor key={edit.index} kind={tab} item={edit.item} busy={busy} onSave={submit} onCancel={() => setEdit(null)} /> : <div className="c">
      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}><h3 style={{ margin: 0 }}>{B ? 'Home page banner slides' : 'Product details'}</h3><button style={{ flex: '0 0 auto' }} onClick={() => setEdit({ index: -1, item: { ...BLANK[tab] } })}>+ Add {B ? 'banner' : 'product'}</button></div>
      <table><thead><tr><th>{B ? 'Title' : 'Product'}</th><th>{B ? 'Link' : 'Price'}</th><th>Status</th><th></th></tr></thead><tbody>
        {list.length ? list.map((x, i) => <tr key={x.id}><td>{B ? x.title : x.name}</td><td>{B ? x.link : x.price}</td><td><span className={'tag ' + (x.active ? '' : 'p')}>{x.active ? 'Visible' : 'Hidden'}</span></td>
          <td><button className="b2" disabled={busy || !i} onClick={() => move(i, -1)} aria-label="Move up">↑</button> <button className="b2" disabled={busy || i === list.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button>{' '}
            <button className="b2" onClick={() => setEdit({ index: i, item: x })}>Edit</button> <button className="b2" disabled={busy} onClick={() => save({ [tab]: list.map((y, k) => k === i ? { ...y, active: !y.active } : y) })}>{x.active ? 'Hide' : 'Show'}</button>{' '}
            <button className="bd" disabled={busy} onClick={() => confirm('Delete this ' + (B ? 'banner' : 'product') + '?') && save({ [tab]: list.filter((_, k) => k !== i) })}>Delete</button></td></tr>)
          : <tr><td colSpan="4" className="k">Nothing here yet. Add one.</td></tr>}</tbody></table></div>}</>;
}
