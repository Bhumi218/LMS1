import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Button from '../components/Button';
import Loader from '../components/Loader';
import Table from '../components/Table';
import useToast from '../hooks/useToast';
import api from '../utils/api';
import { validateRequired } from '../utils/validators';
import { matchesSearch } from '../utils/search';

export default function IssueBook() {
  const { showToast } = useToast();
  const router = useRouter();
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [issues, setIssues] = useState([]);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({ member_id: '', book_id: '', due_date: '' });
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [membersResponse, booksResponse, issuesResponse] = await Promise.all([
        api.get('/members'),
        api.get('/books'),
        api.get('/issues')
      ]);
      setMembers(membersResponse.data);
      setBooks(booksResponse.data);
      setIssues(issuesResponse.data);
      setForm((current) => ({
        ...current,
        member_id: current.member_id || String(membersResponse.data[0]?.id || ''),
        book_id: current.book_id || String(booksResponse.data.find((book) => book.status !== 'Issued')?.id || '')
      }));
    } catch (error) {
      showToast(error.response?.data?.detail || 'Issue data load failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (typeof router.query.search === 'string') {
      setQuery(router.query.search);
    }
  }, [router.query.search]);

  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => matchesSearch(issue, query, ['id', 'title', 'member', 'issue_date', 'due_date', 'return_date', 'status']));
  }, [issues, query]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = {
      member_id: validateRequired(form.member_id) ? '' : 'Member is required',
      book_id: validateRequired(form.book_id) ? '' : 'Book is required',
      due_date: validateRequired(form.due_date) ? '' : 'Due date is required'
    };
    setErrors(validation);
    if (Object.values(validation).some(Boolean)) return;

    setSubmitting(true);
    try {
      const payload = {
        member_id: Number(form.member_id),
        book_id: Number(form.book_id),
        due_date: form.due_date
      };
      const response = editingId ? await api.put(`/issues/${editingId}`, payload) : await api.post('/issues', payload);
      console.log('Book issued successfully:', response.data);
      showToast(editingId ? 'Issue record updated' : 'Book issued successfully');
      setEditingId(null);
      setForm({ member_id: form.member_id, book_id: '', due_date: '' });
      await loadData();
    } catch (error) {
      console.error('Error issuing book:', error);
      const errorMessage = error.response?.data?.detail || error.message || 'Book issue failed';
      showToast(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (issue) => {
    const member = members.find((item) => item.name === issue.member);
    const book = books.find((item) => item.title === issue.title);
    setEditingId(issue.id);
    setForm({
      member_id: String(member?.id || ''),
      book_id: String(book?.id || ''),
      due_date: issue.due_date || ''
    });
    setErrors({});
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ member_id: form.member_id, book_id: '', due_date: '' });
    setErrors({});
  };

  const deleteIssue = async (id) => {
    if (!confirm('Delete this issue record?')) return;
    try {
      await api.delete(`/issues/${id}`);
      setIssues((current) => current.filter((issue) => issue.id !== id));
      showToast('Issue record deleted');
      loadData();
    } catch (error) {
      showToast(error.response?.data?.detail || 'Issue record delete failed');
    }
  };

  return (
    <ProtectedRoute>
      <Layout title="Issue Book">
        <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
          <form className="surface animate-rise p-6" onSubmit={handleSubmit} noValidate>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">{editingId ? 'Edit issue' : 'Issue a book'}</h2>
              {editingId && <button type="button" onClick={resetForm} className="text-sm font-semibold text-sky-600 dark:text-sky-300">Add New Record</button>}
            </div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Database se member aur available book select karein.</p>
            {loading ? <div className="mt-8"><Loader /></div> : (
              <div className="mt-8 space-y-5">
                <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                  <span className="font-medium">Member</span>
                  <select name="member_id" value={form.member_id} onChange={handleChange} className="field">
                    {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
                  </select>
                  {errors.member_id && <p className="text-xs text-rose-500">{errors.member_id}</p>}
                </label>
                <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                  <span className="font-medium">Available Book</span>
                  <select name="book_id" value={form.book_id} onChange={handleChange} className="field">
                    <option value="">Select book</option>
                    {books.filter((book) => book.status !== 'Issued' || String(book.id) === form.book_id).map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}
                  </select>
                  {errors.book_id && <p className="text-xs text-rose-500">{errors.book_id}</p>}
                </label>
                <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                  <span className="font-medium">Due Date</span>
                  <input name="due_date" type="date" value={form.due_date} onChange={handleChange} className="field" />
                  {errors.due_date && <p className="text-xs text-rose-500">{errors.due_date}</p>}
                </label>
                <Button type="submit" disabled={submitting} className="w-full">{submitting ? 'Saving...' : editingId ? 'Update Record' : 'Add New Record'}</Button>
              </div>
            )}
          </form>

          <section className="surface animate-rise p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Issue History</h2>
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, ID, category, email, phone, or status" className="field sm:max-w-72" />
            </div>
            <div className="mt-5">
              <Table
                columns={['ID', 'Book', 'Member', 'Issue Date', 'Due Date', 'Return Date', 'Status', 'Action']}
                data={filteredIssues.map((issue) => ({
                  ...issue,
                  action: (
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(issue)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:border-sky-300 dark:border-slate-700 dark:text-sky-300">Edit</button>
                      <button onClick={() => deleteIssue(issue.id)} className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:border-rose-300 dark:border-rose-900/50 dark:text-rose-300">Delete</button>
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
