import { useEffect, useState } from 'react';
import { useMemo } from 'react';
import { useRouter } from 'next/router';
import { FiActivity, FiBarChart2 } from 'react-icons/fi';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Loader from '../components/Loader';
import Button from '../components/Button';
import Table from '../components/Table';
import api from '../utils/api';
import useToast from '../hooks/useToast';
import { matchesSearch } from '../utils/search';
import { validateRequired } from '../utils/validators';

const palette = [
  'from-sky-500 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-amber-400 to-orange-500',
  'from-rose-500 to-pink-600',
  'from-violet-500 to-fuchsia-600',
  'from-cyan-500 to-blue-600'
];

export default function Reports() {
  const router = useRouter();
  const { showToast } = useToast();
  const [reports, setReports] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ label: '', value: '' });
  const [errors, setErrors] = useState({});

  const loadReports = () => {
    setLoading(true);
    return api
      .get('/reports')
      .then((res) => setReports(res.data))
      .catch((error) => showToast(error.response?.data?.detail || 'Reports load failed'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReports();
  }, []);

  useEffect(() => {
    if (typeof router.query.search === 'string') {
      setQuery(router.query.search);
    }
  }, [router.query.search]);

  const filteredReports = useMemo(() => {
    return reports.filter((item) => matchesSearch(item, query, ['id', 'label', 'value', 'type', 'created_at']));
  }, [reports, query]);

  const customReports = useMemo(() => {
    return filteredReports.filter((item) => item.type === 'Custom');
  }, [filteredReports]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ label: '', value: '' });
    setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = {
      label: validateRequired(form.label) ? '' : 'Report label is required',
      value: validateRequired(form.value) && Number.isFinite(Number(form.value)) ? '' : 'Value must be a number'
    };
    setErrors(validation);
    if (Object.values(validation).some(Boolean)) return;

    setSubmitting(true);
    try {
      const payload = { label: form.label, value: Number(form.value) };
      editingId ? await api.put(`/reports/${editingId}`, payload) : await api.post('/reports', payload);
      showToast(editingId ? 'Report updated' : 'Report added');
      resetForm();
      await loadReports();
    } catch (error) {
      showToast(error.response?.data?.detail || 'Report save failed');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (report) => {
    setEditingId(report.id);
    setForm({ label: report.label || '', value: String(report.value ?? '') });
    setErrors({});
  };

  const deleteReport = async (id) => {
    if (!confirm('Delete this report record?')) return;
    try {
      await api.delete(`/reports/${id}`);
      setReports((current) => current.filter((item) => item.id !== id));
      showToast('Report deleted');
    } catch (error) {
      showToast(error.response?.data?.detail || 'Report delete failed');
    }
  };

  return (
    <ProtectedRoute>
      <Layout title="Reports">
        <section className="surface animate-rise mb-6 overflow-hidden p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Live library reports</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Books, members, attendance, issue records aur fines ka database summary.</p>
            </div>
            <div className="flex items-center gap-3">
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reports" className="field sm:max-w-72" />
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                <FiBarChart2 size={22} />
              </div>
            </div>
          </div>
        </section>

        {loading ? (
          <div className="surface p-8"><Loader /></div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filteredReports.map((item, index) => (
              <div key={item.label} className={`animate-pop rounded-2xl bg-gradient-to-br ${palette[index % palette.length]} p-6 text-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl`}>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-white/80">{item.label}</p>
                  <FiActivity className="text-white/80" />
                </div>
                <p className="mt-5 text-4xl font-bold">{item.value}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 grid gap-6 xl:grid-cols-[360px_1fr]">
          <form onSubmit={handleSubmit} className="surface animate-rise p-6" noValidate>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{editingId ? 'Edit Report' : 'Add Report'}</h2>
              {editingId && <button type="button" onClick={resetForm} className="text-sm font-semibold text-sky-600 dark:text-sky-300">Add New Record</button>}
            </div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Custom report metric database me save karein.</p>
            <div className="mt-6 space-y-4">
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Report Label</span>
                <input name="label" value={form.label} onChange={handleChange} placeholder="Monthly visitors" className="field" />
                {errors.label && <p className="text-xs text-rose-500">{errors.label}</p>}
              </label>
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Value</span>
                <input name="value" type="number" value={form.value} onChange={handleChange} placeholder="120" className="field" />
                {errors.value && <p className="text-xs text-rose-500">{errors.value}</p>}
              </label>
              <Button type="submit" disabled={submitting} className="w-full">{submitting ? 'Saving...' : editingId ? 'Update Record' : 'Add New Record'}</Button>
            </div>
          </form>

          <section className="surface animate-rise p-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Custom Report Records</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Editable report entries saved in the database.</p>
            <div className="mt-5">
              <Table
                columns={['ID', 'Label', 'Value', 'Created At', 'Action']}
                data={customReports.map((report) => ({
                  id: report.id,
                  label: report.label,
                  value: report.value,
                  created_at: report.created_at || '-',
                  action: (
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(report)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:border-sky-300 dark:border-slate-700 dark:text-sky-300">Edit</button>
                      <button onClick={() => deleteReport(report.id)} className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:border-rose-300 dark:border-rose-900/50 dark:text-rose-300">Delete</button>
                    </div>
                  )
                }))}
              />
            </div>
          </section>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
