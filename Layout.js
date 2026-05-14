import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function Layout({ title, children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-emerald-50 text-slate-900 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 dark:text-slate-100">
      <div className="md:flex">
        <Sidebar />
        <div className="flex-1 min-h-screen md:ml-72">
          <Navbar title={title} />
          <main className="animate-rise px-4 py-6 md:px-8 md:py-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
