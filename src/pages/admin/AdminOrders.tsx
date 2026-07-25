import { useEffect, useState, useCallback } from 'react';
import { Search, Eye, ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { formatNaira, formatDate } from '../../lib/format';
import type { Order } from '../../types';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [count, setCount] = useState(0);
  const pageSize = 20;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('orders').select('*', { count: 'exact' });
    if (search) {
      query = query.ilike('order_number', `%${search}%`);
    }
    if (statusFilter) {
      query = query.eq('status', statusFilter);
    }
    query = query.range(page * pageSize, (page + 1) * pageSize - 1).order('created_at', { ascending: false });
    const { data, count: total } = await query;
    setOrders((data as Order[]) ?? []);
    setCount(total ?? 0);
    setLoading(false);
  }, [search, statusFilter, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const totalPages = Math.ceil(count / pageSize);

  return (
    <div>
      <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-900 mb-5 sm:mb-8">Orders</h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} placeholder="Search order number..." className="input-field pl-10" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }} className="px-3 py-2.5 border border-ink-200 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-400">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : orders.length === 0 ? (
        <EmptyState icon={ShoppingCart} title="No orders found" message="Orders will appear here when customers place them." />
      ) : (
        <>
          {/* Desktop table */}
          <div className="card overflow-hidden hidden md:block">
            <table className="w-full text-sm">
              <thead className="bg-ink-50 text-ink-600 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-ink-50">
                    <td className="px-4 py-3"><p className="font-medium text-ink-900">{order.order_number}</p><p className="text-xs text-ink-400">{order.order_items?.length ?? 0} items</p></td>
                    <td className="px-4 py-3 text-ink-500">{formatDate(order.created_at)}</td>
                    <td className="px-4 py-3 font-medium">{formatNaira(order.total)}</td>
                    <td className="px-4 py-3"><span className={`badge ${order.payment_status === 'paid' ? 'badge-green' : 'badge-gold'}`}>{order.payment_status}</span></td>
                    <td className="px-4 py-3">
                      <select value={order.status} onChange={(e) => updateStatus(order.id, e.target.value)} className="px-2 py-1 border border-ink-200 rounded text-xs bg-white">
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link to={`/orders/${order.id}`} className="inline-flex p-2 hover:bg-ink-100 rounded-lg"><Eye size={16} className="text-ink-500" /></Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="card p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="font-medium text-ink-900 truncate">{order.order_number}</p>
                    <p className="text-xs text-ink-400">{formatDate(order.created_at)} | {order.order_items?.length ?? 0} items</p>
                  </div>
                  <p className="font-bold text-ink-900 flex-shrink-0">{formatNaira(order.total)}</p>
                </div>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex gap-1.5">
                    <span className={`badge ${order.payment_status === 'paid' ? 'badge-green' : 'badge-gold'}`}>{order.payment_status}</span>
                    <select value={order.status} onChange={(e) => updateStatus(order.id, e.target.value)} className="px-2 py-1 border border-ink-200 rounded text-xs bg-white">
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <Link to={`/orders/${order.id}`} className="inline-flex p-2 hover:bg-ink-100 rounded-lg"><Eye size={16} className="text-ink-500" /></Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-ink-500">Page {page + 1} of {totalPages}</p>
          <div className="flex gap-2">
            <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="btn-ghost disabled:opacity-50"><ChevronLeft size={16} /></button>
            <button onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1} className="btn-ghost disabled:opacity-50"><ChevronRight size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
