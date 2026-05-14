import { useContext, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AuthContext from '../context/AuthContext';
import useToast from '../hooks/useToast';
import Button from '../components/Button';
import FormInput from '../components/FormInput';
import { validateEmail, validatePassword, validateRequired } from '../utils/validators';

export default function Signup() {
  const { signup } = useContext(AuthContext);
  const { showToast } = useToast();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = {
      name: validateRequired(form.name) ? '' : 'Name is required',
      email: validateEmail(form.email) ? '' : 'Enter a valid email',
      password: validatePassword(form.password) ? '' : 'Password must be 6+ characters'
    };
    setErrors(validation);

    if (!validation.name && !validation.email && !validation.password) {
      const result = await signup(form);
      if (result.success) {
        showToast('Welcome to the library portal');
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
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">Join Smart Library</p>
          <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">Create your account</h1>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Register and start managing books, members, and reports.</p>
        </div>
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <FormInput label="Full Name" name="name" value={form.name} onChange={handleChange} placeholder="Jane Doe" error={errors.name} />
          <FormInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="jane@example.com" error={errors.email} />
          <FormInput label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Create a password" error={errors.password} />
          <Button type="submit" className="w-full">Sign Up</Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">Already have an account? <Link href="/login" className="font-semibold text-sky-600 hover:text-sky-500">Sign in</Link></p>
      </div>
    </div>
  );
}
