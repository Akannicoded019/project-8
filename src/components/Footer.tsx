import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Twitter, Facebook, Mail, Phone, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    const { error } = await supabase.from('newsletter').insert({ email });
    if (!error) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="bg-ink-950 text-ink-300 mt-12 sm:mt-16 lg:mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="sm:col-span-2 lg:col-span-1">
            <h3 className="font-serif text-lg sm:text-xl text-white mb-3 sm:mb-4">
              Fashion<span className="text-gold-400">Avenue</span>
            </h3>
            <p className="text-sm text-ink-400 leading-relaxed">
              Premium fashion curated for the discerning. Timeless style, quality craftsmanship, delivered to your door.
            </p>
            <div className="flex gap-4 mt-4">
              <a href="#" className="text-ink-400 hover:text-gold-400 transition-colors" aria-label="Instagram"><Instagram size={20} /></a>
              <a href="#" className="text-ink-400 hover:text-gold-400 transition-colors" aria-label="Twitter"><Twitter size={20} /></a>
              <a href="#" className="text-ink-400 hover:text-gold-400 transition-colors" aria-label="Facebook"><Facebook size={20} /></a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-medium mb-3 sm:mb-4 text-xs sm:text-sm uppercase tracking-wider">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/shop" className="hover:text-gold-400 transition-colors">All Products</Link></li>
              <li><Link to="/shop?filter=new" className="hover:text-gold-400 transition-colors">New Arrivals</Link></li>
              <li><Link to="/shop?filter=sale" className="hover:text-gold-400 transition-colors">Sale</Link></li>
              <li><Link to="/shop?category=men" className="hover:text-gold-400 transition-colors">Men</Link></li>
              <li><Link to="/shop?category=women" className="hover:text-gold-400 transition-colors">Women</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-medium mb-3 sm:mb-4 text-xs sm:text-sm uppercase tracking-wider">Customer Care</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/account" className="hover:text-gold-400 transition-colors">My Account</Link></li>
              <li><Link to="/orders" className="hover:text-gold-400 transition-colors">Track Order</Link></li>
              <li><a href="#" className="hover:text-gold-400 transition-colors">Shipping Info</a></li>
              <li><a href="#" className="hover:text-gold-400 transition-colors">Returns</a></li>
              <li><a href="#" className="hover:text-gold-400 transition-colors">FAQs</a></li>
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <h4 className="text-white font-medium mb-3 sm:mb-4 text-xs sm:text-sm uppercase tracking-wider">Newsletter</h4>
            <p className="text-sm text-ink-400 mb-3">Subscribe for exclusive offers and updates.</p>
            {subscribed ? (
              <p className="text-sm text-gold-400">Thank you for subscribing!</p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  className="flex-1 px-3 py-2 bg-ink-800 text-white text-sm rounded-lg focus:outline-none focus:ring-1 focus:ring-gold-400 min-w-0"
                />
                <button type="submit" className="px-4 py-2 bg-gold-400 text-ink-900 text-sm font-medium rounded-lg hover:bg-gold-500 transition-colors whitespace-nowrap">
                  Join
                </button>
              </form>
            )}
            <div className="mt-4 space-y-1.5 text-sm">
              <p className="flex items-center gap-2 text-ink-400"><Mail size={14} className="flex-shrink-0" /> hello@fashionavenue.ng</p>
              <p className="flex items-center gap-2 text-ink-400"><Phone size={14} className="flex-shrink-0" /> +234 800 000 0000</p>
              <p className="flex items-center gap-2 text-ink-400"><MapPin size={14} className="flex-shrink-0" /> Lagos, Nigeria</p>
            </div>
          </div>
        </div>

        <div className="border-t border-ink-800 mt-8 sm:mt-10 lg:mt-12 pt-6 sm:pt-8 text-center text-xs sm:text-sm text-ink-500">
          <p>&copy; {new Date().getFullYear()} Fashion Avenue. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
