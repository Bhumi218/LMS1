import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Button from '../components/Button';
import Loader from '../components/Loader';
import Table from '../components/Table';
import api from '../utils/api';
import useToast from '../hooks/useToast';
import { matchesSearch } from '../utils/search';
import { validateRequired } from '../utils/validators';

export default function Attendance() {
  const { showToast } = useToast();
  const router = useRouter();
  const [records, setRecords] = useState([]);
  const [members, setMembers] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ member_id: '', member_name: '', course: '', entry_time: '', exit_time: '', attendance_date: new Date().toISOString().slice(0, 10), status: 'Present' });
  const [errors, setErrors] = useState({});

  const loadData = async () => {
    setLoading(true);
    try {
      const [attendanceResponse, membersResponse] = await Promise.all([api.get('/attendance'), api.get('/members')]);
      setRecords(attendanceResponse.data);
      setMembers(membersResponse.data);
      setForm((current) => ({ ...current, member_id: current.member_id || String(membersResponse.data[0]?.id || '') }));
    } catch (error) {
      showToast(error.response?.data?.detail || 'Attendance records load failed');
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

  const filteredRecords = useMemo(() => {
    return records.filter((record) => matchesSearch(record, query, ['id', 'member_id', 'member_name', 'course', 'entry_time', 'exit_time', 'date', 'status']));
  }, [records, query]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ member_id: String(members[0]?.id || ''), member_name: '', course: '', entry_time: '', exit_time: '', attendance_date: new Date().toISOString().slice(0, 10), status: 'Present' });
    setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = {
      member_name: form.member_id ? '' : validateRequired(form.member_name) ? '' : 'Member name is required',
      course: validateRequired(form.course) ? '' : 'Course is required',
      attendance_date: validateRequired(form.attendance_date) ? '' : 'Date is required'
    };
    setErrors(validation);
    if (Object.values(validation).some(Boolean)) return;

    setSubmitting(true);
    try {
      const payload = {
        member_id: form.member_id ? Number(form.member_id) : null,
        member_name: form.member_name,
        course: form.course,
        entry_time: form.entry_time,
        exit_time: form.exit_time,
        attendance_date: form.attendance_date,
        status: form.status
      };
      editingId ? await api.put(`/attendance/${editingId}`, payload) : await api.post('/attendance', payload);
      showToast(editingId ? 'Attendance record updated' : 'Attendance record added');
      resetForm();
      loadData();
    } catch (error) {
      showToast(error.response?.data?.detail || 'Attendance save failed');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (record) => {
    setEditingId(record.id);
    setForm({
      member_id: record.member_id ? String(record.member_id) : '',
      member_name: record.member_name || '',
      course: record.course || '',
      entry_time: record.entry_time || '',
      exit_time: record.exit_time || '',
      attendance_date: record.date || new Date().toISOString().slice(0, 10),
      status: record.status || 'Present'
    });
    setErrors({});
  };

  const deleteRecord = async (id) => {
    if (!confirm('Delete this attendance record?')) return;
    try {
      await api.delete(`/attendance/${id}`);
      setRecords((current) => current.filter((record) => record.id !== id));
      showToast('Attendance record deleted');
    } catch (error) {
      showToast(error.response?.data?.detail || 'Attendance delete failed');
    }
  };

  return (
    <ProtectedRoute>
      <Layout title="Attendance">
        <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
          <form onSubmit={handleSubmit} className="surface animate-rise p-6" noValidate>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">{editingId ? 'Edit Attendance' : 'Add Attendance'}</h2>
              {editingId && <button type="button" onClick={resetForm} className="text-sm font-semibold text-sky-600 dark:text-sky-300">Add New Record</button>}
            </div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Student/member attendance records manage karein.</p>
            <div className="mt-6 space-y-4">
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Member</span>
                <select name="member_id" value={form.member_id} onChange={handleChange} className="field">
                  <option value="">Manual name</option>
                  {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
                </select>
              </label>
              {!form.member_id && (
                <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                  <span className="font-medium">Member Name</span>
                  <input name="member_name" value={form.member_name} onChange={handleChange} className="field" placeholder="Student name" />
                  {errors.member_name && <p className="text-xs text-rose-500">{errors.member_name}</p>}
                </label>
              )}
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Course</span>
                <input name="course" value={form.course} onChange={handleChange} className="field" placeholder="Course name" />
                {errors.course && <p className="text-xs text-rose-500">{errors.course}</p>}
              </label>
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Entry Time</span>
                <input name="entry_time" type="time" value={form.entry_time} onChange={handleChange} className="field" />
              </label>
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Exit Time</span>
                <input name="exit_time" type="time" value={form.exit_time} onChange={handleChange} className="field" />
              </label>
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Date</span>
                <input name="attendance_date" type="date" value={form.attendance_date} onChange={handleChange} className="field" />
                {errors.attendance_date && <p className="text-xs text-rose-500">{errors.attendance_date}</p>}
              </label>
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Status</span>
                <select name="status" value={form.status} onChange={handleChange} className="field">
                  <option>Present</option>
                  <option>Absent</option>
                </select>
              </label>
              <Button type="submit" disabled={submitting} className="w-full">{submitting ? 'Saving...' : editingId ? 'Update Record' : 'Add New Record'}</Button>
            </div>
          </form>

          <section className="surface animate-rise p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Attendance Records</h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Search and maintain saved attendance records.</p>
              </div>
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search attendance records" className="field sm:max-w-72" />
            </div>
            <div className="mt-5">
              {loading ? <Loader /> : (
                <Table
                  columns={['ID', 'Member ID', 'Member Name', 'Course', 'Entry Time', 'Exit Time', 'Date', 'Status', 'Action']}
                  data={filteredRecords.map((record) => ({
                    id: record.id,
                    member_id: record.member_id || '-',
                    member_name: record.member_name,
                    course: record.course,
                    entry_time: record.entry_time || '-',
                    exit_time: record.exit_time || '-',
                    date: record.date,
                    status: record.status,
                    action: (
                      <div className="flex gap-2">
                        <button onClick={() => startEdit(record)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:border-sky-300 dark:border-slate-700 dark:text-sky-300">Edit</button>
                        <button onClick={() => deleteRecord(record.id)} className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:border-rose-300 dark:border-rose-900/50 dark:text-rose-300">Delete</button>
                      </div>
                    )
                  }))}
                />
              )}
            </div>
          </section>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
