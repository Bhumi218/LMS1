import { useEffect, useState } from 'react';
import { FiBookOpen, FiClipboard, FiDollarSign, FiUsers } from 'react-icons/fi';
import api from '../utils/api';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Card from '../components/Card';
import Loader from '../components/Loader';

export default function Dashboard() {
  const [serverData, setServerData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setServerData(res.data))
      .catch(() => setServerData(null))
      .finally(() => setLoading(false));
  }, []);

  const cards = serverData
    ? [
        { title: 'Active Books', value: serverData.activeBooks, icon: FiBookOpen, color: 'from-sky-500 to-indigo-600' },
        { title: 'Members', value: serverData.members, icon: FiUsers, color: 'from-emerald-500 to-teal-600' },
        { title: 'Books Issued', value: serverData.booksIssued, icon: FiClipboard, color: 'from-violet-500 to-fuchsia-600' },
        { title: 'Pending Fines', value: serverData.pendingFines, icon: FiDollarSign, color: 'from-amber-400 to-orange-500' }
      ]
    : [];

  return (
    <ProtectedRoute>
      <Layout title="Dashboard">
        <section className="grid gap-6 lg:grid-cols-2 xl:grid-cols-4">
          {loading ? (
            <div className="surface col-span-full p-8"><Loader /></div>
          ) : cards.map((card) => {
            const Icon = card.icon;
            return (
              <Card
                key={card.title}
                title={card.title}
                value={card.value}
                description={<span className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br ${card.color} text-white`}><Icon /></span>}
              />
            );
          })}
        </section>

        <section className="surface animate-rise mt-10 p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Quick overview</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Database se live library activity aur metrics.</p>
            </div>
            <div className="rounded-2xl bg-sky-100 px-4 py-3 text-sm font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">Updated live</div>
          </div>

          {loading ? (
            <div className="mt-8"><Loader /></div>
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {(serverData?.reports || []).map((report) => (
                <div key={report.label} className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-sky-50 p-5 transition duration-300 hover:-translate-y-1 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
                  <p className="text-sm text-slate-500 dark:text-slate-400">{report.label}</p>
                  <p className="mt-4 text-3xl font-semibold text-slate-900 dark:text-white">{report.value}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </Layout>
    </ProtectedRoute>
  );
}
