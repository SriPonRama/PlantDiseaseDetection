import { useAuth } from '@/context/AuthContext';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BarChart3, CircleUserRound, History, LogOut, Menu, Microscope, PanelLeftClose, ScanSearch, ShieldHalf } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Brand } from './Brand';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSwitcher } from './LanguageSwitcher';

const sidebarItems = [
  { to: '/dashboard', icon: BarChart3, key: 'nav.dashboard' },
  { to: '/predict', icon: Microscope, key: 'nav.predict' },
  { to: '/history', icon: History, key: 'nav.history' },
  { to: '/medicines', icon: Menu, key: 'nav.medicines' },
  { to: '/profile', icon: CircleUserRound, key: 'nav.profile' },
  { to: '/about', icon: ShieldHalf, key: 'nav.about' },
  { to: '/contact', icon: ScanSearch, key: 'nav.contact' },
];

export const DashboardLayout = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = useMemo(
    () => sidebarItems.map((item) => ({ ...item, label: t(item.key) })),
    [t],
  );

  const SidebarContent = () => (
    <>
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-5 dark:border-slate-800">
        <Brand compact />
        <button type="button" onClick={() => setMobileOpen(false)} className="rounded-xl p-2 text-slate-500 transition hover:bg-brand-50 hover:text-brand-700 lg:hidden" aria-label="Close sidebar">
          <PanelLeftClose className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="space-y-6 px-4 py-6">
        <div className="rounded-3xl bg-brand-50 p-4 text-brand-950 dark:bg-brand-950/40 dark:text-brand-50">
          <p className="text-sm font-medium">{user?.name || 'Plant Care Analyst'}</p>
          <p className="mt-1 text-xs text-brand-800/80 dark:text-brand-100/80">{user?.email || 'connected account'}</p>
        </div>
        <nav className="space-y-2">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white shadow-soft' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-slate-800'}`
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>
      <div className="mt-auto border-t border-slate-200 px-4 py-4 dark:border-slate-800">
        <button type="button" onClick={() => { logout(); navigate('/'); }} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-brand-600 dark:hover:bg-brand-700">
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {t('nav.logout')}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,rgba(240,253,244,0.55),rgba(255,255,255,1))] text-slate-900 dark:bg-[linear-gradient(180deg,rgba(2,6,23,1),rgba(15,23,42,1))] dark:text-slate-50">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-80 flex-col border-r border-slate-200 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/70 lg:flex">
          <SidebarContent />
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-50 bg-slate-950/50 lg:hidden" role="presentation" onClick={() => setMobileOpen(false)}>
            <aside className="absolute left-0 top-0 flex h-full w-80 flex-col bg-white shadow-2xl dark:bg-slate-950" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
              <SidebarContent />
            </aside>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-b border-slate-200 bg-white/85 px-4 py-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/70 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setMobileOpen(true)} className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-2 text-slate-700 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" aria-label="Open sidebar">
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">{t('appName')}</p>
                  <h1 className="text-lg font-semibold text-slate-900 dark:text-white">{user?.name || t('nav.dashboard')}</h1>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <LanguageSwitcher />
                <ThemeToggle />
              </div>
            </div>
          </header>
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
