import { useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Button from '../components/Button';
import FormInput from '../components/FormInput';
import useToast from '../hooks/useToast';
import { validateRequired } from '../utils/validators';
import api from '../utils/api';

export default function AddBook() {
  const router = useRouter();
  const { showToast } = useToast();
  const [form, setForm] = useState({ title: '', author: '', category: '', year: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = {
      title: validateRequired(form.title) ? '' : 'Book title is required',
      author: validateRequired(form.author) ? '' : 'Author is required',
      category: validateRequired(form.category) ? '' : 'Category is required',
      year: validateRequired(form.year) ? '' : 'Publication year is required'
    };
    setErrors(validation);

    if (Object.values(validation).every((value) => !value)) {
      setSubmitting(true);
      try {
        const response = await api.post('/books', {
          title: form.title,
          author: form.author,
          category: form.category,
          status: 'Available'
        });
        console.log('Book added successfully:', response.data);
        showToast('New book added successfully');
        setTimeout(() => router.push('/books'), 500);
      } catch (error) {
        console.error('Error adding book:', error);
        const errorMessage = error.response?.data?.detail || error.message || 'Failed to add book';
        showToast(errorMessage);
      } finally {
        setSubmitting(false);
      }
    } else {
      showToast('Please fix the errors below');
    }
  };

  return (
    <ProtectedRoute>
      <Layout title="Add Book">
        <div className="max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Add a new book</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Fill in the book details and save it to the catalog.</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <FormInput label="Book Title" name="title" value={form.title} onChange={handleChange} placeholder="Book title" error={errors.title} />
            <FormInput label="Author" name="author" value={form.author} onChange={handleChange} placeholder="Author name" error={errors.author} />
            <FormInput label="Category" name="category" value={form.category} onChange={handleChange} placeholder="Category" error={errors.category} />
            <FormInput label="Publication Year" name="year" value={form.year} onChange={handleChange} placeholder="2024" error={errors.year} />
            <Button type="submit">Save Book</Button>
          </form>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
