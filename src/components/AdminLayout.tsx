import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';
import LoadingSpinner from './LoadingSpinner';

export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner size={32} />;

  if (!profile) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(profile.role as Role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export function AdminLayout() {
  const { profile } = useAuth();
  if (!profile || profile.role !== 'admin') return <Navigate to="/" replace />;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-6 sm:py-8">
      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 lg:gap-8">
        <aside className="lg:w-56 xl:w-64 flex-shrink-0">
          <div className="card p-3 sm:p-4 lg:sticky lg:top-20">
            <h2 className="font-serif text-base sm:text-lg font-bold text-ink-900 mb-3 px-2">Admin Panel</h2>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
              {[
                { to: '/admin', label: 'Dashboard', end: true },
                { to: '/admin/users', label: 'Users' },
                { to: '/admin/catalog', label: 'Catalog' },
                { to: '/admin/orders', label: 'Orders' },
                { to: '/admin/coupons', label: 'Coupons' },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-lg text-sm transition-colors whitespace-nowrap flex-shrink-0 lg:flex-shrink ${isActive ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-ink-50'}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>
        <div className="flex-1 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
