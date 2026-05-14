export default function Loader() {
  return (
    <div className="flex min-h-[250px] items-center justify-center">
      <style>{`
        @keyframes spin-smooth {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      <div className="inline-flex flex-col items-center gap-4">
        <div 
          className="inline-flex h-16 w-16 items-center justify-center rounded-full border-4 border-slate-200 border-t-sky-600 dark:border-slate-700 dark:border-t-sky-400" 
          style={{ animation: 'spin-smooth 0.8s linear infinite' }}
        />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Loading...</p>
      </div>
    </div>
  );
}
