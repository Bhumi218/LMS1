import { FiBell, FiSearch } from 'react-icons/fi';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';
import ThemeToggle from './ThemeToggle';
import api from '../utils/api';

export default function Navbar({ title }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    const term = query.trim();
    if (!term) {
      setResults([]);
      setOpen(false);
      return;
    }
    const timer = setTimeout(() => {
      api
        .get('/search', { params: { q: term } })
        .then((response) => {
          setResults(response.data);
          setOpen(true);
        })
        .catch(() => {
          setResults([]);
          setOpen(false);
        });
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const closeOnClick = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', closeOnClick);
    return () => document.removeEventListener('mousedown', closeOnClick);
  }, []);

  const goToResult = (route) => {
    setOpen(false);
    router.push(route);
  };

  const submitSearch = () => {
    const term = query.trim();
    if (!term) return;
    if (results[0]?.route) {
      goToResult(results[0].route);
      return;
    }
    router.push(`/books?search=${encodeURIComponent(term)}`);
  };

  const handleGlobalSearch = (event) => {
    if (event.key === 'Enter') {
      submitSearch();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/90">
      <div className="flex flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Professional library management dashboard.</p>
        </div>
        <div ref={searchRef} className="relative flex flex-1 items-center gap-3 rounded-3xl border border-slate-200 bg-slate-100 px-4 py-2 dark:border-slate-800 dark:bg-slate-900 md:max-w-lg">
          <button type="button" onClick={submitSearch} className="text-slate-500 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-300" aria-label="Search">
            <FiSearch />
          </button>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => query.trim() && setOpen(true)}
            onKeyDown={handleGlobalSearch}
            placeholder="Search library data..."
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
          />
          {open && (
            <div className="absolute left-0 right-0 top-14 z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
              {results.length ? (
                results.map((result, index) => (
                  <button
                    key={`${result.module}-${result.title}-${index}`}
                    type="button"
                    onClick={() => goToResult(result.route)}
                    className="block w-full border-b border-slate-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-sky-50 dark:border-slate-800 dark:hover:bg-slate-800"
                  >
                    <span className="text-xs font-semibold uppercase text-sky-600 dark:text-sky-300">{result.module}</span>
                    <span className="mt-1 block text-sm font-semibold text-slate-900 dark:text-white">{result.title}</span>
                    {result.subtitle && <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{result.subtitle}</span>}
                  </button>
                ))
              ) : (
                <p className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">No matching records found</p>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
            <FiBell />
          </button>
          <div className="hidden items-center gap-3 rounded-3xl bg-slate-100 px-4 py-2 dark:bg-slate-900 md:flex">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white dark:bg-gradient-to-r dark:from-sky-600 dark:to-indigo-700 font-semibold">S</span>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Smart Library</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
