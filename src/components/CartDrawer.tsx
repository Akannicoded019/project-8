import { Link } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatNaira } from '../lib/format';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, updateQuantity, removeFromCart, subtotal, totalItems } = useCart();

  const shipping = subtotal >= 50000 ? 0 : 2500;
  const total = subtotal + shipping;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white z-[70] shadow-2xl flex flex-col transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Shopping cart"
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-ink-100 flex-shrink-0">
          <h2 className="font-serif text-lg font-bold text-ink-900 flex items-center gap-2">
            <ShoppingBag size={20} className="text-gold-600" />
            Cart ({totalItems})
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-ink-50 rounded-lg transition-colors"
            aria-label="Close cart"
          >
            <X size={20} className="text-ink-600" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <ShoppingBag size={48} className="text-ink-300 mb-4" />
            <p className="text-ink-500 text-sm mb-4">Your cart is empty</p>
            <Link
              to="/shop"
              onClick={onClose}
              className="btn-primary text-sm"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-auto px-4 py-3 space-y-3">
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.size}-${item.color}`}
                  className="flex gap-3 pb-3 border-b border-ink-50 last:border-0"
                >
                  <Link to={`/product/${item.product.slug}`} onClick={onClose} className="flex-shrink-0">
                    <img
                      src={item.product.images[0] ?? ''}
                      alt={item.product.name}
                      className="w-16 h-20 object-cover rounded-lg"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.product.slug}`}
                      onClick={onClose}
                      className="font-medium text-ink-900 hover:text-gold-600 transition-colors text-sm line-clamp-1"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-xs text-ink-400 mt-0.5">
                      {item.size !== 'One Size' && item.size}
                      {item.size !== 'One Size' && item.color !== 'Default' && ' | '}
                      {item.color !== 'Default' && item.color}
                    </p>
                    <p className="text-sm font-semibold text-ink-900 mt-1">{formatNaira(item.product.price)}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-ink-200 rounded-lg">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity - 1)}
                          className="px-2 py-1 hover:bg-ink-50 rounded-l-lg active:scale-95"
                          aria-label="Decrease"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-2.5 py-1 text-xs font-medium min-w-[1.75rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity + 1)}
                          className="px-2 py-1 hover:bg-ink-50 rounded-r-lg active:scale-95"
                          aria-label="Increase"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product.id, item.size, item.color)}
                        className="text-red-500 hover:text-red-700 p-1"
                        aria-label="Remove"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-ink-100 px-4 py-4 flex-shrink-0 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-ink-500">Subtotal</span>
                <span className="font-medium">{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-500">Shipping</span>
                <span className="font-medium">{shipping === 0 ? 'Free' : formatNaira(shipping)}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2 border-t border-ink-100">
                <span>Total</span>
                <span className="text-ink-900">{formatNaira(total)}</span>
              </div>
              <Link
                to="/cart"
                onClick={onClose}
                className="btn-ghost w-full justify-center"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={onClose}
                className="btn-primary w-full"
              >
                Checkout <ArrowRight size={16} className="ml-2" />
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
