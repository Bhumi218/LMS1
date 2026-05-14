import Link from 'next/link';

export default function Custom404() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="max-w-xl rounded-[2rem] border border-slate-200 bg-white p-10 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">Page not found</p>
        <h1 className="mt-6 text-6xl font-bold text-slate-900 dark:text-white">404</h1>
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">The page you are looking for doesn’t exist or has been moved.</p>
        <Link href="/" className="mt-8 inline-flex rounded-3xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-500">Back to Home</Link>
      </div>
    </div>
  );
}
