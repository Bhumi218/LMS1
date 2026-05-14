export default function Card({ title, value, description, className = '' }) {
  return (
    <article className={`animate-pop rounded-2xl border border-white/70 bg-gradient-to-br from-white/95 to-slate-50/95 p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-sky-200 dark:border-slate-800 dark:bg-gradient-to-br dark:from-slate-900/95 dark:to-slate-800/95 dark:hover:border-sky-900 ${className}`}>
      <p className="text-sm font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</p>
      <h2 className="mt-4 text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent dark:from-white dark:to-slate-200">{value}</h2>
      {description && <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{description}</p>}
    </article>
  );
}
