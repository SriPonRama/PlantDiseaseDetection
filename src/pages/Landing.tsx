import { Brand } from '@/components/Brand';
import { createLeafBackdrop } from '@/lib/visuals';
import { useAuth } from '@/context/AuthContext';
import { ArrowRight, Camera, ChartColumnBig, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';

const features = [
  { icon: Camera, title: 'Camera-ready capture', text: 'Upload or capture high-quality leaf images on mobile or desktop.' },
  { icon: ChartColumnBig, title: 'Actionable insights', text: 'Review confidence, severity, treatment, and charts in one place.' },
  { icon: ShieldCheck, title: 'Secure workflow', text: 'JWT-aware auth, protected dashboards, and profile management.' },
];

export default function Landing() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  return (
    <div className="overflow-hidden">
      <section className="relative isolate">
        <div
          className="absolute inset-0 -z-10 bg-cover bg-center opacity-95"
          style={{ backgroundImage: `url(${createLeafBackdrop()})` }}
          aria-hidden="true"
        />
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <Brand />
            <p className="mt-8 inline-flex rounded-full border border-brand-200 bg-white/80 px-4 py-2 text-sm font-semibold text-brand-700 shadow-sm backdrop-blur dark:border-brand-900/60 dark:bg-slate-950/40 dark:text-brand-300">
              Production frontend for plant diagnostics
            </p>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-7xl dark:text-white">
              {t('landing.title')}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              {t('landing.subtitle')}
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <NavLink to={isAuthenticated ? '/predict' : '/signup'} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 py-4 text-base font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-brand-700">
                {t('actions.getStarted')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </NavLink>
              <NavLink to={isAuthenticated ? '/dashboard' : '/login'} className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white/90 px-6 py-4 text-base font-semibold text-slate-900 transition hover:border-brand-300 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100">
                {isAuthenticated ? t('actions.viewDashboard') : t('nav.login')}
              </NavLink>
            </div>
          </div>

          <div className="relative lg:pt-10">
            <div className="glass rounded-[2rem] p-5 shadow-2xl shadow-brand-600/10 dark:shadow-black/30">
              <div className="rounded-[1.5rem] bg-[linear-gradient(160deg,rgba(22,163,74,0.96),rgba(15,118,110,0.88))] p-6 text-white shadow-soft">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-white/75">Live prediction suite</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl bg-white/12 p-4 backdrop-blur">
                    <p className="text-sm text-white/75">Detection accuracy</p>
                    <p className="mt-2 text-3xl font-black">98.2%</p>
                  </div>
                  <div className="rounded-3xl bg-white/12 p-4 backdrop-blur">
                    <p className="text-sm text-white/75">Avg. response</p>
                    <p className="mt-2 text-3xl font-black">1.8s</p>
                  </div>
                  <div className="rounded-3xl bg-white/12 p-4 backdrop-blur sm:col-span-2">
                    <p className="text-sm text-white/75">Mobile and desktop ready</p>
                    <p className="mt-2 text-lg font-semibold">Upload, analyze, compare medicines, and export a report.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article key={feature.title} className="glass rounded-[1.75rem] p-6 shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
                <div className="inline-flex rounded-2xl bg-brand-50 p-3 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-xl font-semibold">{feature.title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{feature.text}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
