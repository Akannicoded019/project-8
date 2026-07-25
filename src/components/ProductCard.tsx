import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import type { Product } from '../types';
import { formatNaira } from '../lib/format';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();

  const discount = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  return (
    <div className="group card hover:shadow-md transition-shadow">
      <div className="relative overflow-hidden aspect-[3/4]">
        <Link to={`/product/${product.slug}`}>
          <img
            src={product.images[0] ?? 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=600'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </Link>
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-col gap-1">
          {product.on_sale && discount > 0 && (
            <span className="badge badge-red">-{discount}%</span>
          )}
          {product.new_arrival && (
            <span className="badge badge-blue">New</span>
          )}
          {product.best_seller && (
            <span className="badge badge-gold">Best Seller</span>
          )}
        </div>
        <button
          onClick={() => addToCart(product, product.sizes[0] ?? 'One Size', product.colors[0] ?? 'Default')}
          className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 bg-white/90 backdrop-blur p-2 sm:p-2.5 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white active:scale-95"
          title="Quick add"
          aria-label="Quick add to cart"
        >
          <ShoppingCart size={16} className="text-ink-900 sm:hidden" />
          <ShoppingCart size={18} className="text-ink-900 hidden sm:block" />
        </button>
      </div>
      <div className="p-3 sm:p-4">
        <Link to={`/product/${product.slug}`}>
          <h3 className="font-medium text-ink-900 hover:text-gold-600 transition-colors line-clamp-1 text-sm sm:text-base">
            {product.name}
          </h3>
        </Link>
        {product.brand && (
          <p className="text-xs sm:text-sm text-ink-400 mt-0.5">{product.brand.name}</p>
        )}
        <div className="flex items-center gap-1 mt-1.5">
          <Star size={13} className="fill-gold-400 text-gold-400" />
          <span className="text-xs sm:text-sm text-ink-500">{product.rating} ({product.rating_count})</span>
        </div>
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <span className="text-base sm:text-lg font-semibold text-ink-900">{formatNaira(product.price)}</span>
          {product.compare_at_price && (
            <span className="text-xs sm:text-sm text-ink-400 line-through">{formatNaira(product.compare_at_price)}</span>
          )}
        </div>
        {product.stock <= 5 && product.stock > 0 && (
          <p className="text-xs text-red-600 mt-1">Only {product.stock} left!</p>
        )}
        {product.stock === 0 && (
          <p className="text-xs text-red-600 mt-1">Out of stock</p>
        )}
      </div>
    </div>
  );
}
