import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Users, ShoppingCart, Tag, AlertTriangle, DollarSign, ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { formatNaira, formatDate } from '../../lib/format';
import type { Product, Order, Profile } from '../../types';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, orders: 0, users: 0, revenue: 0, lowStock: 0 });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('products').select('id, stock, low_stock_threshold, price, status'),
      supabase.from('orders').select('id, total, status, payment_status, order_number, created_at').order('created_at', { ascending: false }).limit(8),
      supabase.from('profiles').select('id, role'),
    ]).then(([prodRes, orderRes, profileRes]) => {
      const products = (prodRes.data as Product[]) ?? [];
      const orders = (orderRes.data as Order[]) ?? [];
      const profiles = (profileRes.data as Profile[]) ?? [];

      const revenue = orders.filter((o) => o.payment_status === 'paid').reduce((s, o) => s + Number(o.total), 0);
      const lowStock = products.filter((p) => p.stock <= (p.low_stock_threshold ?? 5));

      setStats({
        products: products.length,
        orders: orders.length,
        users: profiles.length,
        revenue,
        lowStock: lowStock.length,
      });
      setRecentOrders(orders);
      setLowStockProducts(lowStock.slice(0, 6));
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center py-12"><p className="text-ink-500 text-sm">Loading dashboard...</p></div>;
  }

  const statCards = [
    { label: 'Total Revenue', value: formatNaira(stats.revenue), icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Products', value: stats.products, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Orders', value: stats.orders, icon: ShoppingCart, color: 'text-gold-600', bg: 'bg-gold-50' },
    { label: 'Users', value: stats.users, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  const quickLinks = [
    { to: '/admin/users', label: 'User Management', desc: 'Roles, profiles & customer accounts', icon: Users },
    { to: '/admin/catalog', label: 'Product Catalog', desc: 'Manage products, categories & brands', icon: Package },
    { to: '/admin/orders', label: 'Orders', desc: 'View and manage all orders', icon: ShoppingCart },
    { to: '/admin/coupons', label: 'Coupons', desc: 'Create and manage discount codes', icon: Tag },
  ];

  return (
    <div>
      <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-900 mb-5 sm:mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="card p-4 sm:p-5">
            <div className={`w-9 h-9 sm:w-10 sm:h-10 ${stat.bg} rounded-lg flex items-center justify-center mb-2 sm:mb-3`}>
              <stat.icon size={18} className={stat.color + ' sm:hidden'} />
              <stat.icon size={20} className={stat.color + ' hidden sm:block'} />
            </div>
            <p className="text-xl sm:text-2xl font-bold text-ink-900 truncate">{stat.value}</p>
            <p className="text-xs sm:text-sm text-ink-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h2 className="font-semibold text-ink-900 text-sm sm:text-base">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs sm:text-sm text-gold-600 hover:text-gold-700 flex items-center gap-1 whitespace-nowrap">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="space-y-2 sm:space-y-3">
            {recentOrders.length === 0 ? (
              <p className="text-sm text-ink-400">No orders yet.</p>
            ) : (
              recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between text-sm py-2 border-b border-ink-100 last:border-0 gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-ink-900 truncate">{order.order_number}</p>
                    <p className="text-xs text-ink-400">{formatDate(order.created_at)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-medium text-xs sm:text-sm">{formatNaira(order.total)}</p>
                    <span className={`badge ${order.payment_status === 'paid' ? 'badge-green' : 'badge-gold'}`}>{order.payment_status}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card p-4 sm:p-6">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h2 className="font-semibold text-ink-900 flex items-center gap-2 text-sm sm:text-base">
              <AlertTriangle size={18} className="text-gold-500" /> Low Stock Alerts
            </h2>
            <Link to="/admin/catalog" className="text-xs sm:text-sm text-gold-600 hover:text-gold-700 flex items-center gap-1 whitespace-nowrap">
              Manage <ArrowRight size={14} />
            </Link>
          </div>
          <div className="space-y-2 sm:space-y-3">
            {lowStockProducts.length === 0 ? (
              <p className="text-sm text-ink-400">All products are well stocked.</p>
            ) : (
              lowStockProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between text-sm py-2 border-b border-ink-100 last:border-0 gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-ink-900 truncate">{product.name}</p>
                    <p className="text-xs text-ink-400">SKU: {product.sku ?? 'N/A'}</p>
                  </div>
                  <span className={`badge flex-shrink-0 ${product.stock === 0 ? 'badge-red' : 'badge-gold'}`}>{product.stock} left</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {quickLinks.map((link) => (
          <Link key={link.to} to={link.to} className="card p-4 sm:p-6 hover:shadow-md transition-shadow group">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-ink-100 rounded-lg flex items-center justify-center mb-2 sm:mb-3 group-hover:bg-gold-50 transition-colors">
              <link.icon size={18} className="text-ink-600 group-hover:text-gold-600 transition-colors sm:hidden" />
              <link.icon size={20} className="text-ink-600 group-hover:text-gold-600 transition-colors hidden sm:block" />
            </div>
            <h3 className="font-semibold text-ink-900 mb-0.5 sm:mb-1 text-sm sm:text-base">{link.label}</h3>
            <p className="text-xs sm:text-sm text-ink-500 line-clamp-2">{link.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
