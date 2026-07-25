import { useEffect, useState, useCallback } from 'react';
import { UserPlus, Search, Mail, Shield, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ElementType } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../lib/format';
import type { Profile, Role } from '../../types';

const roleIcons: Record<Role, ElementType> = {
  customer: Mail,
  admin: Shield,
};

const roleColors: Record<Role, string> = {
  customer: 'badge-ink',
  admin: 'badge-gold',
};

export default function AdminUsers() {
  const { profile: currentUser } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [count, setCount] = useState(0);
  const pageSize = 20;

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ email: '', password: '', full_name: '', role: 'customer' as Role });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createSuccess, setCreateSuccess] = useState('');

  const [roleUpdating, setRoleUpdating] = useState<string | null>(null);
  const [roleError, setRoleError] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('profiles').select('*', { count: 'exact' });
    if (search) {
      query = query.or(`email.ilike.%${search}%,full_name.ilike.%${search}%`);
    }
    query = query.range(page * pageSize, (page + 1) * pageSize - 1).order('created_at', { ascending: false });
    const { data, count: totalCount } = await query;
    setUsers((data as Profile[]) ?? []);
    setCount(totalCount ?? 0);
    setLoading(false);
  }, [search, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSetRole = async (userId: string, role: Role) => {
    setRoleUpdating(userId);
    setRoleError('');
    try {
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-user-mgmt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ action: 'set_role', userId, role }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to update role');
      }
      setUsers(users.map((u) => (u.id === userId ? { ...u, role } : u)));
    } catch (err) {
      setRoleError(err instanceof Error ? err.message : 'Failed to update role');
    }
    setRoleUpdating(null);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    setCreateError('');
    setCreateSuccess('');
    try {
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-user-mgmt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          action: 'create_user',
          email: createForm.email,
          password: createForm.password,
          full_name: createForm.full_name,
          role: createForm.role,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create user');
      }
      setCreateSuccess(`Account created successfully for ${createForm.email}`);
      setCreateForm({ email: '', password: '', full_name: '', role: 'customer' });
      fetchUsers();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create user');
    }
    setCreateLoading(false);
  };

  const totalPages = Math.ceil(count / pageSize);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 sm:mb-8 gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-900">User Management</h1>
          <p className="text-ink-500 mt-0.5 text-sm sm:text-base">{count} total users</p>
        </div>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-primary self-start sm:self-auto">
          <UserPlus size={18} className="mr-2" /> Create User
        </button>
      </div>

      <div className="flex items-start gap-3 bg-blue-50 text-blue-700 p-3 sm:p-4 rounded-lg text-xs sm:text-sm mb-4 sm:mb-6">
        <Info size={18} className="flex-shrink-0 mt-0.5" />
        <p>Admins can promote a customer to admin or demote back to customer. All new registrations are customer accounts by default.</p>
      </div>

      {showCreate && (
        <form onSubmit={handleCreateUser} className="card p-4 sm:p-6 mb-4 sm:mb-6">
          <h2 className="font-semibold text-ink-900 mb-4 text-sm sm:text-base">Create New User</h2>
          {createError && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{createError}</div>}
          {createSuccess && <div className="bg-green-50 text-green-600 text-sm p-3 rounded-lg mb-4">{createSuccess}</div>}
          <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Full Name</label>
              <input type="text" value={createForm.full_name} onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Email</label>
              <input type="email" required value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Password</label>
              <input type="password" required minLength={6} value={createForm.password} onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">Role</label>
              <select value={createForm.role} onChange={(e) => setCreateForm({ ...createForm, role: e.target.value as Role })} className="input-field">
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-5 sm:mt-6">
            <button type="submit" disabled={createLoading} className="btn-primary">
              {createLoading ? 'Creating...' : 'Create User'}
            </button>
            <button type="button" onClick={() => setShowCreate(false)} className="btn-ghost">Cancel</button>
          </div>
        </form>
      )}

      {roleError && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{roleError}</div>}

      <div className="mb-4 relative max-w-full sm:max-w-sm">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          placeholder="Search by name or email..."
          className="input-field pl-10"
        />
      </div>

      {/* Desktop table */}
      <div className="card overflow-hidden hidden md:block">
        <table className="w-full text-sm">
          <thead className="bg-ink-50 text-ink-600 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {loading ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-ink-400">Loading...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-ink-400">No users found</td></tr>
            ) : (
              users.map((user) => {
                const Icon = roleIcons[user.role as Role] ?? Mail;
                const isSelf = user.id === currentUser?.id;
                return (
                  <tr key={user.id} className="hover:bg-ink-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gold-100 flex items-center justify-center font-medium text-gold-700 text-sm flex-shrink-0">
                          {(user.full_name ?? user.email).charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-ink-900 truncate">{user.full_name || 'No name'}</p>
                          <p className="text-xs text-ink-400 truncate">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${roleColors[user.role as Role] ?? 'badge-ink'}`}>
                        <Icon size={12} className="mr-1" /> {user.role ?? 'customer'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink-500">{formatDate(user.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <select
                        value={user.role ?? 'customer'}
                        disabled={isSelf || roleUpdating === user.id}
                        onChange={(e) => handleSetRole(user.id, e.target.value as Role)}
                        className="px-2 py-1.5 border border-ink-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-gold-400 disabled:opacity-50"
                      >
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
                      {isSelf && <span className="text-xs text-ink-400 ml-2">(you)</span>}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <p className="text-center text-ink-400 py-8">Loading...</p>
        ) : users.length === 0 ? (
          <p className="text-center text-ink-400 py-8">No users found</p>
        ) : (
          users.map((user) => {
            const Icon = roleIcons[user.role as Role] ?? Mail;
            const isSelf = user.id === currentUser?.id;
            return (
              <div key={user.id} className="card p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gold-100 flex items-center justify-center font-medium text-gold-700 flex-shrink-0">
                    {(user.full_name ?? user.email).charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-ink-900 truncate">{user.full_name || 'No name'}</p>
                    <p className="text-xs text-ink-400 truncate">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`badge ${roleColors[user.role as Role] ?? 'badge-ink'}`}>
                    <Icon size={12} className="mr-1" /> {user.role ?? 'customer'}
                  </span>
                  <select
                    value={user.role ?? 'customer'}
                    disabled={isSelf || roleUpdating === user.id}
                    onChange={(e) => handleSetRole(user.id, e.target.value as Role)}
                    className="px-2 py-1.5 border border-ink-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-gold-400 disabled:opacity-50"
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <p className="text-xs text-ink-400 mt-2">Joined {formatDate(user.created_at)}</p>
              </div>
            );
          })
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-ink-500">Page {page + 1} of {totalPages}</p>
          <div className="flex gap-2">
            <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="btn-ghost disabled:opacity-50">
              <ChevronLeft size={16} />
            </button>
            <button onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1} className="btn-ghost disabled:opacity-50">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
