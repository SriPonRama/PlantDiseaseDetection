import { useAuth } from '@/context/AuthContext';
import { useToasts } from '@/context/ToastContext';
import { z } from 'zod';
import { LockKeyhole, Mail, UserRound } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const signupSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Confirm your password'),
}).refine((data) => data.password === data.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });

export default function Signup() {
  const { signup, isAuthenticated } = useAuth();
  const { pushToast } = useToasts();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const redirectPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectPath]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = signupSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [issue.path[0] as string, issue.message])));
      return;
    }
    setErrors({});
    try {
      setLoading(true);
      await signup(form);
      pushToast({ tone: 'success', title: 'Account created', message: 'Your profile is ready for predictions.' });
      navigate(redirectPath, { replace: true });
    } catch (err: any) {
      const msg = err?.response?.data?.detail || err?.message || 'Signup failed';
      pushToast({ tone: 'error', title: 'Signup failed', message: String(msg) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-140px)] max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
      <div className="space-y-6">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-700">{t('nav.signup')}</p>
        <h1 className="text-4xl font-black text-slate-950 dark:text-white">{t('auth.signupTitle')}</h1>
        <p className="max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">Create a secure account to store history, export reports, and manage your plant care profile.</p>
      </div>

      <form onSubmit={submit} className="glass space-y-5 rounded-[2rem] p-6 shadow-2xl shadow-brand-600/10">
        <div>
          <label className="mb-2 block text-sm font-medium">{t('auth.name')}</label>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-950/60">
            <UserRound className="h-4 w-4 text-brand-600" />
            <input aria-label="Name" className="w-full bg-transparent outline-none" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          {errors.name ? <p className="mt-2 text-sm text-rose-600">{errors.name}</p> : null}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">{t('auth.email')}</label>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-950/60">
            <Mail className="h-4 w-4 text-brand-600" />
            <input aria-label="Email" type="email" className="w-full bg-transparent outline-none" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          {errors.email ? <p className="mt-2 text-sm text-rose-600">{errors.email}</p> : null}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">{t('auth.password')}</label>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-950/60">
            <LockKeyhole className="h-4 w-4 text-brand-600" />
            <input aria-label="Password" type="password" className="w-full bg-transparent outline-none" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          {errors.password ? <p className="mt-2 text-sm text-rose-600">{errors.password}</p> : null}
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">{t('auth.confirmPassword')}</label>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-950/60">
            <LockKeyhole className="h-4 w-4 text-brand-600" />
            <input aria-label="Confirm password" type="password" className="w-full bg-transparent outline-none" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
          </div>
          {errors.confirmPassword ? <p className="mt-2 text-sm text-rose-600">{errors.confirmPassword}</p> : null}
        </div>
        <button disabled={loading} type="submit" className="w-full rounded-2xl bg-brand-600 px-5 py-4 font-semibold text-white shadow-soft transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? t('common.loading') : t('nav.signup')}
        </button>
        <p className="text-center text-sm text-slate-600 dark:text-slate-300">
          {t('auth.alreadyHaveAccount')} <NavLink to="/login" className="font-semibold text-brand-700">{t('nav.login')}</NavLink>
        </p>
      </form>
    </div>
  );
}
