import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Order } from '../types';
import { formatNaira, formatDateTime } from '../lib/format';
import LoadingSpinner from '../components/LoadingSpinner';

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        setOrder(data as Order | null);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <LoadingSpinner size={32} />;

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <h1 className="text-xl sm:text-2xl font-semibold mb-4">Order not found</h1>
        <Link to="/orders" className="btn-primary">Back to Orders</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-4 lg:px-8 py-6 sm:py-8">
      <Link to="/orders" className="flex items-center gap-2 text-sm text-ink-500 hover:text-ink-900 mb-4 sm:mb-6">
        <ArrowLeft size={16} /> Back to Orders
      </Link>

      <div className="flex items-center gap-3 mb-6 sm:mb-8">
        <Package size={24} className="text-gold-500 sm:hidden" />
        <Package size={28} className="text-gold-500 hidden sm:block" />
        <div>
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-ink-900">{order.order_number}</h1>
          <p className="text-xs sm:text-sm text-ink-500">{formatDateTime(order.created_at)}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
        <div className="md:col-span-2 card p-4 sm:p-6">
          <h2 className="font-semibold text-ink-900 mb-4 text-sm sm:text-base">Items</h2>
          <div className="space-y-4">
            {order.order_items?.map((item) => (
              <div key={item.id} className="flex gap-3 sm:gap-4 pb-4 border-b border-ink-100 last:border-0">
                <img src={item.image_url ?? ''} alt={item.name} className="w-14 h-16 sm:w-16 sm:h-20 object-cover rounded-lg flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-ink-900 text-sm sm:text-base">{item.name}</p>
                  <p className="text-xs sm:text-sm text-ink-400">{item.size} | {item.color} | Qty: {item.quantity}</p>
                  <p className="font-medium text-ink-900 mt-1 text-sm sm:text-base">{formatNaira(item.subtotal)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 sm:space-y-6">
          <div className="card p-4 sm:p-6">
            <h2 className="font-semibold text-ink-900 mb-3 sm:mb-4 text-sm sm:text-base">Order Status</h2>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-ink-500">Status</span>
                <span className={`badge ${order.status === 'delivered' ? 'badge-green' : order.status === 'cancelled' ? 'badge-red' : 'badge-blue'}`}>
                  {order.status}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-ink-500">Payment</span>
                <span className={`badge ${order.payment_status === 'paid' ? 'badge-green' : 'badge-gold'}`}>
                  {order.payment_status}
                </span>
              </div>
            </div>
          </div>

          <div className="card p-4 sm:p-6">
            <h2 className="font-semibold text-ink-900 mb-3 sm:mb-4 text-sm sm:text-base">Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-ink-500">Subtotal</span><span>{formatNaira(order.subtotal)}</span></div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatNaira(order.discount)}</span></div>
              )}
              <div className="flex justify-between"><span className="text-ink-500">Shipping</span><span>{order.shipping === 0 ? 'Free' : formatNaira(order.shipping)}</span></div>
              <div className="flex justify-between text-base font-bold pt-2 border-t border-ink-100"><span>Total</span><span>{formatNaira(order.total)}</span></div>
            </div>
          </div>

          {order.shipping_address && (
            <div className="card p-4 sm:p-6">
              <h2 className="font-semibold text-ink-900 mb-2 sm:mb-3 text-sm sm:text-base">Shipping Address</h2>
              <div className="text-xs sm:text-sm text-ink-600 space-y-1">
                <p className="font-medium">{(order.shipping_address as Record<string, string>).full_name}</p>
                <p>{(order.shipping_address as Record<string, string>).line1}</p>
                <p>{(order.shipping_address as Record<string, string>).city}, {(order.shipping_address as Record<string, string>).state}</p>
                <p>{(order.shipping_address as Record<string, string>).country ?? 'Nigeria'}</p>
                <p>{(order.shipping_address as Record<string, string>).phone}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
