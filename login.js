import { useContext, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AuthContext from '../context/AuthContext';
import useToast from '../hooks/useToast';
import Button from '../components/Button';
import FormInput from '../components/FormInput';
import { validateEmail, validatePassword } from '../utils/validators';

export default function Login() {
  const { login } = useContext(AuthContext);
  const { showToast } = useToast();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = {
      email: validateEmail(form.email) ? '' : 'Enter a valid email',
      password: validatePassword(form.password) ? '' : 'Password must contain at least 6 characters'
    };
    setErrors(validation);

    if (!validation.email && !validation.password) {
      const result = await login({ email: form.email, password: form.password });
      if (result.success) {
        showToast('Welcome back to the library portal');
        router.push('/dashboard');
      } else {
        showToast(result.detail);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="mx-auto w-full max-w-md rounded-[2rem] border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">Library Admin</p>
          <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">Sign in to your account</h1>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Secure access to the library dashboard and management tools.</p>
        </div>
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <FormInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="admin@library.com" error={errors.email} />
          <FormInput label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Enter your password" error={errors.password} />
          <Button type="submit" className="w-full">Sign In</Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">New here? <Link href="/signup" className="font-semibold text-sky-600 hover:text-sky-500">Create an account</Link></p>
      </div>
    </div>
  );
}
