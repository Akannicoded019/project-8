import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Order } from '../types';
import { formatNaira, formatDateTime } from '../lib/format';
import LoadingSpinner from '../components/LoadingSpinner';

export default function OrderConfirmation() {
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

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
      <div className="text-center mb-6 sm:mb-8">
        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 size={32} className="text-green-600 sm:hidden" />
          <CheckCircle2 size={40} className="text-green-600 hidden sm:block" />
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-900 mb-2">Order Confirmed!</h1>
        <p className="text-ink-500 text-sm sm:text-base">Thank you for your purchase. Your order has been placed successfully.</p>
      </div>

      {order && (
        <div className="card p-4 sm:p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-ink-100">
            <div>
              <p className="text-xs sm:text-sm text-ink-400">Order Number</p>
              <p className="font-semibold text-ink-900 text-sm sm:text-base">{order.order_number}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-ink-400">Date</p>
              <p className="font-semibold text-ink-900 text-sm sm:text-base">{formatDateTime(order.created_at)}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-ink-400">Payment</p>
              <p className={`font-semibold text-sm sm:text-base ${order.payment_status === 'paid' ? 'text-green-600' : 'text-gold-600'}`}>
                {order.payment_status === 'paid' ? 'Paid' : 'Pending'}
              </p>
            </div>
          </div>

          <div className="space-y-3 mb-6">
            {order.order_items?.map((item) => (
              <div key={item.id} className="flex gap-3 sm:gap-4">
                <img src={item.image_url ?? ''} alt={item.name} className="w-14 h-16 sm:w-16 sm:h-20 object-cover rounded-lg flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-ink-900 text-sm sm:text-base">{item.name}</p>
                  <p className="text-xs sm:text-sm text-ink-400">{item.size} | {item.color} | Qty: {item.quantity}</p>
                  <p className="font-medium text-ink-900 text-sm sm:text-base">{formatNaira(item.subtotal)}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-ink-100 pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-ink-500">Subtotal</span><span>{formatNaira(order.subtotal)}</span></div>
            {order.discount > 0 && (
              <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatNaira(order.discount)}</span></div>
            )}
            <div className="flex justify-between"><span className="text-ink-500">Shipping</span><span>{order.shipping === 0 ? 'Free' : formatNaira(order.shipping)}</span></div>
            <div className="flex justify-between text-base font-bold pt-2 border-t border-ink-100"><span>Total</span><span>{formatNaira(order.total)}</span></div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3 sm:gap-4 justify-center">
        <Link to="/orders" className="btn-primary">
          <Package size={18} className="mr-2" /> View Orders
        </Link>
        <Link to="/shop" className="btn-outline">
          Continue Shopping <ArrowRight size={18} className="ml-2" />
        </Link>
      </div>
    </div>
  );
}
