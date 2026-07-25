import { useState } from 'react';
import { User, Mail, Phone, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

export default function Account() {
  const { profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!profile) return null;

  const handleSave = async () => {
    setSaving(true);
    await supabase
      .from('profiles')
      .update({ full_name: fullName, phone, updated_at: new Date().toISOString() })
      .eq('id', profile.id);
    await refreshProfile();
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 sm:py-8">
      <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-900 mb-6 sm:mb-8">My Account</h1>

      <div className="card p-4 sm:p-6 mb-4 sm:mb-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gold-100 flex items-center justify-center font-serif text-xl sm:text-2xl font-bold text-gold-700 flex-shrink-0">
            {(profile.full_name ?? profile.email).charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-ink-900 truncate">{profile.full_name || 'No name set'}</p>
            <p className="text-sm text-ink-500 truncate">{profile.email}</p>
            <span className={`badge mt-1 ${profile.role === 'admin' ? 'badge-gold' : 'badge-ink'}`}>
              {profile.role ?? 'customer'}
            </span>
          </div>
        </div>
      </div>

      <div className="card p-4 sm:p-6">
        <h2 className="font-semibold text-ink-900 mb-4 text-sm sm:text-base">Edit Profile</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1.5">Full Name</label>
            <div className="relative">
              <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1.5">Email (read-only)</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="email"
                value={profile.email}
                disabled
                className="input-field pl-10 bg-ink-50 text-ink-400"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1.5">Phone</label>
            <div className="relative">
              <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field pl-10"
                placeholder="+234..."
              />
            </div>
          </div>
          <button onClick={handleSave} disabled={saving} className="btn-primary w-full sm:w-auto">
            {saving ? 'Saving...' : <><Save size={18} className="mr-2" /> Save Changes</>}
          </button>
          {saved && <p className="text-sm text-green-600">Profile updated successfully!</p>}
        </div>
      </div>
    </div>
  );
}
