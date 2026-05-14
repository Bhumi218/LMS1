import { useEffect, useMemo, useState } from 'react';

export default function Table({ columns, data, pageSize = 10 }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [data.length, pageSize]);

  const visibleData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, page, pageSize]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="max-h-[560px] overflow-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
          <thead className="sticky top-0 z-10 bg-gradient-to-r from-sky-50 via-indigo-50 to-emerald-50 text-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 dark:text-slate-300">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-5 py-4 font-semibold uppercase tracking-wider">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-950">
            {visibleData.map((row, idx) => (
              <tr
                key={row.id}
                className="transition-all duration-300 hover:bg-sky-50/70 hover:shadow-inner dark:hover:bg-slate-800 animate-rise"
                style={{ animationDelay: `${idx * 30}ms` }}
              >
                {Object.values(row).map((value, index) => (
                  <td key={`${row.id}-${index}`} className="px-5 py-4 text-slate-700 dark:text-slate-200">{value}</td>
                ))}
              </tr>
            ))}
            {!data.length && (
              <tr>
                <td colSpan={columns.length} className="px-5 py-8 text-center text-slate-500 dark:text-slate-400">No records found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {data.length > pageSize && (
        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between">
          <span>Showing {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, data.length)} of {data.length}</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-xl border border-slate-200 px-3 py-2 disabled:opacity-50 dark:border-slate-700">Previous</button>
            <span className="px-2 font-semibold">{page} / {totalPages}</span>
            <button onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page === totalPages} className="rounded-xl border border-slate-200 px-3 py-2 disabled:opacity-50 dark:border-slate-700">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
