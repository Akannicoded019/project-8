import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, Check, MapPin, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { Address } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function Addresses() {
  const { profile } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    full_name: '', phone: '', line1: '', line2: '', city: '', state: '', postal_code: '', is_default: false,
  });

  const fetchAddresses = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', profile.id)
      .order('is_default', { ascending: false });
    setAddresses((data as Address[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchAddresses();
  }, [profile]);

  const resetForm = () => {
    setForm({ full_name: '', phone: '', line1: '', line2: '', city: '', state: '', postal_code: '', is_default: false });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    if (form.is_default) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_id', profile.id);
    }

    if (editingId) {
      await supabase.from('addresses').update(form).eq('id', editingId);
    } else {
      await supabase.from('addresses').insert({ ...form, user_id: profile.id });
    }
    resetForm();
    fetchAddresses();
  };

  const handleEdit = (addr: Address) => {
    setForm({
      full_name: addr.full_name, phone: addr.phone, line1: addr.line1,
      line2: addr.line2 ?? '', city: addr.city, state: addr.state,
      postal_code: addr.postal_code ?? '', is_default: addr.is_default ?? false,
    });
    setEditingId(addr.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('addresses').delete().eq('id', id);
    fetchAddresses();
  };

  if (loading) return <LoadingSpinner size={32} />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
      <div className="flex items-center justify-between mb-6 sm:mb-8 gap-4">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-900">My Addresses</h1>
        {!showForm && (
          <button onClick={() => setShowForm(true)} className="btn-primary text-xs sm:text-sm whitespace-nowrap">
            <Plus size={16} className="mr-1.5" /> <span className="hidden sm:inline">Add Address</span><span className="sm:hidden">Add</span>
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-ink-900 text-sm sm:text-base">{editingId ? 'Edit Address' : 'New Address'}</h2>
            <button type="button" onClick={resetForm}><X size={20} className="text-ink-400" /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Full Name</label>
              <input type="text" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Phone</label>
              <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-ink-700 mb-1">Address Line 1</label>
              <input type="text" required value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-ink-700 mb-1">Address Line 2 (Optional)</label>
              <input type="text" value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">City</label>
              <input type="text" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">State</label>
              <input type="text" required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Postal Code (Optional)</label>
              <input type="text" value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} className="input-field" />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input type="checkbox" id="is_default" checked={form.is_default} onChange={(e) => setForm({ ...form, is_default: e.target.checked })} />
              <label htmlFor="is_default" className="text-sm text-ink-700">Set as default address</label>
            </div>
          </div>
          <div className="flex gap-3 mt-5 sm:mt-6">
            <button type="submit" className="btn-primary"><Check size={18} className="mr-2" /> {editingId ? 'Update' : 'Save'}</button>
            <button type="button" onClick={resetForm} className="btn-ghost">Cancel</button>
          </div>
        </form>
      )}

      {addresses.length === 0 && !showForm ? (
        <EmptyState
          icon={MapPin}
          title="No addresses saved"
          message="Add a shipping address to speed up checkout."
          action={<button onClick={() => setShowForm(true)} className="btn-primary"><Plus size={18} className="mr-2" /> Add Address</button>}
        />
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {addresses.map((addr) => (
            <div key={addr.id} className="card p-4 sm:p-6 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <p className="font-medium text-ink-900 text-sm sm:text-base">{addr.full_name}</p>
                  {addr.is_default && <span className="badge badge-gold">Default</span>}
                </div>
                <p className="text-xs sm:text-sm text-ink-500">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
                <p className="text-xs sm:text-sm text-ink-500">{addr.city}, {addr.state}, {addr.country ?? 'Nigeria'}</p>
                <p className="text-xs sm:text-sm text-ink-500">{addr.phone}</p>
              </div>
              <div className="flex gap-1.5 flex-shrink-0">
                <button onClick={() => handleEdit(addr)} className="p-2 hover:bg-ink-50 rounded-lg active:scale-95"><Edit2 size={16} className="text-ink-500" /></button>
                <button onClick={() => handleDelete(addr.id)} className="p-2 hover:bg-red-50 rounded-lg active:scale-95"><Trash2 size={16} className="text-red-500" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
