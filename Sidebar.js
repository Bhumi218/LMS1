import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { FiHome, FiBookOpen, FiUsers, FiBarChart2, FiSettings, FiUser, FiClipboard, FiFileText, FiPlusCircle, FiRotateCcw, FiDollarSign, FiLogOut, FiMenu } from 'react-icons/fi';
import useToast from '../hooks/useToast';
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: FiHome },
  { href: '/books', label: 'Books', icon: FiBookOpen },
  { href: '/members', label: 'Members', icon: FiUsers },
  { href: '/attendance', label: 'Attendance', icon: FiFileText },
  { href: '/issue-book', label: 'Issue Book', icon: FiClipboard },
  { href: '/return-book', label: 'Return Book', icon: FiRotateCcw },
  { href: '/fines', label: 'Fine & Payment', icon: FiDollarSign },
  { href: '/reports', label: 'Reports', icon: FiBarChart2 },
  { href: '/profile', label: 'Profile', icon: FiUser },
  { href: '/settings', label: 'Settings', icon: FiSettings }
];

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { user, logout } = useContext(AuthContext);
  const { showToast } = useToast();

  const handleLogout = () => {
    logout();
    showToast('Logged out successfully', 'success');
  };

  return (
    <aside className="fixed inset-x-0 top-0 z-40 border-b border-slate-200 bg-white px-4 py-3 shadow-sm md:static md:h-screen md:w-72 md:border-r md:border-b-0 md:px-0 md:shadow-none dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between md:hidden">
        <Link href="/dashboard" className="text-xl font-semibold text-slate-900 dark:text-white">Library</Link>
        <button onClick={() => setOpen((prev) => !prev)} className="rounded-xl border border-slate-200 p-2 text-slate-700 transition hover:border-slate-300 dark:border-slate-700 dark:text-slate-200">
          <FiMenu size={18} />
        </button>
      </div>
      <div className={`${open ? 'block' : 'hidden'} md:block md:h-full`}>
        <div className="hidden md:block px-6 py-8">
          <Link href="/dashboard" className="text-3xl font-bold text-slate-900 dark:text-white">Library Management System</Link>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Modern library dashboard for staff and members.</p>
        </div>

        <nav className="space-y-1 px-2 py-4 md:px-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link href={item.href} key={item.href} className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${router.pathname === item.href ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm' : 'text-slate-700 hover:bg-sky-50 hover:text-sky-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}`}>
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 hidden rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm dark:border-slate-800 dark:bg-slate-800 md:block">
          <p className="font-semibold text-slate-900 dark:text-white">Staff Portal</p>
          <p className="mt-2 text-slate-500 dark:text-slate-400">Manage books, members, and reports with ease.</p>
          <button onClick={handleLogout} className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-sky-600 px-4 py-2 text-white transition hover:bg-sky-500">
            <FiLogOut /> Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
