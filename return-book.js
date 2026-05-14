import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Table from '../components/Table';
import Button from '../components/Button';
import Loader from '../components/Loader';
import useToast from '../hooks/useToast';
import api from '../utils/api';
import { matchesSearch } from '../utils/search';

export default function ReturnBook() {
  const { showToast } = useToast();
  const router = useRouter();
  const [issues, setIssues] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const loadIssues = () => {
    setLoading(true);
    api
      .get('/issues')
      .then((res) => setIssues(res.data))
      .catch((error) => showToast(error.response?.data?.detail || 'Return records load failed'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadIssues();
  }, []);

  useEffect(() => {
    if (typeof router.query.search === 'string') {
      setQuery(router.query.search);
    }
  }, [router.query.search]);

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => matchesSearch(issue, query, ['id', 'title', 'member', 'due_date', 'return_date', 'status']));
  }, [issues, query]);

  const handleReturn = async (id) => {
    try {
      const response = await api.post(`/issues/${id}/return`);
      console.log('Book returned successfully:', response.data);
      showToast('Book returned successfully');
      loadIssues();
    } catch (error) {
      console.error('Error returning book:', error);
      const errorMessage = error.response?.data?.detail || error.message || 'Return failed';
      showToast(errorMessage);
    }
  };

  const deleteIssue = async (id) => {
    if (!confirm('Delete this return record?')) return;
    try {
      await api.delete(`/issues/${id}`);
      setIssues((current) => current.filter((issue) => issue.id !== id));
      showToast('Return record deleted');
    } catch (error) {
      showToast(error.response?.data?.detail || 'Return record delete failed');
    }
  };

  const rows = filteredIssues.map((issue) => ({
    id: issue.id,
    title: issue.title,
    member: issue.member,
    due_date: issue.due_date,
    return_date: issue.return_date,
    status: <StatusBadge status={issue.status} />,
    action: (
      <div className="flex flex-wrap gap-2">
        {issue.status === 'Returned'
          ? <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">Done</span>
          : <Button onClick={() => handleReturn(issue.id)} className="px-3 py-2">Return</Button>}
        <button onClick={() => deleteIssue(issue.id)} className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:border-rose-300 dark:border-rose-900/50 dark:text-rose-300">Delete</button>
      </div>
    )
  }));

  return (
    <ProtectedRoute>
      <Layout title="Return Book">
        <div className="surface animate-rise p-8">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Return processing</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Issued books yahin se return karein. Late return par fine automatically create hota hai.</p>
            </div>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, ID, category, email, phone, or status" className="field sm:max-w-72" />
          </div>
          {loading ? <Loader /> : <Table columns={['ID', 'Title', 'Member', 'Due Date', 'Return Date', 'Status', 'Action']} data={rows} />}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Returned: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    Overdue: 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
    'Due Today': 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
    Issued: 'bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300'
  };

  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status] || styles.Issued}`}>{status}</span>;
}
