export default function Button({ children, type = 'button', className = '', ...props }) {
  return (
    <button 
      type={type} 
      className={`inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-sky-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:from-sky-500 hover:to-indigo-500 hover:shadow-xl active:translate-y-0 active:shadow-md disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
}
