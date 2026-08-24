import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export default function SubjectManager() {
  const [subjects, setSubjects] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const data = await api.getSubjects();
    setSubjects(data);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.createSubject(name);
      setName('');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    await api.deleteSubject(id);
    load();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-5 flex gap-3">
        <input
          required
          placeholder="Subject name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-100 placeholder:text-stone-400 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
        />
        <button
          type="submit"
          className="bg-stone-900 dark:bg-amber-600 text-white rounded-lg px-4 py-2 font-medium hover:bg-stone-800 dark:hover:bg-amber-500 transition"
        >
          Add
        </button>
      </form>

      {error && <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>}

      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl divide-y divide-stone-100 dark:divide-stone-800">
        {subjects.length === 0 && <p className="p-5 text-sm text-stone-500 dark:text-stone-400">No subjects yet.</p>}
        {subjects.map((s) => (
          <div key={s.id} className="p-4 flex items-center justify-between">
            <span className="text-stone-800 dark:text-stone-100">{s.name}</span>
            <button
              onClick={() => handleDelete(s.id)}
              className="text-sm text-stone-400 hover:text-red-600 dark:hover:text-red-400 transition"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
