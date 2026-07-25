import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await resetPassword(email);
    if (error) {
      setError(error);
      setLoading(false);
    } else {
      setSent(true);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-8 sm:py-12">
      <div className="text-center mb-6 sm:mb-8">
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-900">Reset Password</h1>
        <p className="text-ink-500 mt-2 text-sm sm:text-base">
          Enter your email and we'll send you a link to reset your password.
        </p>
      </div>

      <div className="card p-5 sm:p-8 space-y-4 sm:space-y-5">
        {sent ? (
          <div className="text-center py-4">
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={28} className="text-green-600" />
            </div>
            <h2 className="font-semibold text-ink-900 text-base sm:text-lg mb-2">Check your email</h2>
            <p className="text-sm text-ink-500 mb-5">
              If an account exists for {email}, a reset link has been sent. Check your inbox and spam folder.
            </p>
            <Link to="/login" className="btn-primary">
              Back to Sign In <ArrowRight size={16} className="ml-2" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{error}</div>
            )}
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Sending...' : <>Send Reset Link <ArrowRight size={18} className="ml-2" /></>}
            </button>
            <p className="text-center text-sm text-ink-500">
              Remembered your password?{' '}
              <Link to="/login" className="text-gold-600 hover:text-gold-700 font-medium">Sign in</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
