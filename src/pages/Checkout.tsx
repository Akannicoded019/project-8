import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Tag, Check, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatNaira, generateOrderNumber } from '../lib/format';
import type { Address, Coupon } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Checkout() {
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();
  const { profile } = useAuth();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loadingAddresses, setLoadingAddresses] = useState(true);

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const [customerNote, setCustomerNote] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const shipping = subtotal >= 50000 ? 0 : 2500;
  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'percent') {
      discount = Math.round((subtotal * Number(appliedCoupon.value)) / 100);
    } else {
      discount = Number(appliedCoupon.value);
    }
  }
  const total = Math.max(0, subtotal - discount) + shipping;

  useEffect(() => {
    if (!profile) {
      navigate('/login');
      return;
    }
    supabase
      .from('addresses')
      .select('*')
      .eq('user_id', profile.id)
      .order('is_default', { ascending: false })
      .then(({ data }) => {
        const addrs = (data as Address[]) ?? [];
        setAddresses(addrs);
        if (addrs.length > 0) {
          setSelectedAddressId(addrs[0].id);
        }
        setLoadingAddresses(false);
      });
  }, [profile, navigate]);

  const applyCoupon = async () => {
    if (!couponCode) return;
    setCouponLoading(true);
    setCouponError('');
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', couponCode.toUpperCase())
      .eq('active', true)
      .maybeSingle();
    if (error || !data) {
      setCouponError('Invalid or expired coupon code');
      setAppliedCoupon(null);
    } else {
      const coupon = data as Coupon;
      if (coupon.min_order && subtotal < Number(coupon.min_order)) {
        setCouponError(`Minimum order of ${formatNaira(Number(coupon.min_order))} required`);
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon(coupon);
      }
    }
    setCouponLoading(false);
  };

  const handlePlaceOrder = async () => {
    if (!profile) return;
    if (items.length === 0) return;
    if (!selectedAddressId) {
      setError('Please select a shipping address');
      return;
    }

    setPlacing(true);
    setError('');

    const selectedAddress = addresses.find((a) => a.id === selectedAddressId);
    if (!selectedAddress) {
      setError('Invalid address selected');
      setPlacing(false);
      return;
    }

    const orderNumber = generateOrderNumber();

    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: profile.id,
        order_number: orderNumber,
        status: 'pending',
        subtotal,
        discount,
        shipping,
        tax: 0,
        total,
        currency: 'NGN',
        coupon_code: appliedCoupon?.code ?? null,
        payment_method: 'paystack',
        payment_status: 'unpaid',
        shipping_address: {
          full_name: selectedAddress.full_name,
          phone: selectedAddress.phone,
          line1: selectedAddress.line1,
          line2: selectedAddress.line2,
          city: selectedAddress.city,
          state: selectedAddress.state,
          postal_code: selectedAddress.postal_code,
          country: selectedAddress.country ?? 'Nigeria',
        },
        customer_note: customerNote || null,
      })
      .select()
      .single();

    if (orderError || !orderData) {
      setError('Failed to place order. Please try again.');
      setPlacing(false);
      return;
    }

    const orderId = orderData.id;
    const orderItems = items.map((item) => ({
      order_id: orderId,
      product_id: item.product.id,
      name: item.product.name,
      image_url: item.product.images[0] ?? null,
      size: item.size,
      color: item.color,
      price: item.product.price,
      quantity: item.quantity,
      subtotal: item.product.price * item.quantity,
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
    if (itemsError) {
      console.error('Error creating order items:', itemsError);
    }

    const paystackKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
    const paystackPop = (window as Window & { PaystackPop?: { setup: (config: Record<string, unknown>) => { openIframe: () => void } } }).PaystackPop;
    if (paystackKey && paystackPop) {
      const handler = paystackPop.setup({
        key: paystackKey,
        email: profile.email,
        amount: total * 100,
        currency: 'NGN',
        ref: orderNumber,
        callback: async () => {
          await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-paystack`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({ reference: orderNumber, orderId }),
          });
          clearCart();
          navigate(`/order-confirmation/${orderId}`);
        },
        onClose: () => {
          setPlacing(false);
          navigate(`/order-confirmation/${orderId}`);
        },
      });
      handler.openIframe();
    } else {
      clearCart();
      navigate(`/order-confirmation/${orderId}`);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 sm:py-16 text-center">
        <h1 className="text-xl sm:text-2xl font-semibold mb-4">Your cart is empty</h1>
        <Link to="/shop" className="btn-primary">Start Shopping</Link>
      </div>
    );
  }

  if (loadingAddresses) return <LoadingSpinner size={32} />;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-6 sm:py-8">
      <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-ink-900 mb-5 sm:mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Left: forms */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          {addresses.length === 0 ? (
            <div className="card p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-3">
                <MapPin size={20} className="text-gold-500" />
                <h2 className="font-semibold text-ink-900 text-sm sm:text-base">Shipping Address</h2>
              </div>
              <p className="text-ink-500 text-sm mb-4">You need a shipping address to checkout.</p>
              <Link to="/addresses" className="btn-primary">Add Address</Link>
            </div>
          ) : (
            <div className="card p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-4">
                <MapPin size={20} className="text-gold-500" />
                <h2 className="font-semibold text-ink-900 text-sm sm:text-base">Shipping Address</h2>
              </div>
              <div className="space-y-2 sm:space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`block p-3 sm:p-4 border rounded-lg cursor-pointer transition-all ${selectedAddressId === addr.id ? 'border-gold-400 bg-gold-50' : 'border-ink-200 hover:border-ink-400'}`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="address"
                        value={addr.id}
                        checked={selectedAddressId === addr.id}
                        onChange={(e) => setSelectedAddressId(e.target.value)}
                        className="mt-1 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-ink-900 text-sm">{addr.full_name}</p>
                        <p className="text-sm text-ink-500">{addr.line1}, {addr.city}, {addr.state}, {addr.country ?? 'Nigeria'}</p>
                        <p className="text-sm text-ink-500">{addr.phone}</p>
                      </div>
                    </div>
                  </label>
                ))}
                <Link to="/addresses" className="text-sm text-gold-600 hover:text-gold-700 font-medium">+ Add new address</Link>
              </div>
            </div>
          )}

          <div className="card p-4 sm:p-6">
            <h2 className="font-semibold text-ink-900 mb-3 sm:mb-4 text-sm sm:text-base">Order Notes (Optional)</h2>
            <textarea
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              rows={3}
              placeholder="Special delivery instructions..."
              className="input-field"
            />
          </div>

          <div className="card p-4 sm:p-6">
            <h2 className="font-semibold text-ink-900 mb-3 sm:mb-4 text-sm sm:text-base">Payment Method</h2>
            <div className="flex items-center gap-3 p-3 sm:p-4 border border-gold-400 bg-gold-50 rounded-lg">
              <CreditCard size={20} className="text-gold-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="font-medium text-ink-900 text-sm">Paystack</p>
                <p className="text-xs sm:text-sm text-ink-500">Secure payment with card or bank transfer</p>
              </div>
              <Check size={20} className="text-gold-600 ml-auto flex-shrink-0" />
            </div>
          </div>
        </div>

        {/* Right: summary */}
        <div className="lg:col-span-1">
          <div className="card p-4 sm:p-6 lg:sticky lg:top-20">
            <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-900 mb-4">Order Summary</h2>

            <div className="space-y-3 mb-4 max-h-48 overflow-auto">
              {items.map((item) => (
                <div key={`${item.product.id}-${item.size}-${item.color}`} className="flex gap-3 text-sm">
                  <img src={item.product.images[0] ?? ''} alt={item.product.name} className="w-10 h-12 sm:w-12 sm:h-16 object-cover rounded flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-ink-900 line-clamp-1">{item.product.name}</p>
                    <p className="text-xs text-ink-400">{item.size} | {item.color} | Qty: {item.quantity}</p>
                    <p className="font-medium text-ink-900">{formatNaira(item.product.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-ink-100 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-500">Subtotal</span>
                <span className="font-medium">{formatNaira(subtotal)}</span>
              </div>

              {appliedCoupon ? (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({appliedCoupon.code})</span>
                  <span className="font-medium">-{formatNaira(discount)}</span>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Coupon code"
                    className="flex-1 min-w-0 px-3 py-1.5 border border-ink-200 rounded-lg text-sm"
                  />
                  <button
                    onClick={applyCoupon}
                    disabled={couponLoading}
                    className="px-3 sm:px-4 py-1.5 bg-ink-900 text-white rounded-lg text-sm hover:bg-ink-800 whitespace-nowrap"
                  >
                    {couponLoading ? '...' : 'Apply'}
                  </button>
                </div>
              )}
              {couponError && <p className="text-xs text-red-600">{couponError}</p>}

              <div className="flex justify-between">
                <span className="text-ink-500">Shipping</span>
                <span className="font-medium">{shipping === 0 ? 'Free' : formatNaira(shipping)}</span>
              </div>
              <div className="border-t border-ink-100 pt-2 flex justify-between text-base">
                <span className="font-semibold">Total</span>
                <span className="font-bold text-ink-900">{formatNaira(total)}</span>
              </div>
            </div>

            {error && <p className="text-sm text-red-600 mt-4">{error}</p>}

            <button
              onClick={handlePlaceOrder}
              disabled={placing || addresses.length === 0}
              className="btn-primary w-full mt-5 sm:mt-6"
            >
              {placing ? 'Processing...' : <>Place Order <Tag size={16} className="ml-2" /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
