import { useAuth } from '@/context/AuthContext';
import { useToasts } from '@/context/ToastContext';
import { z } from 'zod';
import { LockKeyhole, Mail } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { useNavigate, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const { pushToast } = useToasts();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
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
    const parsed = loginSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [issue.path[0] as string, issue.message])));
      return;
    }
    setErrors({});
    try {
      setLoading(true);
      await login(form);
      pushToast({ tone: 'success', title: 'Login successful', message: 'You are now connected to your dashboard.' });
      navigate(redirectPath, { replace: true });
    } catch {
      pushToast({ tone: 'error', title: 'Login failed', message: 'Check your credentials or backend connection.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-140px)] max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
      <div className="space-y-6">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-700">{t('nav.login')}</p>
        <h1 className="text-4xl font-black text-slate-950 dark:text-white">{t('auth.loginTitle')}</h1>
        <p className="max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300">Access your predictions, dashboard, and profile with JWT-backed authentication.</p>
      </div>

      <form onSubmit={submit} className="glass space-y-5 rounded-[2rem] p-6 shadow-2xl shadow-brand-600/10">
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
        <button disabled={loading} type="submit" className="w-full rounded-2xl bg-brand-600 px-5 py-4 font-semibold text-white shadow-soft transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? t('common.loading') : t('nav.login')}
        </button>
        <p className="text-center text-sm text-slate-600 dark:text-slate-300">
          {t('auth.noAccount')} <NavLink to="/signup" className="font-semibold text-brand-700">{t('nav.signup')}</NavLink>
        </p>
      </form>
    </div>
  );
}
