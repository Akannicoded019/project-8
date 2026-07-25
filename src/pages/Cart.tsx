import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatNaira } from '../lib/format';
import EmptyState from '../components/EmptyState';

export default function Cart() {
  const { items, updateQuantity, removeFromCart, subtotal, totalItems } = useCart();
  const navigate = useNavigate();

  const shipping = subtotal >= 50000 ? 0 : 2500;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-900 mb-6 sm:mb-8">Shopping Cart</h1>
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          message="Browse our collection and add items to your cart."
          action={<Link to="/shop" className="btn-primary">Start Shopping</Link>}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-6 sm:py-8">
      <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-ink-900 mb-5 sm:mb-8">
        Shopping Cart ({totalItems} {totalItems === 1 ? 'item' : 'items'})
      </h1>

      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3 sm:space-y-4">
          {items.map((item) => (
            <div key={`${item.product.id}-${item.size}-${item.color}`} className="card p-3 sm:p-4 flex gap-3 sm:gap-4">
              <Link to={`/product/${item.product.slug}`} className="flex-shrink-0">
                <img
                  src={item.product.images[0] ?? ''}
                  alt={item.product.name}
                  className="w-20 h-24 sm:w-24 sm:h-32 object-cover rounded-lg"
                />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/product/${item.product.slug}`}>
                  <h3 className="font-medium text-ink-900 hover:text-gold-600 transition-colors text-sm sm:text-base truncate">{item.product.name}</h3>
                </Link>
                <p className="text-xs sm:text-sm text-ink-400 mt-1">
                  {item.size !== 'One Size' && `Size: ${item.size}`}
                  {item.size !== 'One Size' && item.color !== 'Default' && ' | '}
                  {item.color !== 'Default' && `Color: ${item.color}`}
                </p>
                <p className="text-base sm:text-lg font-semibold text-ink-900 mt-2">{formatNaira(item.product.price)}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-ink-200 rounded-lg">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity - 1)}
                      className="px-2.5 py-1.5 hover:bg-ink-50 rounded-l-lg active:scale-95"
                      aria-label="Decrease"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="px-3 py-1.5 text-sm font-medium min-w-[2.5rem] text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity + 1)}
                      className="px-2.5 py-1.5 hover:bg-ink-50 rounded-r-lg active:scale-95"
                      aria-label="Increase"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product.id, item.size, item.color)}
                    className="text-red-500 hover:text-red-700 text-xs sm:text-sm flex items-center gap-1"
                  >
                    <Trash2 size={14} /> <span className="hidden sm:inline">Remove</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card p-4 sm:p-6 lg:sticky lg:top-20">
            <h2 className="font-serif text-lg sm:text-xl font-bold text-ink-900 mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-500">Subtotal</span>
                <span className="font-medium">{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Shipping</span>
                <span className="font-medium">{shipping === 0 ? 'Free' : formatNaira(shipping)}</span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-gold-600">Add {formatNaira(50000 - subtotal)} more for free shipping</p>
              )}
              <div className="border-t border-ink-100 pt-3 flex justify-between text-base">
                <span className="font-semibold">Total</span>
                <span className="font-bold text-ink-900">{formatNaira(total)}</span>
              </div>
            </div>
            <button
              onClick={() => navigate('/checkout')}
              className="btn-primary w-full mt-5 sm:mt-6"
            >
              Proceed to Checkout <ArrowRight size={18} className="ml-2" />
            </button>
            <Link to="/shop" className="btn-ghost w-full mt-3 justify-center">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
