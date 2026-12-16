import { useEffect, useState } from 'react'; import { useParams, useNavigate, Link } from 'react-router-dom'; import { api, today } from '../api';
export default function TxForm() {
  const { kind: k, id } = useParams(), nav = useNavigate(), [v, setV] = useState(null), [accs, setAccs] = useState([]), [cats, setCats] = useState([]), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { (async () => {
    const [a, c] = await Promise.all([api('/finance/accounts'), api('/finance/categories')]); setAccs(a); setCats(c);
    if (id) { const t = await api('/finance/tx/' + id); setV({ ...t, amount: (t.amount / 100).toFixed(2) }); } else setV({ date: today(), account: a[0]?.id, status: 'paid', paidBy: '' });
  })().catch(e => setErr(e.message)); }, [id]);
  if (!v) return err ? <p className="fl er">{err}</p> : <p>Loading…</p>;
  const kind = id ? v.kind : k, inc = kind === 'income';
  const submit = async e => { e.preventDefault(); setErr(''); setBusy(true); const fd = new FormData(e.target); fd.set('kind', kind); if (!fd.get('receipt')?.name) fd.delete('receipt');
    try { await api(id ? '/finance/tx/' + id : '/finance/tx', { method: id ? 'PUT' : 'POST', form: fd }); nav('/finance'); } catch (x) { setErr(x.message); setBusy(false); } };
  return <><h1>{id ? 'Edit' : 'New'} {kind}</h1>{err && <p className="fl er">{err}</p>}<form className="c" onSubmit={submit}><div className="f">
    <div><label>Date</label><input type="date" name="date" defaultValue={v.date} required /></div>
    <div><label>{inc ? 'Source' : 'Category'}</label><input name="category" list="cl" defaultValue={v.category} maxLength={80} required /><datalist id="cl">{(inc ? ['Client payment', 'Project payment', 'Retainer', 'Other'] : cats).map(c => <option key={c}>{c}</option>)}</datalist></div>
    <div><label>Amount (৳)</label><input name="amount" inputMode="decimal" defaultValue={v.amount} required /></div>
    <div><label>{inc ? 'Payment method / account' : 'Paid from account'}</label><select name="account" defaultValue={v.account}>{accs.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
    {inc ? <><div><label>Client name</label><input name="party" defaultValue={v.party} /></div><div><label>Payment status</label><select name="status" defaultValue={v.status}><option value="paid">Paid</option><option value="pending">Pending</option></select></div></>
      : <div><label>Paid by</label><input name="paidBy" defaultValue={v.paidBy} /></div>}
    <div><label>Project (optional)</label><input name="project" defaultValue={v.project} /></div>
    <div><label>Receipt (PDF or image, max 4 MB)</label><input type="file" name="receipt" accept=".pdf,.png,.jpg,.jpeg,.webp" /></div></div>
    <label>Description</label><textarea name="description" rows="3" defaultValue={v.description} /><br /><div className="row"><button disabled={busy}>{busy ? 'Saving…' : 'Save'}</button><Link className="b b2" to="/finance">Cancel</Link></div></form></>;
}
