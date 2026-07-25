import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, ShoppingBag, Heart, Minus, Plus, ChevronRight, Check, Truck, RefreshCw, ShieldCheck, MessageSquare } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Product, Review } from '../types';
import { formatNaira } from '../lib/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { profile } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);

  const fetchReviews = useCallback(async (productId: string) => {
    const { data } = await supabase
      .from('reviews')
      .select('*, profiles:profiles(full_name)')
      .eq('product_id', productId)
      .order('created_at', { ascending: false });
    setReviews((data as Review[]) ?? []);
  }, []);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setSelectedImage(0);
    setQuantity(1);
    setAddedToCart(false);

    supabase
      .from('products')
      .select('*, category:categories(*), brand:brands(*)')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data }) => {
        const p = data as Product | null;
        setProduct(p);
        if (p) {
          setSelectedSize(p.sizes[0] ?? '');
          setSelectedColor(p.colors[0] ?? '');

          fetchReviews(p.id);

          if (p.category_id) {
            supabase
              .from('products')
              .select('*, category:categories(*), brand:brands(*)')
              .eq('category_id', p.category_id)
              .neq('id', p.id)
              .limit(4)
              .then(({ data: relData }) => {
                setRelated((relData as Product[]) ?? []);
              });
          }

          if (profile) {
            supabase
              .from('wishlist')
              .select('id')
              .eq('product_id', p.id)
              .eq('user_id', profile.id)
              .maybeSingle()
              .then(({ data }) => {
                setInWishlist(!!data);
              });
          }
        }
        setLoading(false);
      });
  }, [slug, profile]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 3000);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    navigate('/cart');
  };

  const toggleWishlist = async () => {
    if (!product || !profile) {
      navigate('/login');
      return;
    }
    if (inWishlist) {
      await supabase.from('wishlist').delete().eq('product_id', product.id).eq('user_id', profile.id);
      setInWishlist(false);
    } else {
      await supabase.from('wishlist').insert({ product_id: product.id, user_id: profile.id });
      setInWishlist(true);
    }
  };

  if (loading) return <LoadingSpinner size={32} />;
  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 sm:py-16 text-center">
        <h1 className="text-xl sm:text-2xl font-semibold mb-4">Product not found</h1>
        <Link to="/shop" className="btn-primary">Back to Shop</Link>
      </div>
    );
  }

  const discount = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-6 sm:py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-ink-400 mb-4 sm:mb-6 overflow-hidden">
        <Link to="/" className="hover:text-ink-900 whitespace-nowrap">Home</Link>
        <ChevronRight size={12} className="flex-shrink-0" />
        <Link to="/shop" className="hover:text-ink-900 whitespace-nowrap">Shop</Link>
        <ChevronRight size={12} className="flex-shrink-0" />
        <span className="text-ink-900 truncate">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-6 lg:gap-12">
        {/* Gallery */}
        <div>
          <div className="card overflow-hidden mb-3 sm:mb-4 aspect-square">
            <img
              src={product.images[selectedImage] ?? product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${selectedImage === idx ? 'border-gold-400' : 'border-transparent'}`}
                >
                  <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          {product.brand && <p className="text-xs sm:text-sm text-ink-400 mb-1">{product.brand.name}</p>}
          <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-ink-900 mb-3">{product.name}</h1>
          <div className="flex items-center gap-2 mb-4">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  className={i < Math.round(product.rating) ? 'fill-gold-400 text-gold-400' : 'text-ink-200'}
                />
              ))}
            </div>
            <span className="text-xs sm:text-sm text-ink-500">{product.rating} ({product.rating_count} reviews)</span>
          </div>

          <div className="flex items-center gap-3 mb-5 sm:mb-6 flex-wrap">
            <span className="text-2xl sm:text-3xl font-bold text-ink-900">{formatNaira(product.price)}</span>
            {product.compare_at_price && (
              <span className="text-base sm:text-lg text-ink-400 line-through">{formatNaira(product.compare_at_price)}</span>
            )}
            {discount > 0 && <span className="badge badge-red">Save {discount}%</span>}
          </div>

          {product.description && (
            <p className="text-ink-600 leading-relaxed mb-5 sm:mb-6 text-sm sm:text-base">{product.description}</p>
          )}

          {product.sizes.length > 0 && (
            <div className="mb-4 sm:mb-5">
              <p className="font-medium text-ink-900 mb-2 text-sm">Size: <span className="text-ink-500 font-normal">{selectedSize}</span></p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 sm:px-4 py-2 border rounded-lg text-sm transition-all ${selectedSize === size ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 text-ink-700 hover:border-ink-400'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.colors.length > 0 && (
            <div className="mb-4 sm:mb-5">
              <p className="font-medium text-ink-900 mb-2 text-sm">Color: <span className="text-ink-500 font-normal">{selectedColor}</span></p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-3 sm:px-4 py-2 border rounded-lg text-sm transition-all ${selectedColor === color ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-200 text-ink-700 hover:border-ink-400'}`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 sm:gap-4 mb-5 sm:mb-6 flex-wrap">
            <div className="flex items-center border border-ink-200 rounded-lg">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-2 sm:py-2.5 hover:bg-ink-50 rounded-l-lg active:scale-95"
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span className="px-3 sm:px-4 py-2 sm:py-2.5 font-medium min-w-[2.5rem] text-center text-sm">{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="px-3 py-2 sm:py-2.5 hover:bg-ink-50 rounded-r-lg active:scale-95"
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
            <span className={`text-xs sm:text-sm ${product.stock === 0 ? 'text-red-600' : product.stock <= 5 ? 'text-gold-600' : 'text-green-600'}`}>
              {product.stock === 0 ? 'Out of stock' : product.stock <= 5 ? `Only ${product.stock} left` : 'In stock'}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-3 mb-5 sm:mb-6">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="btn-primary flex-1 min-w-[140px]"
            >
              {addedToCart ? <><Check size={18} className="mr-2" /> Added!</> : <><ShoppingBag size={18} className="mr-2" /> Add to Cart</>}
            </button>
            <button
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="btn-gold flex-1 min-w-[140px]"
            >
              Buy Now
            </button>
            <button
              onClick={toggleWishlist}
              className="p-2.5 sm:p-3 border border-ink-200 rounded-lg hover:border-ink-400 transition-colors flex-shrink-0"
              aria-label="Toggle wishlist"
            >
              <Heart size={20} className={inWishlist ? 'fill-red-500 text-red-500' : 'text-ink-600'} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-5 sm:pt-6 border-t border-ink-100">
            <div className="text-center">
              <Truck size={20} className="mx-auto text-gold-500 mb-1 sm:hidden" />
              <Truck size={24} className="mx-auto text-gold-500 mb-1 hidden sm:block" />
              <p className="text-xs text-ink-500">Free shipping over ₦50,000</p>
            </div>
            <div className="text-center">
              <RefreshCw size={20} className="mx-auto text-gold-500 mb-1 sm:hidden" />
              <RefreshCw size={24} className="mx-auto text-gold-500 mb-1 hidden sm:block" />
              <p className="text-xs text-ink-500">7-day returns</p>
            </div>
            <div className="text-center">
              <ShieldCheck size={20} className="mx-auto text-gold-500 mb-1 sm:hidden" />
              <ShieldCheck size={24} className="mx-auto text-gold-500 mb-1 hidden sm:block" />
              <p className="text-xs text-ink-500">Secure checkout</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-12 sm:mt-16">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-900 mb-4 sm:mb-6">Customer Reviews</h2>

        {profile && (
          <ReviewForm
            productId={product.id}
            onSubmitted={() => fetchReviews(product.id)}
          />
        )}

        {reviews.length > 0 ? (
          <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
            {reviews.map((review) => (
              <div key={review.id} className="card p-4 sm:p-6">
                <div className="flex gap-0.5 mb-2 sm:mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className={i < review.rating ? 'fill-gold-400 text-gold-400' : 'text-ink-200'} />
                  ))}
                </div>
                {review.title && <h3 className="font-medium text-ink-900 mb-1 text-sm sm:text-base">{review.title}</h3>}
                {review.comment && <p className="text-ink-600 text-sm">{review.comment}</p>}
                <p className="text-xs text-ink-400 mt-2 sm:mt-3">{review.profiles?.full_name ?? 'Anonymous'}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="card p-6 sm:p-8 text-center">
            <MessageSquare size={32} className="text-ink-300 mx-auto mb-3" />
            <p className="text-ink-500 text-sm">
              {profile ? 'Be the first to review this product.' : 'Sign in to write the first review.'}
            </p>
          </div>
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-12 sm:mt-16">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink-900 mb-4 sm:mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ReviewForm({ productId, onSubmitted }: { productId: string; onSubmitted: () => void }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a rating');
      return;
    }
    setSubmitting(true);
    setError('');
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setError('You must be signed in to review');
      setSubmitting(false);
      return;
    }
    const { error: insertError } = await supabase.from('reviews').insert({
      product_id: productId,
      user_id: userData.user.id,
      rating,
      title: title.trim() || null,
      comment: comment.trim() || null,
    });
    if (insertError) {
      setError(insertError.message);
      setSubmitting(false);
      return;
    }
    setSuccess(true);
    setSubmitting(false);
    setRating(0);
    setTitle('');
    setComment('');
    onSubmitted();
  };

  if (success) {
    return (
      <div className="card p-4 sm:p-5 mb-4 sm:mb-6 bg-green-50 border-green-200">
        <div className="flex items-center gap-2 text-green-700">
          <Check size={18} />
          <p className="text-sm font-medium">Review submitted! Thank you for your feedback.</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4 sm:p-6 mb-4 sm:mb-6">
      <h3 className="font-medium text-ink-900 mb-3 text-sm sm:text-base">Write a Review</h3>
      {error && <div className="bg-red-50 text-red-600 text-sm p-2.5 rounded-lg mb-3">{error}</div>}
      <div className="mb-3">
        <label className="block text-xs font-medium text-ink-600 mb-1.5">Your Rating</label>
        <div className="flex gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setRating(i + 1)}
              onMouseEnter={() => setHover(i + 1)}
              onMouseLeave={() => setHover(0)}
              className="p-0.5"
              aria-label={`Rate ${i + 1} star${i + 1 > 1 ? 's' : ''}`}
            >
              <Star
                size={22}
                className={(hover || rating) > i ? 'fill-gold-400 text-gold-400' : 'text-ink-300'}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="mb-3">
        <label className="block text-xs font-medium text-ink-600 mb-1.5">Title (optional)</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
          className="input-field text-sm"
          placeholder="Summarize your experience"
        />
      </div>
      <div className="mb-4">
        <label className="block text-xs font-medium text-ink-600 mb-1.5">Comment (optional)</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          rows={3}
          className="input-field text-sm resize-none"
          placeholder="What did you like or dislike?"
        />
      </div>
      <button type="submit" disabled={submitting} className="btn-primary text-sm">
        {submitting ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  );
}
