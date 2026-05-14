import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { FiCreditCard, FiDollarSign, FiPlusCircle } from 'react-icons/fi';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Button from '../components/Button';
import Loader from '../components/Loader';
import Table from '../components/Table';
import api from '../utils/api';
import useToast from '../hooks/useToast';
import { validateRequired } from '../utils/validators';
import { matchesSearch } from '../utils/search';

const paymentMethods = ['Cash', 'UPI', 'Card', 'Bank Transfer'];

export default function Fines() {
  const { showToast } = useToast();
  const router = useRouter();
  const [fines, setFines] = useState([]);
  const [query, setQuery] = useState('');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ member_id: '', title: '', amount: '', status: 'Pending' });
  const [errors, setErrors] = useState({});

  const loadData = () => {
    setLoading(true);
    Promise.all([api.get('/fines'), api.get('/members')])
      .then(([finesResponse, membersResponse]) => {
        setFines(finesResponse.data);
        setMembers(membersResponse.data);
        setForm((current) => ({
          ...current,
          member_id: current.member_id || String(membersResponse.data[0]?.id || '')
        }));
      })
      .catch((error) => showToast(error.response?.data?.detail || 'Payment data load failed'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (typeof router.query.search === 'string') {
      setQuery(router.query.search);
    }
  }, [router.query.search]);

  const totals = useMemo(() => {
    const pending = fines.filter((fine) => fine.status === 'Pending');
    return {
      pendingCount: pending.length,
      completedCount: fines.filter((fine) => fine.status === 'Completed').length,
      pendingAmount: pending.reduce((sum, fine) => sum + Number(fine.amount.replace('$', '')), 0)
    };
  }, [fines]);

  const filteredFines = useMemo(() => {
    return fines.filter((fine) => matchesSearch(fine, query, ['id', 'member_id', 'member', 'title', 'amount', 'status', 'payment_method', 'paid_at', 'created_at']));
  }, [fines, query]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleAddFine = async (event) => {
    event.preventDefault();
    const validation = {
      member_id: validateRequired(form.member_id) ? '' : 'Member is required',
      title: validateRequired(form.title) ? '' : 'Reason is required',
      amount: Number(form.amount) > 0 ? '' : 'Amount must be greater than 0'
    };
    setErrors(validation);
    if (Object.values(validation).some(Boolean)) return;

    setSubmitting(true);
    try {
      const payload = {
        member_id: Number(form.member_id),
        title: form.title,
        amount: Number(form.amount),
        status: form.status
      };
      const response = editingId ? await api.put(`/fines/${editingId}`, payload) : await api.post('/fines', payload);
      console.log('Fine record added:', response.data);
      showToast(editingId ? 'Fine record updated' : 'Fine record added');
      setEditingId(null);
      setForm({ member_id: form.member_id, title: '', amount: '', status: 'Pending' });
      loadData();
    } catch (error) {
      console.error('Error adding fine:', error);
      const errorMessage = error.response?.data?.detail || error.message || 'Fine add failed';
      showToast(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (fine) => {
    setEditingId(fine.id);
    setForm({
      member_id: String(fine.member_id || form.member_id),
      title: fine.title || '',
      amount: String(fine.amount || '').replace('$', ''),
      status: fine.status || 'Pending'
    });
    setErrors({});
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ member_id: form.member_id, title: '', amount: '', status: 'Pending' });
    setErrors({});
  };

  const deleteFine = async (id) => {
    if (!confirm('Delete this payment record?')) return;
    try {
      await api.delete(`/fines/${id}`);
      setFines((current) => current.filter((fine) => fine.id !== id));
      showToast('Payment record deleted');
    } catch (error) {
      showToast(error.response?.data?.detail || 'Payment record delete failed');
    }
  };

  const handlePay = async (id) => {
    try {
      const response = await api.post(`/fines/${id}/pay`, { method: paymentMethod });
      console.log('Payment completed:', response.data);
      showToast(`Payment completed by ${paymentMethod}`);
      loadData();
    } catch (error) {
      console.error('Error processing payment:', error);
      const errorMessage = error.response?.data?.detail || error.message || 'Payment failed';
      showToast(errorMessage);
    }
  };

  const rows = filteredFines.map((fine) => ({
    id: fine.id,
    member: fine.member,
    title: fine.title,
    amount: fine.amount,
    status: fine.status,
    method: fine.payment_method,
    paid_at: fine.paid_at,
    action: (
      <div className="flex flex-wrap gap-2">
        {fine.status === 'Pending'
          ? <Button onClick={() => handlePay(fine.id)} className="px-3 py-2">Mark Paid</Button>
          : <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">Paid</span>}
        <button onClick={() => startEdit(fine)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:border-sky-300 dark:border-slate-700 dark:text-sky-300">Edit</button>
        <button onClick={() => deleteFine(fine.id)} className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:border-rose-300 dark:border-rose-900/50 dark:text-rose-300">Delete</button>
      </div>
    )
  }));

  return (
    <ProtectedRoute>
      <Layout title="Fine & Payment">
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="animate-pop rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-6 text-white shadow-soft">
            <FiDollarSign size={24} />
            <p className="mt-4 text-sm font-medium text-white/80">Pending Amount</p>
            <p className="mt-3 text-4xl font-bold">${totals.pendingAmount.toFixed(2)}</p>
          </div>
          <div className="animate-pop rounded-2xl bg-gradient-to-br from-rose-500 to-pink-600 p-6 text-white shadow-soft">
            <FiPlusCircle size={24} />
            <p className="mt-4 text-sm font-medium text-white/80">Pending Fines</p>
            <p className="mt-3 text-4xl font-bold">{totals.pendingCount}</p>
          </div>
          <div className="animate-pop rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white shadow-soft">
            <FiCreditCard size={24} />
            <p className="mt-4 text-sm font-medium text-white/80">Completed Payments</p>
            <p className="mt-3 text-4xl font-bold">{totals.completedCount}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[360px_1fr]">
          <form onSubmit={handleAddFine} className="surface animate-rise p-6" noValidate>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{editingId ? 'Edit Fine' : 'Add Fine'}</h2>
              {editingId && <button type="button" onClick={resetForm} className="text-sm font-semibold text-sky-600 dark:text-sky-300">Add New Record</button>}
            </div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Member ke naam par fine/payment record create karein.</p>
            <div className="mt-6 space-y-4">
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Member</span>
                <select name="member_id" value={form.member_id} onChange={handleChange} className="field">
                  {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
                </select>
                {errors.member_id && <p className="text-xs text-rose-500">{errors.member_id}</p>}
              </label>
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Reason</span>
                <input name="title" value={form.title} onChange={handleChange} placeholder="Late return, book damage..." className="field" />
                {errors.title && <p className="text-xs text-rose-500">{errors.title}</p>}
              </label>
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Amount</span>
                <input name="amount" type="number" min="1" value={form.amount} onChange={handleChange} placeholder="50" className="field" />
                {errors.amount && <p className="text-xs text-rose-500">{errors.amount}</p>}
              </label>
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Status</span>
                <select name="status" value={form.status} onChange={handleChange} className="field">
                  <option>Pending</option>
                  <option>Completed</option>
                </select>
              </label>
              <Button type="submit" disabled={submitting} className="w-full">{submitting ? 'Saving...' : editingId ? 'Update Record' : 'Add New Record'}</Button>
            </div>
          </form>

          <div className="surface animate-rise p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Payment Records</h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Pending fine ko selected method se paid mark karein.</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, ID, category, email, phone, or status" className="field sm:max-w-72" />
                <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="field sm:max-w-48">
                  {paymentMethods.map((method) => <option key={method}>{method}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-5">
              {loading ? <Loader /> : <Table columns={['ID', 'Member', 'Reason', 'Amount', 'Status', 'Method', 'Paid At', 'Action']} data={rows} />}
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
