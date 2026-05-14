import { useContext } from 'react';
import ToastContext from '../context/ToastContext';

export default function Toast() {
  const { toast } = useContext(ToastContext);
  if (!toast) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-6 z-50 flex justify-center px-4">
      <div className={`pointer-events-auto max-w-sm rounded-3xl border ${toast.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'} px-5 py-4 shadow-soft transition-all duration-300`}> 
        <p className="text-sm font-medium">{toast.message}</p>
      </div>
    </div>
  );
}
