import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { WishlistItem, Product } from '../types';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function Wishlist() {
  const { profile } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    if (!profile) return;
    const { data } = await supabase
      .from('wishlist')
      .select('*, product:products(*, category:categories(*), brand:brands(*))')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    setItems((data as WishlistItem[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchWishlist();
  }, [profile]);

  const removeItem = async (id: string) => {
    await supabase.from('wishlist').delete().eq('id', id);
    setItems(items.filter((i) => i.id !== id));
  };

  if (loading) return <LoadingSpinner size={32} />;

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-900 mb-6 sm:mb-8">My Wishlist</h1>
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          message="Save items you love to your wishlist for easy access later."
          action={<Link to="/shop" className="btn-primary">Browse Products</Link>}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-6 sm:py-8">
      <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-ink-900 mb-5 sm:mb-8">My Wishlist ({items.length})</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
        {items.map((item) => (
          <div key={item.id} className="relative">
            <ProductCard product={item.product as unknown as Product} />
            <button
              onClick={() => removeItem(item.id)}
              className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-white/90 p-2 rounded-full shadow-md hover:bg-white z-10 active:scale-95"
              aria-label="Remove from wishlist"
            >
              <Trash2 size={16} className="text-red-500" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
