import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Users } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signup } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await signup(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to sign up');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-shell flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="glass order-2 w-full rounded-[28px] p-6 shadow-xl sm:p-8 lg:order-1">
          <div className="mb-8 space-y-3">
            <p className="section-title">Create Account</p>
            <h2 className="text-3xl font-black text-slate-900">Start managing shared expenses</h2>
            <p className="text-sm leading-6 text-slate-600">
              Set up your profile and start organizing trips, flat expenses, events, or office collections.
            </p>
          </div>

          {error && <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="field"
                placeholder="Your full name"
                required
              />
            </div>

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
                placeholder="At least 6 characters"
                minLength={6}
                required
              />
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? 'Creating account...' : 'Create Account'}
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[var(--color-accent)] hover:underline">
              Log in
            </Link>
          </p>
        </section>

        <section className="panel order-1 flex flex-col justify-between p-8 lg:order-2">
          <div className="space-y-5">
            <span className="pill bg-orange-100 text-orange-900">Fast onboarding</span>
            <h1 className="max-w-md text-5xl font-black leading-tight text-slate-900">
              One account for every trip, team, and shared bill.
            </h1>
            <p className="max-w-lg text-base leading-7 text-slate-600">
              Create a workspace once and manage recurring groups without rebuilding the same splits every time.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="metric-card">
              <Sparkles className="mb-4 text-[var(--color-accent)]" size={24} />
              <p className="text-sm font-semibold text-slate-500">Setup in minutes</p>
              <p className="mt-2 text-xl font-bold text-slate-900">Create groups, add spending, and settle faster.</p>
            </div>
            <div className="metric-card">
              <Users className="mb-4 text-[var(--color-warm)]" size={24} />
              <p className="text-sm font-semibold text-slate-500">Built for collaboration</p>
              <p className="mt-2 text-xl font-bold text-slate-900">Useful for roommates, travel crews, and teams.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Signup;
