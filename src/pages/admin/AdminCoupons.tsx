import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, X, Tag } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatNaira } from '../../lib/format';
import type { Coupon } from '../../types';

const emptyForm = { code: '', type: 'percent' as 'percent' | 'fixed', value: '', min_order: '', active: true };

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const fetchCoupons = async () => {
    const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
    setCoupons((data as Coupon[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const resetForm = () => { setForm(emptyForm); setEditingId(null); setShowForm(false); setError(''); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const payload = {
      code: form.code.toUpperCase(),
      type: form.type,
      value: Number(form.value),
      min_order: form.min_order ? Number(form.min_order) : 0,
      active: form.active,
    };
    if (editingId) {
      const { error } = await supabase.from('coupons').update(payload).eq('id', editingId);
      if (error) { setError(error.message); return; }
    } else {
      const { error } = await supabase.from('coupons').insert(payload);
      if (error) { setError(error.message); return; }
    }
    resetForm();
    fetchCoupons();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this coupon?')) return;
    await supabase.from('coupons').delete().eq('id', id);
    fetchCoupons();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 sm:mb-8 gap-3">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-900">Coupons</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-primary self-start sm:self-auto"><Plus size={18} className="mr-2" /> Add Coupon</button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-ink-900 text-sm sm:text-base">{editingId ? 'Edit Coupon' : 'New Coupon'}</h2>
            <button type="button" onClick={resetForm}><X size={20} className="text-ink-400" /></button>
          </div>
          {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</div>}
          <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Code</label><input type="text" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="input-field uppercase" /></div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Type</label><select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'percent' | 'fixed' })} className="input-field"><option value="percent">Percentage</option><option value="fixed">Fixed Amount</option></select></div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Value {form.type === 'percent' ? '(%)' : '(NGN)'}</label><input type="number" required value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="input-field" /></div>
            <div><label className="block text-sm font-medium text-ink-700 mb-1">Min Order (NGN)</label><input type="number" value={form.min_order} onChange={(e) => setForm({ ...form, min_order: e.target.value })} className="input-field" /></div>
            <div className="flex items-center gap-2 pt-5"><input type="checkbox" id="active" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /><label htmlFor="active" className="text-sm text-ink-700">Active</label></div>
          </div>
          <div className="flex gap-3 mt-5 sm:mt-6">
            <button type="submit" className="btn-primary">{editingId ? 'Update' : 'Create'}</button>
            <button type="button" onClick={resetForm} className="btn-ghost">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-center text-ink-400 py-8 text-sm">Loading...</p>
      ) : coupons.length === 0 ? (
        <div className="card p-8 sm:p-12 text-center"><Tag size={32} className="mx-auto text-ink-300 mb-3" /><p className="text-ink-400 text-sm">No coupons yet.</p></div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card overflow-hidden hidden md:block">
            <table className="w-full text-sm">
              <thead className="bg-ink-50 text-ink-600 text-left">
                <tr><th className="px-4 py-3 font-medium">Code</th><th className="px-4 py-3 font-medium">Type</th><th className="px-4 py-3 font-medium">Value</th><th className="px-4 py-3 font-medium">Min Order</th><th className="px-4 py-3 font-medium">Active</th><th className="px-4 py-3 font-medium text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {coupons.map((coupon) => (
                  <tr key={coupon.id} className="hover:bg-ink-50">
                    <td className="px-4 py-3 font-mono font-medium text-ink-900">{coupon.code}</td>
                    <td className="px-4 py-3 capitalize">{coupon.type}</td>
                    <td className="px-4 py-3">{coupon.type === 'percent' ? `${coupon.value}%` : formatNaira(Number(coupon.value))}</td>
                    <td className="px-4 py-3 text-ink-500">{coupon.min_order ? formatNaira(Number(coupon.min_order)) : '—'}</td>
                    <td className="px-4 py-3"><span className={`badge ${coupon.active ? 'badge-green' : 'badge-red'}`}>{coupon.active ? 'Yes' : 'No'}</span></td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => { setForm({ code: coupon.code, type: coupon.type, value: String(coupon.value), min_order: coupon.min_order ? String(coupon.min_order) : '', active: coupon.active ?? true }); setEditingId(coupon.id); setShowForm(true); }} className="p-2 hover:bg-ink-100 rounded-lg"><Edit2 size={16} className="text-ink-500" /></button>
                        <button onClick={() => handleDelete(coupon.id)} className="p-2 hover:bg-red-50 rounded-lg"><Trash2 size={16} className="text-red-500" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {coupons.map((coupon) => (
              <div key={coupon.id} className="card p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="font-mono font-medium text-ink-900">{coupon.code}</p>
                    <p className="text-xs text-ink-400 capitalize">{coupon.type}: {coupon.type === 'percent' ? `${coupon.value}%` : formatNaira(Number(coupon.value))}</p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => { setForm({ code: coupon.code, type: coupon.type, value: String(coupon.value), min_order: coupon.min_order ? String(coupon.min_order) : '', active: coupon.active ?? true }); setEditingId(coupon.id); setShowForm(true); }} className="p-2 hover:bg-ink-100 rounded-lg"><Edit2 size={16} className="text-ink-500" /></button>
                    <button onClick={() => handleDelete(coupon.id)} className="p-2 hover:bg-red-50 rounded-lg"><Trash2 size={16} className="text-red-500" /></button>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className={`badge ${coupon.active ? 'badge-green' : 'badge-red'}`}>{coupon.active ? 'Active' : 'Inactive'}</span>
                  {coupon.min_order && <span className="text-xs text-ink-500">Min: {formatNaira(Number(coupon.min_order))}</span>}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
