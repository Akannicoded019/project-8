import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { Order } from '../types';
import { formatNaira, formatDate } from '../lib/format';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function Orders() {
  const { profile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    supabase
      .from('orders')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setOrders((data as Order[]) ?? []);
        setLoading(false);
      });
  }, [profile]);

  if (loading) return <LoadingSpinner size={32} />;

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 lg:px-8 py-6 sm:py-8">
      <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-900 mb-5 sm:mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          message="When you place an order, it will appear here."
          action={<Link to="/shop" className="btn-primary">Start Shopping</Link>}
        />
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="card p-4 sm:p-6 flex items-center justify-between hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="bg-ink-100 p-2.5 sm:p-3 rounded-lg flex-shrink-0">
                  <Package size={20} className="text-ink-600 sm:hidden" />
                  <Package size={24} className="text-ink-600 hidden sm:block" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-ink-900 text-sm sm:text-base truncate">{order.order_number}</p>
                  <p className="text-xs sm:text-sm text-ink-500">{formatDate(order.created_at)}</p>
                  <div className="flex gap-2 mt-1">
                    <span className={`badge ${order.status === 'delivered' ? 'badge-green' : order.status === 'cancelled' ? 'badge-red' : 'badge-blue'}`}>
                      {order.status}
                    </span>
                    <span className={`badge ${order.payment_status === 'paid' ? 'badge-green' : 'badge-gold'}`}>
                      {order.payment_status}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
                <div className="text-right">
                  <p className="font-bold text-ink-900 text-sm sm:text-base">{formatNaira(order.total)}</p>
                  <p className="text-xs text-ink-400 hidden sm:block">{order.order_items?.length ?? 0} items</p>
                </div>
                <ChevronRight size={20} className="text-ink-300" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
