import Link from 'next/link';
import { FiArrowRight, FiBookOpen, FiUsers, FiBarChart2 } from 'react-icons/fi';

const features = [
  { title: 'Library Analytics', description: 'Real-time activity tracking and reports.', icon: FiBarChart2 },
  { title: 'Book Management', description: 'Manage inventory and catalog with ease.', icon: FiBookOpen },
  { title: 'Member Dashboard', description: 'Keep full visibility of member activity.', icon: FiUsers }
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-slate-100 to-white px-4 py-12 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
      <div className="mx-auto max-w-6xl rounded-[2rem] border border-slate-200 bg-white/90 p-8 shadow-soft backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/95">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="space-y-6">
            <span className="inline-flex rounded-full bg-sky-100 px-4 py-2 text-sm font-semibold text-sky-700 dark:bg-slate-800 dark:text-sky-300">Library Management System</span>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">Professional library experience with modern workflows.</h1>
            <p className="max-w-xl text-slate-600 dark:text-slate-300">Build a complete library admin interface with responsive navigation, data tables, reports, and a polished blue-white theme.</p>
            <div className="flex flex-wrap gap-4">
              <Link href="/login" className="inline-flex items-center rounded-3xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-500">Get Started</Link>
              <Link href="/dashboard" className="inline-flex items-center rounded-3xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-900">View Demo</Link>
            </div>
          </section>

          <section className="grid gap-4 rounded-[2rem] bg-slate-50 p-6 dark:bg-slate-900">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300"><Icon size={20} /></div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{feature.description}</p>
                </div>
              );
            })}
            <div className="mt-4 rounded-3xl bg-sky-600 px-6 py-5 text-white">
              <h3 className="text-lg font-semibold">Professional presentation</h3>
              <p className="mt-2 text-sm text-sky-100">Everything is designed to work well across mobile, tablet, and desktop.</p>
              <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-sky-100"><FiArrowRight /> Modern UI ready.</div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
