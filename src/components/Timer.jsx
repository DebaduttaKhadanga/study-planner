import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';

function format(total) {
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function Timer() {
  const [tasks, setTasks] = useState([]);
  const [taskId, setTaskId] = useState('');
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [message, setMessage] = useState('');
  const intervalRef = useRef(null);

  useEffect(() => {
    api.getTasks({ status: 'pending' }).then(setTasks).catch(() => {});
  }, []);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const handleStop = async () => {
    setRunning(false);
    const minutes = Math.max(1, Math.round(seconds / 60));
    try {
      await api.logSession({ task_id: taskId || null, duration_minutes: minutes });
      setMessage(`Logged ${minutes} minute${minutes > 1 ? 's' : ''}.`);
    } catch (err) {
      setMessage(err.message);
    }
    setSeconds(0);
  };

  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-8 max-w-md mx-auto text-center space-y-6">
      <select
        value={taskId}
        onChange={(e) => setTaskId(e.target.value)}
        disabled={running}
        className="w-full border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
      >
        <option value="">General study session</option>
        {tasks.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title}
          </option>
        ))}
      </select>

      <p
        className={`font-display text-6xl font-semibold tabular-nums ${
          running ? 'text-amber-600 dark:text-amber-400' : 'text-stone-900 dark:text-stone-50'
        }`}
      >
        {format(seconds)}
      </p>

      <div className="flex justify-center gap-3">
        {!running ? (
          <button
            onClick={() => setRunning(true)}
            className="bg-stone-900 dark:bg-amber-600 text-white rounded-lg px-6 py-2 font-medium hover:bg-stone-800 dark:hover:bg-amber-500 transition"
          >
            Start
          </button>
        ) : (
          <button
            onClick={handleStop}
            className="bg-red-600 text-white rounded-lg px-6 py-2 font-medium hover:bg-red-700 transition"
          >
            Stop & log
          </button>
        )}
      </div>

      {message && <p className="text-sm text-stone-500 dark:text-stone-400">{message}</p>}
    </div>
  );
}
