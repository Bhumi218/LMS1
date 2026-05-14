import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Table from '../components/Table';
import { membersList } from '../utils/dummyData';
import api from '../utils/api';
import Loader from '../components/Loader';
import Button from '../components/Button';
import FormInput from '../components/FormInput';
import useToast from '../hooks/useToast';
import { validateEmail, validateRequired } from '../utils/validators';
import { matchesSearch } from '../utils/search';

export default function Members() {
  const [members, setMembers] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', membership: 'Bronze' });
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const router = useRouter();

  const loadMembers = () => {
    setLoading(true);
    return api
      .get('/members')
      .then((res) => setMembers(res.data))
      .catch(() => setMembers(membersList))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMembers();
  }, []);

  useEffect(() => {
    if (typeof router.query.search === 'string') {
      setQuery(router.query.search);
    }
  }, [router.query.search]);

  const filteredMembers = useMemo(() => {
    return members.filter((member) => matchesSearch(member, query, ['id', 'name', 'email', 'phone', 'membership', 'joined']));
  }, [members, query]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = {
      name: validateRequired(form.name) ? '' : 'Name is required',
      email: validateEmail(form.email) ? '' : 'Enter a valid email'
    };
    setErrors(validation);

    if (Object.values(validation).some(Boolean)) {
      showToast('Please fix the errors below');
      return;
    }

    setSubmitting(true);
    try {
      const response = editingId ? await api.put(`/members/${editingId}`, form) : await api.post('/members', form);
      console.log('Member added successfully:', response.data);
      showToast(editingId ? 'Member updated successfully' : 'Member added successfully');
      setEditingId(null);
      setForm({ name: '', email: '', phone: '', membership: 'Bronze' });
      await loadMembers();
    } catch (error) {
      console.error('Error adding member:', error);
      const errorMessage = error.response?.data?.detail || error.message || 'Failed to add member';
      showToast(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (member) => {
    setEditingId(member.id);
    setForm({
      name: member.name || '',
      email: member.email || '',
      phone: member.phone || '',
      membership: member.membership || 'Bronze'
    });
    setErrors({});
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ name: '', email: '', phone: '', membership: 'Bronze' });
    setErrors({});
  };

  const deleteMember = async (id) => {
    if (!confirm('Delete this member record?')) return;
    try {
      await api.delete(`/members/${id}`);
      setMembers((current) => current.filter((member) => member.id !== id));
      showToast('Member deleted');
    } catch (error) {
      showToast(error.response?.data?.detail || 'Member delete failed');
    }
  };

  return (
    <ProtectedRoute>
      <Layout title="Members">
        <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
          <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900" noValidate>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{editingId ? 'Edit Member' : 'Add Member'}</h2>
              {editingId && <button type="button" onClick={resetForm} className="text-sm font-semibold text-sky-600 dark:text-sky-300">Add New Record</button>}
            </div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Naya member add karein, phir attendance portal me uski attendance mark karein.</p>
            <div className="mt-6 space-y-5">
              <FormInput label="Full Name" name="name" value={form.name} onChange={handleChange} placeholder="Student name" error={errors.name} />
              <FormInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="student@example.com" error={errors.email} />
              <FormInput label="Phone Number" name="phone" value={form.phone} onChange={handleChange} placeholder="Phone number" />
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Membership</span>
                <select
                  name="membership"
                  value={form.membership}
                  onChange={handleChange}
                  className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option>Bronze</option>
                  <option>Silver</option>
                  <option>Gold</option>
                </select>
              </label>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? 'Saving...' : editingId ? 'Update Record' : 'Add New Record'}
              </Button>
            </div>
          </form>

          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Members List</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">View all registered members and membership status.</p>
            </div>
          </div>
          <div className="mt-6">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, ID, category, email, phone, or status"
              className="field md:max-w-md"
            />
          </div>
          <div className="mt-6">
            {loading ? <Loader /> : (
              <Table
                columns={['ID', 'Name', 'Email', 'Phone', 'Membership', 'Joined', 'Action']}
                data={filteredMembers.map((member) => ({
                  id: member.id,
                  name: member.name,
                  email: member.email,
                  phone: member.phone || '-',
                  membership: member.membership,
                  joined: member.joined,
                  action: (
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(member)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:border-sky-300 dark:border-slate-700 dark:text-sky-300">Edit</button>
                      <button onClick={() => deleteMember(member.id)} className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:border-rose-300 dark:border-rose-900/50 dark:text-rose-300">Delete</button>
                    </div>
                  )
                }))}
              />
            )}
          </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
