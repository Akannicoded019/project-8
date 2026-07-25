import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, Heart, User, Menu, X, LogOut, Package, LayoutDashboard, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import CartDrawer from './CartDrawer';

export default function Navbar() {
  const { profile, signOut } = useAuth();
  const { totalItems, isCartOpen, openCart, closeCart } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isAdmin = profile?.role === 'admin';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileOpen(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const closeAll = () => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  };

  return (
    <nav className="bg-ink-950 text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo + Desktop Nav */}
          <div className="flex items-center gap-4 sm:gap-8 min-w-0">
            <Link to="/" className="font-serif text-base sm:text-xl font-bold tracking-tight whitespace-nowrap">
              Fashion<span className="text-gold-400">Avenue</span>
            </Link>
            <div className="hidden lg:flex items-center gap-6">
              <Link to="/" className="text-sm text-ink-200 hover:text-white transition-colors">Home</Link>
              <Link to="/shop" className="text-sm text-ink-200 hover:text-white transition-colors">Shop</Link>
              <Link to="/shop?filter=new" className="text-sm text-ink-200 hover:text-white transition-colors">New Arrivals</Link>
              <Link to="/shop?filter=sale" className="text-sm text-ink-200 hover:text-white transition-colors">Sale</Link>
            </div>
          </div>

          {/* Desktop Search */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-4 lg:mx-8">
            <form onSubmit={handleSearch} className="relative w-full">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 bg-ink-800 text-white placeholder-ink-400 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-gold-400"
              />
            </form>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {profile ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-1.5 sm:gap-2 hover:text-gold-400 transition-colors p-1"
                  aria-label="User menu"
                >
                  <User size={20} className="flex-shrink-0" />
                  <span className="hidden xl:inline text-sm max-w-[80px] truncate">{profile.full_name || 'Account'}</span>
                </button>
                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                    <div className="absolute right-0 mt-2 w-56 bg-white text-ink-900 rounded-lg shadow-xl border border-ink-100 py-2 z-50 max-h-[80vh] overflow-auto">
                      <Link to="/account" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-ink-50 transition-colors text-sm">
                        <User size={16} /> My Account
                      </Link>
                      <Link to="/orders" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-ink-50 transition-colors text-sm">
                        <Package size={16} /> Orders
                      </Link>
                      <Link to="/wishlist" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-ink-50 transition-colors text-sm">
                        <Heart size={16} /> Wishlist
                      </Link>
                      <Link to="/addresses" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-ink-50 transition-colors text-sm">
                        <MapPin size={16} /> Addresses
                      </Link>
                      {isAdmin && (
                        <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-ink-50 transition-colors text-sm border-t border-ink-100 mt-1 pt-3">
                          <LayoutDashboard size={16} /> Admin Dashboard
                        </Link>
                      )}
                      <button
                        onClick={handleSignOut}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-ink-50 transition-colors text-sm text-red-600 w-full border-t border-ink-100 mt-1 pt-3"
                      >
                        <LogOut size={16} /> Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link to="/login" className="text-sm text-ink-200 hover:text-white transition-colors whitespace-nowrap hidden sm:block">
                Sign In
              </Link>
            )}

            <Link to="/wishlist" className="hover:text-gold-400 transition-colors hidden sm:block" aria-label="Wishlist">
              <Heart size={20} />
            </Link>

            <Link to="/cart" onClick={(e) => { e.preventDefault(); openCart(); }} className="relative hover:text-gold-400 transition-colors" aria-label="Cart">
              <ShoppingBag size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-gold-400 text-ink-900 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-1"
              aria-label="Menu"
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-ink-800 bg-ink-950 px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2.5 bg-ink-800 text-white placeholder-ink-400 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-gold-400"
            />
          </form>
          <Link to="/" onClick={closeAll} className="block text-sm text-ink-200 hover:text-white py-2">Home</Link>
          <Link to="/shop" onClick={closeAll} className="block text-sm text-ink-200 hover:text-white py-2">Shop</Link>
          <Link to="/shop?filter=new" onClick={closeAll} className="block text-sm text-ink-200 hover:text-white py-2">New Arrivals</Link>
          <Link to="/shop?filter=sale" onClick={closeAll} className="block text-sm text-ink-200 hover:text-white py-2">Sale</Link>
          {profile ? (
            <>
              <Link to="/wishlist" onClick={closeAll} className="block text-sm text-ink-200 hover:text-white py-2">Wishlist</Link>
              <Link to="/account" onClick={closeAll} className="block text-sm text-ink-200 hover:text-white py-2">My Account</Link>
              {!profile || profile.role !== 'admin' ? null : (
                <Link to="/admin" onClick={closeAll} className="block text-sm text-gold-400 hover:text-gold-300 py-2">Admin Dashboard</Link>
              )}
              <button onClick={() => { handleSignOut(); closeAll(); }} className="block text-sm text-red-400 hover:text-red-300 py-2 w-full text-left">Sign Out</button>
            </>
          ) : (
            <Link to="/login" onClick={closeAll} className="block text-sm text-ink-200 hover:text-white py-2">Sign In</Link>
          )}
        </div>
      )}

      <CartDrawer open={isCartOpen} onClose={closeCart} />
    </nav>
  );
}
