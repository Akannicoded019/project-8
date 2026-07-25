import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Truck, ShieldCheck, RefreshCw, Headphones, Sparkles, Heart, Award, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Product, Category } from '../types';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    supabase
      .from('products')
      .select('*, category:categories(*), brand:brands(*)')
      .eq('status', 'active')
      .eq('featured', true)
      .order('rating', { ascending: false })
      .limit(4)
      .then(({ data }) => setFeatured((data as Product[]) ?? []));

    supabase
      .from('products')
      .select('*, category:categories(*), brand:brands(*)')
      .eq('status', 'active')
      .eq('new_arrival', true)
      .order('created_at', { ascending: false })
      .limit(8)
      .then(({ data }) => setNewArrivals((data as Product[]) ?? []));

    supabase
      .from('products')
      .select('*, category:categories(*), brand:brands(*)')
      .eq('status', 'active')
      .eq('best_seller', true)
      .order('rating_count', { ascending: false })
      .limit(4)
      .then(({ data }) => setBestSellers((data as Product[]) ?? []));

    supabase
      .from('categories')
      .select('*')
      .order('name')
      .then(({ data }) => setCategories((data as Category[]) ?? []));
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-ink-950 text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/2887530/pexels-photo-2887530.jpeg?auto=compress&cs=tinysrgb&w=1600"
            alt="Fashion Avenue hero"
            className="w-full h-full object-cover opacity-40"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-transparent" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 md:py-36">
          <div className="max-w-2xl animate-fade-up">
            <p className="text-gold-400 text-xs sm:text-sm font-medium uppercase tracking-widest mb-3 sm:mb-4">Autumn / Winter 2026</p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4 sm:mb-6">
              Timeless Style,<br />Curated for You
            </h1>
            <p className="text-base sm:text-lg text-ink-200 mb-6 sm:mb-8 max-w-lg">
              Discover premium fashion from the world's finest brands. Tailored clothing, footwear, and accessories that define elegance.
            </p>
            <div className="flex flex-wrap gap-3 sm:gap-4">
              <Link to="/shop" className="btn-gold">
                Shop Collection <ArrowRight size={16} className="ml-2 sm:hidden" /><ArrowRight size={18} className="ml-2 hidden sm:block" />
              </Link>
              <Link to="/shop?filter=new" className="btn-outline border-white text-white hover:bg-white hover:text-ink-900">
                New Arrivals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="bg-white border-b border-ink-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {[
              { icon: Truck, title: 'Free Shipping', desc: 'On orders over ₦50,000' },
              { icon: ShieldCheck, title: 'Secure Payment', desc: 'Paystack protected' },
              { icon: RefreshCw, title: 'Easy Returns', desc: '7-day return policy' },
              { icon: Headphones, title: '24/7 Support', desc: 'Always here for you' },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3">
                <div className="bg-gold-50 p-2.5 sm:p-3 rounded-lg flex-shrink-0">
                  <item.icon size={20} className="text-gold-600" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-ink-900 text-xs sm:text-sm">{item.title}</p>
                  <p className="text-xs text-ink-500 hidden sm:block">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-ink-50 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center">
            {[
              { value: '15K+', label: 'Happy Customers', icon: Users },
              { value: '500+', label: 'Premium Products', icon: Sparkles },
              { value: '40+', label: 'Curated Brands', icon: Award },
              { value: '4.9', label: 'Customer Rating', icon: Star },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col items-center">
                <div className="bg-white p-3 sm:p-4 rounded-full shadow-sm mb-2 sm:mb-3">
                  <stat.icon size={24} className="text-gold-500 sm:hidden" />
                  <stat.icon size={28} className="text-gold-500 hidden sm:block" />
                </div>
                <p className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-ink-900">{stat.value}</p>
                <p className="text-xs sm:text-sm text-ink-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="relative order-2 md:order-1">
              <img
                src="https://images.pexels.com/photos/2916453/pexels-photo-2916453.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="About Fashion Avenue"
                className="rounded-2xl shadow-lg w-full aspect-[4/5] object-cover"
                loading="lazy"
              />
              <div className="absolute -bottom-4 -right-4 sm:-bottom-6 sm:-right-6 bg-gold-400 text-ink-900 p-4 sm:p-6 rounded-xl shadow-xl">
                <p className="font-serif text-2xl sm:text-3xl font-bold">Since</p>
                <p className="font-serif text-2xl sm:text-3xl font-bold">2021</p>
              </div>
            </div>
            <div className="animate-fade-up order-1 md:order-2">
              <p className="text-gold-600 text-xs sm:text-sm font-medium uppercase tracking-widest mb-2 sm:mb-3">About Us</p>
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-ink-900 mb-4 sm:mb-6">
                A Vision of Refined Fashion
              </h2>
              <p className="text-ink-600 leading-relaxed mb-3 sm:mb-4 text-sm sm:text-base">
                Fashion Avenue was born from a passion for quality and a belief that great style should be accessible. We work directly with renowned brands and ateliers to bring you a carefully curated collection that blends contemporary trends with timeless elegance.
              </p>
              <p className="text-ink-600 leading-relaxed mb-5 sm:mb-6 text-sm sm:text-base">
                From our home in Lagos to customers across Nigeria, we are committed to delivering exceptional products with outstanding service. Every piece in our collection is selected for its craftsmanship, quality, and enduring appeal.
              </p>
              <Link to="/shop" className="btn-primary">
                Explore Collection <ArrowRight size={18} className="ml-2" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-12 sm:py-16 lg:py-20 bg-ink-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <p className="text-gold-600 text-xs sm:text-sm font-medium uppercase tracking-widest mb-2 sm:mb-3">Our Values</p>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-ink-900">What We Stand For</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                icon: Award,
                title: 'Curated Quality',
                desc: 'Every product is hand-selected for its craftsmanship, material quality, and design excellence. We never compromise on standards.',
              },
              {
                icon: Heart,
                title: 'Customer First',
                desc: 'Your satisfaction is at the heart of everything we do. From browsing to unboxing, we ensure a seamless, delightful experience.',
              },
              {
                icon: Sparkles,
                title: 'Timeless Style',
                desc: 'We believe in fashion that transcends trends. Our collection features pieces that remain elegant season after season.',
              },
            ].map((value) => (
              <div key={value.title} className="card p-6 sm:p-8 text-center hover:shadow-md transition-shadow">
                <div className="bg-gold-50 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-5">
                  <value.icon size={24} className="text-gold-600 sm:hidden" />
                  <value.icon size={28} className="text-gold-600 hidden sm:block" />
                </div>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-ink-900 mb-2 sm:mb-3">{value.title}</h3>
                <p className="text-ink-500 text-sm leading-relaxed">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Banner */}
      <section className="relative py-16 sm:py-20 lg:py-24 bg-ink-900 text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg?auto=compress&cs=tinysrgb&w=1600"
            alt="Autumn Edit"
            className="w-full h-full object-cover opacity-30"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/60 to-ink-950/80" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <p className="text-gold-400 text-xs sm:text-sm font-medium uppercase tracking-widest mb-3 sm:mb-4">Featured Collection</p>
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6">The Autumn Edit</h2>
          <p className="text-ink-200 text-base sm:text-lg mb-6 sm:mb-8 max-w-xl mx-auto">
            Embrace the season with our curated selection of autumn essentials — from tailored blazers to premium knitwear.
          </p>
          <Link to="/shop" className="btn-gold">
            Discover Now <ArrowRight size={18} className="ml-2" />
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="py-12 sm:py-16 lg:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6 sm:mb-8 gap-4">
              <div>
                <p className="text-gold-600 text-xs sm:text-sm font-medium uppercase tracking-widest mb-2">Handpicked</p>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-ink-900">Featured Products</h2>
              </div>
              <Link to="/shop?filter=featured" className="text-sm text-ink-600 hover:text-gold-600 transition-colors flex items-center gap-1 whitespace-nowrap">
                View all <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Shop by Category */}
      {categories.length > 0 && (
        <section className="py-12 sm:py-16 lg:py-20 bg-ink-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8 sm:mb-12">
              <p className="text-gold-600 text-xs sm:text-sm font-medium uppercase tracking-widest mb-2">Browse</p>
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-ink-900">Shop by Category</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/shop?category=${cat.slug}`}
                  className="group relative aspect-square rounded-xl overflow-hidden bg-ink-900"
                >
                  {cat.image_url ? (
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      className="w-full h-full object-cover opacity-70 group-hover:opacity-50 group-hover:scale-110 transition-all duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-ink-800 to-ink-950 opacity-70 group-hover:opacity-50 transition-opacity" />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center p-2">
                    <span className="text-white font-serif text-sm sm:text-base font-bold text-center">{cat.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="py-12 sm:py-16 lg:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6 sm:mb-8 gap-4">
              <div>
                <p className="text-gold-600 text-xs sm:text-sm font-medium uppercase tracking-widest mb-2">Fresh Drops</p>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-ink-900">New Arrivals</h2>
              </div>
              <Link to="/shop?filter=new" className="text-sm text-ink-600 hover:text-gold-600 transition-colors flex items-center gap-1 whitespace-nowrap">
                View all <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
              {newArrivals.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="py-12 sm:py-16 lg:py-20 bg-ink-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6 sm:mb-8 gap-4">
              <div>
                <p className="text-gold-600 text-xs sm:text-sm font-medium uppercase tracking-widest mb-2">Customer Favorites</p>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-ink-900">Best Sellers</h2>
              </div>
              <Link to="/shop?filter=best" className="text-sm text-ink-600 hover:text-gold-600 transition-colors flex items-center gap-1 whitespace-nowrap">
                View all <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
              {bestSellers.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <p className="text-gold-600 text-xs sm:text-sm font-medium uppercase tracking-widest mb-2 sm:mb-3">Testimonials</p>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-ink-900">Loved by Our Customers</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                name: 'Amara Okafor',
                location: 'Lagos',
                rating: 5,
                text: 'The quality of the blazer I ordered exceeded my expectations. The fit was perfect and the fabric felt luxurious. Fashion Avenue has become my go-to for premium fashion.',
              },
              {
                name: 'Chidi Eze',
                location: 'Abuja',
                rating: 5,
                text: 'Exceptional service from start to finish. My order arrived promptly and was beautifully packaged. The leather shoes are outstanding quality. Highly recommend!',
              },
              {
                name: 'Fatima Bello',
                location: 'Port Harcourt',
                rating: 5,
                text: 'I have ordered from Fashion Avenue three times now and each experience has been wonderful. The product selection is curated with taste and the customer support is excellent.',
              },
            ].map((testimonial) => (
              <div key={testimonial.name} className="card p-6 sm:p-8">
                <div className="flex gap-0.5 mb-3 sm:mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} size={16} className="fill-gold-400 text-gold-400" />
                  ))}
                </div>
                <p className="text-ink-600 leading-relaxed mb-4 sm:mb-6 italic text-sm sm:text-base">"{testimonial.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gold-100 flex items-center justify-center font-serif text-base sm:text-lg font-bold text-gold-700 flex-shrink-0">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-ink-900 text-sm sm:text-base">{testimonial.name}</p>
                    <p className="text-xs sm:text-sm text-ink-400">{testimonial.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gold-400">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-ink-900 mb-3 sm:mb-4">
            Ready to Elevate Your Style?
          </h2>
          <p className="text-ink-800 text-base sm:text-lg mb-6 sm:mb-8">
            Browse our full collection and discover pieces that speak to you.
          </p>
          <Link to="/shop" className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-3.5 bg-ink-900 text-white font-medium rounded-lg hover:bg-ink-800 transition-colors text-sm sm:text-base">
            Start Shopping <ArrowRight size={18} className="ml-2" />
          </Link>
        </div>
      </section>
    </div>
  );
}
