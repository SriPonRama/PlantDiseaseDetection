import { useAuth } from '@/context/AuthContext';
import { useProfileQuery } from '@/hooks/useBackend';
import { useToasts } from '@/context/ToastContext';
import { ProfileData } from '@/types';
import { Camera, Lock, Mail, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ComponentType } from 'react';

export default function Profile() {
  const { user, setUser } = useAuth();
  const { profile, update } = useProfileQuery();
  const { pushToast } = useToasts();
  const { t } = useTranslation();
  const [form, setForm] = useState<ProfileData>({ name: user?.name || '', email: user?.email || '', avatarUrl: user?.avatarUrl });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    if (profile) {
      setForm(profile);
    }
  }, [profile]);

  const saveProfile = async () => {
    try {
      const payload: Record<string, unknown> = {
        name: form.name,
        email: form.email,
        avatarUrl: form.avatarUrl || '',
      };
      const updated = await update(payload);
      setUser((current) => ({ ...current, ...form } as ProfileData));
      pushToast({ tone: 'success', title: 'Profile updated', message: 'Your name, email, and image were saved.' });
      return updated;
    } catch {
      pushToast({ tone: 'error', title: 'Profile update failed', message: 'Please verify the backend profile endpoint.' });
    }
  };

  const changePassword = async () => {
    pushToast({ tone: 'info', title: 'Password section ready', message: 'Connect this form to your backend password endpoint.' });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <section className="glass rounded-[2rem] p-6 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img src={form.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name || 'Plant User')}&background=16a34a&color=fff`} alt="Profile" className="h-24 w-24 rounded-3xl object-cover" />
            <button type="button" className="absolute -bottom-2 -right-2 rounded-full bg-brand-600 p-3 text-white shadow-soft" aria-label="Change profile image">
              <Camera className="h-4 w-4" />
            </button>
          </div>
          <div>
            <p className="text-sm text-slate-500">Account profile</p>
            <h1 className="text-3xl font-black">{form.name || 'Your profile'}</h1>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <Field icon={UserRound} label={t('auth.name')} value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
          <Field icon={Mail} label={t('auth.email')} value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
          <button type="button" onClick={() => void saveProfile()} className="w-full rounded-2xl bg-brand-600 px-4 py-3 font-semibold text-white shadow-soft">{t('actions.saveChanges')}</button>
        </div>
      </section>

      <section className="space-y-6">
        <article className="glass rounded-[2rem] p-6 shadow-lg">
          <h2 className="text-xl font-semibold">Change password</h2>
          <div className="mt-4 space-y-4">
            <Field icon={Lock} label="Current password" type="password" value={password.currentPassword} onChange={(value) => setPassword({ ...password, currentPassword: value })} />
            <Field icon={Lock} label="New password" type="password" value={password.newPassword} onChange={(value) => setPassword({ ...password, newPassword: value })} />
            <button type="button" onClick={() => void changePassword()} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold dark:border-slate-700 dark:bg-slate-950/50">Update password</button>
          </div>
        </article>
        <article className="glass rounded-[2rem] p-6 shadow-lg">
          <h2 className="text-xl font-semibold">Security status</h2>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">JWT token stored locally for the current session. Replace with a refresh-token flow when the backend is ready.</p>
        </article>
      </section>
    </div>
  );
}

function Field({ icon: Icon, label, value, onChange, type = 'text' }: { icon: ComponentType<{ className?: string }>; label: string; value: string | undefined; onChange: (value: string) => void; type?: string; }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium">{label}</span>
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-950/50">
        <Icon className="h-4 w-4 text-brand-600" />
        <input type={type} value={value || ''} onChange={(event) => onChange(event.target.value)} className="w-full bg-transparent outline-none" />
      </div>
    </label>
  );
}
