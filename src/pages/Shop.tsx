import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, X, SlidersHorizontal, PackageOpen } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Product, Category, Brand } from '../types';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const query = searchParams.get('q') ?? '';
  const categorySlug = searchParams.get('category') ?? '';
  const brandSlug = searchParams.get('brand') ?? '';
  const filter = searchParams.get('filter') ?? '';
  const sort = searchParams.get('sort') ?? 'newest';

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    let dbQuery = supabase
      .from('products')
      .select('*, category:categories(*), brand:brands(*)')
      .eq('status', 'active');

    if (query) {
      dbQuery = dbQuery.ilike('name', `%${query}%`);
    }
    if (filter === 'new') {
      dbQuery = dbQuery.eq('new_arrival', true);
    }
    if (filter === 'sale') {
      dbQuery = dbQuery.eq('on_sale', true);
    }
    if (filter === 'best') {
      dbQuery = dbQuery.eq('best_seller', true);
    }
    if (filter === 'featured') {
      dbQuery = dbQuery.eq('featured', true);
    }

    if (sort === 'price-low') dbQuery = dbQuery.order('price', { ascending: true });
    else if (sort === 'price-high') dbQuery = dbQuery.order('price', { ascending: false });
    else if (sort === 'rating') dbQuery = dbQuery.order('rating', { ascending: false });
    else dbQuery = dbQuery.order('created_at', { ascending: false });

    const { data, error } = await dbQuery;
    if (error) {
      console.error('Error fetching products:', error);
    }
    let filtered = (data as Product[]) ?? [];

    if (categorySlug) {
      filtered = filtered.filter((p) => p.category?.slug === categorySlug);
    }
    if (brandSlug) {
      filtered = filtered.filter((p) => p.brand?.slug === brandSlug);
    }

    setProducts(filtered);
    setLoading(false);
  }, [query, categorySlug, brandSlug, filter, sort]);

  useEffect(() => {
    supabase.from('categories').select('*').order('name').then(({ data }) => {
      setCategories((data as Category[]) ?? []);
    });
    supabase.from('brands').select('*').order('name').then(({ data }) => {
      setBrands((data as Brand[]) ?? []);
    });
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const hasFilters = query || categorySlug || brandSlug || filter;

  const FilterContent = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-medium text-ink-900 mb-3 flex items-center gap-2 text-sm"><Filter size={16} /> Category</h3>
        <div className="space-y-2">
          <button
            onClick={() => updateParam('category', '')}
            className={`block text-sm w-full text-left py-1 ${!categorySlug ? 'text-gold-600 font-medium' : 'text-ink-500 hover:text-ink-900'}`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => updateParam('category', cat.slug)}
              className={`block text-sm w-full text-left py-1 ${categorySlug === cat.slug ? 'text-gold-600 font-medium' : 'text-ink-500 hover:text-ink-900'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-medium text-ink-900 mb-3 text-sm">Brand</h3>
        <div className="space-y-2">
          <button
            onClick={() => updateParam('brand', '')}
            className={`block text-sm w-full text-left py-1 ${!brandSlug ? 'text-gold-600 font-medium' : 'text-ink-500 hover:text-ink-900'}`}
          >
            All Brands
          </button>
          {brands.map((brand) => (
            <button
              key={brand.id}
              onClick={() => updateParam('brand', brand.slug)}
              className={`block text-sm w-full text-left py-1 ${brandSlug === brand.slug ? 'text-gold-600 font-medium' : 'text-ink-500 hover:text-ink-900'}`}
            >
              {brand.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-medium text-ink-900 mb-3 text-sm">Special</h3>
        <div className="space-y-2">
          {[
            { value: '', label: 'All Products' },
            { value: 'new', label: 'New Arrivals' },
            { value: 'sale', label: 'On Sale' },
            { value: 'best', label: 'Best Sellers' },
            { value: 'featured', label: 'Featured' },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => updateParam('filter', f.value)}
              className={`block text-sm w-full text-left py-1 ${filter === f.value ? 'text-gold-600 font-medium' : 'text-ink-500 hover:text-ink-900'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {hasFilters && (
        <button onClick={clearFilters} className="text-sm text-red-600 hover:text-red-700 font-medium">
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-6 sm:py-8">
      <div className="flex items-center justify-between mb-6 sm:mb-8 gap-4">
        <div className="min-w-0">
          <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-ink-900">Shop</h1>
          <p className="text-ink-500 mt-0.5 text-sm sm:text-base">{loading ? 'Loading...' : `${products.length} products`}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="px-2 sm:px-3 py-2 border border-ink-200 rounded-lg text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gold-400"
          >
            <option value="newest">Newest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden flex items-center gap-2 px-2 sm:px-3 py-2 border border-ink-200 rounded-lg text-xs sm:text-sm bg-white"
          >
            <SlidersHorizontal size={16} /> <span className="hidden sm:inline">Filters</span>
          </button>
        </div>
      </div>

      <div className="flex gap-6 lg:gap-8">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block w-56 xl:w-64 flex-shrink-0">
          <div className="sticky top-20">
            <FilterContent />
          </div>
        </aside>

        {/* Mobile filter drawer */}
        {showFilters && (
          <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowFilters(false)}>
            <div className="absolute left-0 top-0 bottom-0 w-72 max-w-[80vw] bg-white p-5 overflow-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-semibold text-lg">Filters</h2>
                <button onClick={() => setShowFilters(false)}><X size={24} /></button>
              </div>
              <FilterContent />
              <button
                onClick={() => setShowFilters(false)}
                className="btn-primary w-full mt-6"
              >
                Show {products.length} Results
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0">
          {loading ? (
            <LoadingSpinner />
          ) : products.length === 0 ? (
            <EmptyState
              icon={PackageOpen}
              title="No products found"
              message="Try adjusting your filters or search terms."
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
