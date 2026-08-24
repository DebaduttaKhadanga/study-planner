import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'subjects', label: 'Subjects' },
  { id: 'timer', label: 'Timer' }
];

export default function Navbar({ tab, onTabChange }) {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white/80 dark:bg-stone-900/80 backdrop-blur border-b border-stone-200 dark:border-stone-800 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-7">
          <span className="font-display font-semibold text-stone-900 dark:text-stone-50 text-lg tracking-tight">
            Smart Study Planner
          </span>
          <div className="hidden sm:flex gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => onTabChange(t.id)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
                  tab === t.id
                    ? 'bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300'
                    : 'text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <span className="text-sm text-stone-500 dark:text-stone-400 hidden md:inline">{user.email}</span>
          <button
            onClick={logout}
            className="text-sm font-medium text-stone-500 hover:text-red-600 dark:text-stone-400 dark:hover:text-red-400 transition"
          >
            Log out
          </button>
        </div>
      </div>
      <div className="flex sm:hidden justify-around border-t border-stone-100 dark:border-stone-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onTabChange(t.id)}
            className={`flex-1 py-2 text-xs font-medium transition ${
              tab === t.id ? 'text-amber-700 dark:text-amber-400' : 'text-stone-500 dark:text-stone-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
