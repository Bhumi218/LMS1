import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Button from '../components/Button';
import FormInput from '../components/FormInput';
import Loader from '../components/Loader';
import useToast from '../hooks/useToast';
import api from '../utils/api';
import { validateRequired } from '../utils/validators';

export default function EditBook() {
  const router = useRouter();
  const { id } = router.query;
  const { showToast } = useToast();
  const [form, setForm] = useState({ title: '', author: '', category: '', status: 'Available' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    api
      .get(`/books/${id}`)
      .then((res) => setForm({
        title: res.data.title,
        author: res.data.author,
        category: res.data.category,
        status: res.data.status
      }))
      .catch(() => showToast('Book load nahi ho payi'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = {
      title: validateRequired(form.title) ? '' : 'Book title is required',
      author: validateRequired(form.author) ? '' : 'Author is required',
      category: validateRequired(form.category) ? '' : 'Category is required'
    };
    setErrors(validation);

    if (Object.values(validation).some(Boolean)) return;

    setSubmitting(true);
    try {
      await api.put(`/books/${id}`, form);
      showToast('Book details updated');
      router.push('/books');
    } catch (error) {
      showToast(error.response?.data?.detail || 'Book update failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProtectedRoute>
      <Layout title="Edit Book">
        <div className="surface animate-rise max-w-2xl p-8">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Edit book details</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Database me saved book metadata update karein.</p>
          {loading ? (
            <div className="mt-8"><Loader /></div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
              <FormInput label="Book Title" name="title" value={form.title} onChange={handleChange} placeholder="Book title" error={errors.title} />
              <FormInput label="Author" name="author" value={form.author} onChange={handleChange} placeholder="Author name" error={errors.author} />
              <FormInput label="Category" name="category" value={form.category} onChange={handleChange} placeholder="Category" error={errors.category} />
              <label className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-medium">Status</span>
                <select name="status" value={form.status} onChange={handleChange} className="field">
                  <option>Available</option>
                  <option>Issued</option>
                  <option>Returned</option>
                </select>
              </label>
              <Button type="submit" disabled={submitting}>{submitting ? 'Updating...' : 'Update Book'}</Button>
            </form>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
