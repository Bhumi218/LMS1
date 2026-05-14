import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import Table from '../components/Table';
import { booksList } from '../utils/dummyData';
import Button from '../components/Button';
import api from '../utils/api';
import Loader from '../components/Loader';
import useToast from '../hooks/useToast';
import { matchesSearch } from '../utils/search';

export default function Books() {
  const { showToast } = useToast();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/books')
      .then((res) => setBooks(res.data))
      .catch(() => setBooks(booksList))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (typeof router.query.search === 'string') {
      setQuery(router.query.search);
    }
  }, [router.query.search]);

  const filteredBooks = useMemo(() => {
    return books.filter((item) => matchesSearch(item, query, ['id', 'title', 'author', 'category', 'status']));
  }, [query, books]);

  const deleteBook = async (id) => {
    if (!confirm('Delete this book record?')) return;
    try {
      await api.delete(`/books/${id}`);
      setBooks((current) => current.filter((book) => book.id !== id));
      showToast('Book deleted');
    } catch (error) {
      showToast(error.response?.data?.detail || 'Book delete failed');
    }
  };

  return (
    <ProtectedRoute>
      <Layout title="Books Management">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Library Books</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Search, review, and edit book inventory.</p>
          </div>
          <Link href="/add-book"><Button>Add New Record</Button></Link>
        </div>

        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, ID, category, email, phone, or status"
            className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-900/30 md:max-w-md"
          />
        </div>

        {loading ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"><Loader /></div>
        ) : (
          <Table
            columns={['ID', 'Title', 'Author', 'Category', 'Status', 'Action']}
            data={filteredBooks.map((book) => ({
              id: book.id,
              title: <Link href={`/edit-book?id=${book.id}`} className="font-semibold text-sky-600 hover:text-sky-500">{book.title}</Link>,
              author: book.author,
              category: book.category,
              status: book.status,
              action: (
                <div className="flex gap-2">
                  <Link href={`/edit-book?id=${book.id}`} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:border-sky-300 dark:border-slate-700 dark:text-sky-300">Edit</Link>
                  <button onClick={() => deleteBook(book.id)} className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:border-rose-300 dark:border-rose-900/50 dark:text-rose-300">Delete</button>
                </div>
              )
            }))}
          />
        )}

        <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <p>Tap a book title to edit or update its inventory details. The UI now reads book inventory from the Python backend.</p>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
