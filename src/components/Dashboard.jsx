import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { formatDeadline } from '../lib/datetime';

function StatCard({ label, value, accent }) {
  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-4">
      <p className="text-xs font-medium text-stone-500 dark:text-stone-400">{label}</p>
      <p
        className={`font-display text-2xl font-semibold mt-1 ${
          accent ? 'text-red-600 dark:text-red-400' : 'text-stone-900 dark:text-stone-50'
        }`}
      >
        {value}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [deadlines, setDeadlines] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [analyticsData, tasksData] = await Promise.all([
          api.getAnalytics(),
          api.getTasks({ status: 'pending' })
        ]);
        setAnalytics(analyticsData);
        setDeadlines(tasksData.slice(0, 5));
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, []);

  if (error) return <p className="text-red-600 dark:text-red-400">{error}</p>;
  if (!analytics) return <p className="text-stone-500 dark:text-stone-400">Loading…</p>;

  const maxMinutes = Math.max(1, ...analytics.subjectTotals.map((s) => Number(s.total_minutes)));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total minutes" value={analytics.totalMinutes} />
        <StatCard label="Sessions logged" value={analytics.sessionCount} />
        <StatCard label="Pending tasks" value={analytics.pendingCount} />
        <StatCard label="Overdue tasks" value={analytics.overdueCount} accent={analytics.overdueCount > 0} />
      </div>

      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-5">
        <h2 className="font-display font-semibold text-stone-900 dark:text-stone-50 mb-4">Study time by subject</h2>
        {analytics.subjectTotals.length === 0 && (
          <p className="text-sm text-stone-500 dark:text-stone-400">No subjects yet.</p>
        )}
        <div className="space-y-3">
          {analytics.subjectTotals.map((s) => (
            <div key={s.subject_id}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-stone-700 dark:text-stone-300">{s.subject_name}</span>
                <span className="text-stone-500 dark:text-stone-400">{s.total_minutes} min</span>
              </div>
              <div className="h-2 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: `${(Number(s.total_minutes) / maxMinutes) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-5">
        <h2 className="font-display font-semibold text-stone-900 dark:text-stone-50 mb-4">Upcoming deadlines</h2>
        {deadlines.length === 0 && <p className="text-sm text-stone-500 dark:text-stone-400">No pending tasks.</p>}
        <ul className="divide-y divide-stone-100 dark:divide-stone-800">
          {deadlines.map((task) => (
            <li key={task.id} className="py-2.5 flex justify-between text-sm">
              <span className="text-stone-700 dark:text-stone-300">{task.title}</span>
              <span className="text-stone-500 dark:text-stone-400">{formatDeadline(task.deadline)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
