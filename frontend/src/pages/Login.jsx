import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Landmark, ShieldCheck } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-shell flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="panel hidden p-8 lg:flex lg:flex-col lg:justify-between">
          <div className="space-y-6">
            <span className="pill bg-[var(--color-accent-soft)] text-teal-900">Smart Split Workspace</span>
            <div className="space-y-4">
              <h1 className="max-w-md text-5xl font-black leading-tight text-slate-900">
                Keep group expenses clear, fair, and easy to settle.
              </h1>
              <p className="max-w-lg text-base leading-7 text-slate-600">
                Track shared spending, spot debt fast, and settle without chasing people across chats and screenshots.
              </p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="metric-card">
              <Landmark className="mb-4 text-[var(--color-accent)]" size={24} />
              <p className="text-sm font-semibold text-slate-500">Shared balance</p>
              <p className="mt-2 text-xl font-bold text-slate-900">One dashboard for every group.</p>
            </div>
            <div className="metric-card">
              <ShieldCheck className="mb-4 text-[var(--color-warm)]" size={24} />
              <p className="text-sm font-semibold text-slate-500">Fewer mistakes</p>
              <p className="mt-2 text-xl font-bold text-slate-900">Cleaner totals and simpler settlements.</p>
            </div>
          </div>
        </section>

        <section className="glass w-full rounded-[28px] p-6 shadow-xl sm:p-8">
          <div className="mb-8 space-y-3">
            <p className="section-title">Welcome Back</p>
            <h2 className="text-3xl font-black text-slate-900">Sign in to continue</h2>
            <p className="text-sm leading-6 text-slate-600">
              Access your groups, recent activity, and settlement overview.
            </p>
          </div>

          {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field"
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field"
                placeholder="Enter your password"
                required
              />
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="font-semibold text-[var(--color-accent)] hover:underline">
              Create one
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
};

export default Login;
