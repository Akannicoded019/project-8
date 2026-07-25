import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16 text-center">
      <h1 className="font-serif text-5xl sm:text-6xl font-bold text-ink-900 mb-4">404</h1>
      <p className="text-lg sm:text-xl text-ink-500 mb-6 sm:mb-8">Page not found</p>
      <Link to="/" className="btn-primary">
        <Home size={18} className="mr-2" /> Back Home
      </Link>
    </div>
  );
}
