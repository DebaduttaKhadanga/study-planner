import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { formatDeadline, isOverdue } from '../lib/datetime';
import DateTimePicker from './DateTimePicker';

export default function TaskManager() {
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [error, setError] = useState('');

  const loadTasks = async () => {
    const data = await api.getTasks();
    setTasks(data);
  };

  useEffect(() => {
    loadTasks();
    api.getSubjects().then(setSubjects).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (!deadline) {
      setError('Pick a deadline for the task.');
      return;
    }
    try {
      await api.createTask({ title, deadline, subject_id: subjectId || null });
      setTitle('');
      setDeadline('');
      setSubjectId('');
      loadTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleStatus = async (task) => {
    await api.updateTask(task.id, { status: task.status === 'pending' ? 'completed' : 'pending' });
    loadTasks();
  };

  const handleDelete = async (id) => {
    await api.deleteTask(id);
    loadTasks();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-5 grid gap-3 sm:grid-cols-4"
      >
        <input
          required
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-100 placeholder:text-stone-400 rounded-lg px-3 py-2 sm:col-span-2 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
        />
        <DateTimePicker value={deadline} onChange={setDeadline} />
        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          className="border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
        >
          <option value="">No subject</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="sm:col-span-4 bg-stone-900 dark:bg-amber-600 text-white rounded-lg py-2 font-medium hover:bg-stone-800 dark:hover:bg-amber-500 transition"
        >
          Add task
        </button>
      </form>

      {error && <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>}

      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl divide-y divide-stone-100 dark:divide-stone-800">
        {tasks.length === 0 && <p className="p-5 text-sm text-stone-500 dark:text-stone-400">No tasks yet.</p>}
        {tasks.map((task) => {
          const overdue = task.status === 'pending' && isOverdue(task.deadline);
          return (
            <div key={task.id} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={task.status === 'completed'}
                  onChange={() => toggleStatus(task)}
                  className="h-5 w-5 accent-amber-600"
                />
                <div>
                  <p
                    className={`font-medium ${
                      task.status === 'completed'
                        ? 'line-through text-stone-400 dark:text-stone-600'
                        : 'text-stone-800 dark:text-stone-100'
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className={`text-xs ${overdue ? 'text-red-600 dark:text-red-400 font-medium' : 'text-stone-500 dark:text-stone-400'}`}>
                    {formatDeadline(task.deadline)}
                    {overdue ? ' · overdue' : ''}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(task.id)}
                className="text-sm text-stone-400 hover:text-red-600 dark:hover:text-red-400 transition"
              >
                Delete
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
