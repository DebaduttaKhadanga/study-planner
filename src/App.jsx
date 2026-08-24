import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import TaskManager from './components/TaskManager';
import SubjectManager from './components/SubjectManager';
import Timer from './components/Timer';

export default function App() {
  const { user } = useAuth();
  const [authView, setAuthView] = useState('login');
  const [tab, setTab] = useState('dashboard');

  if (!user) {
    return authView === 'login' ? (
      <Login onSwitch={() => setAuthView('register')} />
    ) : (
      <Register onSwitch={() => setAuthView('login')} />
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950">
      <Navbar tab={tab} onTabChange={setTab} />
      <main className="max-w-5xl mx-auto px-4 py-8">
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'tasks' && <TaskManager />}
        {tab === 'subjects' && <SubjectManager />}
        {tab === 'timer' && <Timer />}
      </main>
    </div>
  );
}
