import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

export default function Register({ onSwitch }) {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white dark:bg-stone-950">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-stone-900 dark:bg-stone-900 text-stone-100">
        <span className="font-display text-xl tracking-tight">Smart Study Planner</span>
        <div className="space-y-4 max-w-sm">
          <p className="font-display text-3xl leading-snug">
            Start with one subject. Add the rest later.
          </p>
          <p className="text-stone-400 text-sm leading-relaxed">
            A minute to sign up, no card required — just you, your deadlines, and a timer
            that keeps you honest.
          </p>
        </div>
        <p className="text-xs text-stone-500">Built for focused, unglamorous progress.</p>
      </div>

      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 relative">
        <div className="absolute top-6 right-6">
          <ThemeToggle />
        </div>
        <form onSubmit={handleSubmit} className="w-full max-w-sm mx-auto space-y-5">
          <div>
            <h1 className="font-display text-2xl font-semibold text-stone-900 dark:text-stone-50">Create an account</h1>
            <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">Set up your planner in seconds.</p>
          </div>
          {error && (
            <p className="text-sm text-red-700 bg-red-50 dark:bg-red-500/10 dark:text-red-400 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          <div className="space-y-3">
            <input
              type="email"
              required
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 rounded-lg px-3 py-2.5 text-stone-800 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 rounded-lg px-3 py-2.5 text-stone-800 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-stone-900 dark:bg-amber-600 text-white rounded-lg py-2.5 font-medium hover:bg-stone-800 dark:hover:bg-amber-500 disabled:opacity-50 transition"
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
          <p className="text-sm text-stone-500 dark:text-stone-400 text-center">
            Already have an account?{' '}
            <button type="button" onClick={onSwitch} className="text-amber-700 dark:text-amber-400 font-medium">
              Sign in
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
