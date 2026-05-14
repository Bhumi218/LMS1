import { useContext, useEffect, useState } from 'react';
import { FiBookOpen, FiMail, FiUsers } from 'react-icons/fi';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import AuthContext from '../context/AuthContext';
import api from '../utils/api';

export default function Profile() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({ activeBooks: 0, members: 0 });

  useEffect(() => {
    api.get('/dashboard').then((res) => setStats(res.data)).catch(() => {});
  }, []);

  return (
    <ProtectedRoute>
      <Layout title="Profile">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="animate-pop rounded-2xl bg-gradient-to-br from-sky-600 to-indigo-700 p-6 text-white shadow-soft">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-2xl font-bold">
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </div>
            <h2 className="mt-5 text-2xl font-semibold">{user?.name || 'Library User'}</h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-white/80"><FiMail /> {user?.email || 'user@library.com'}</p>
            <p className="mt-4 rounded-2xl bg-white/10 px-4 py-3 text-sm text-white/85">Library Manager</p>
          </div>
          <div className="surface animate-rise p-6 lg:col-span-2">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Account Overview</h3>
            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">Yeh profile current logged-in account aur live database stats se linked hai.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-sky-50 p-5 dark:bg-sky-500/10">
                <FiBookOpen className="text-sky-600 dark:text-sky-300" />
                <p className="mt-3 text-sm uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Active books</p>
                <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{stats.activeBooks}</p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-5 dark:bg-emerald-500/10">
                <FiUsers className="text-emerald-600 dark:text-emerald-300" />
                <p className="mt-3 text-sm uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Members</p>
                <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">{stats.members}</p>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
