import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, X, UserCircle2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Brand } from './Brand';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Footer } from './Footer';

const navItems = [
  { to: '/', key: 'nav.home' },
  { to: '/about', key: 'nav.about' },
  { to: '/contact', key: 'nav.contact' },
];

export const PublicLayout = () => {
  const { t } = useTranslation();
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const items = useMemo(
    () => navItems.map((item) => ({ ...item, label: t(item.key) })),
    [t],
  );

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,rgba(240,253,244,0.88),rgba(255,255,255,1))] text-slate-900 dark:bg-[linear-gradient(180deg,rgba(3,7,18,1),rgba(15,23,42,1))] dark:text-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/75">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Brand />
          <nav className="hidden items-center gap-8 md:flex">
            {items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition ${isActive ? 'text-brand-700' : 'text-slate-600 hover:text-brand-700 dark:text-slate-300'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <LanguageSwitcher />
            <ThemeToggle />
            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((value) => !value)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700"
                >
                  <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                  {user?.name || t('nav.dashboard')}
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </button>
                {profileMenuOpen ? (
                  <div className="absolute right-0 top-full mt-3 w-56 rounded-3xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-700 dark:bg-slate-950">
                    <button type="button" onClick={() => { setProfileMenuOpen(false); navigate('/profile'); }} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 dark:text-slate-200 dark:hover:bg-slate-800">
                      <UserCircle2 className="h-4 w-4" aria-hidden="true" /> Profile
                    </button>
                    <button type="button" onClick={() => { logout(); setProfileMenuOpen(false); navigate('/'); }} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 dark:text-slate-200 dark:hover:bg-slate-800">
                      <LogOut className="h-4 w-4" aria-hidden="true" /> {t('nav.logout')}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <NavLink to="/login" className="text-sm font-semibold text-slate-600 transition hover:text-brand-700 dark:text-slate-300">
                  {t('nav.login')}
                </NavLink>
                <NavLink to="/signup" className="rounded-2xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700">
                  {t('nav.signup')}
                </NavLink>
              </div>
            )}
          </div>
          <button type="button" onClick={() => setOpen((value) => !value)} className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white/80 p-2 text-slate-700 shadow-sm lg:hidden dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200" aria-label="Toggle navigation menu">
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
        {open ? (
          <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
            <div className="flex flex-col gap-3">
              {items.map((item) => (
                <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)} className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 dark:text-slate-200 dark:hover:bg-slate-800">
                  {item.label}
                </NavLink>
              ))}
              <div className="flex items-center gap-3 pt-2">
                <LanguageSwitcher />
                <ThemeToggle />
              </div>
              {isAuthenticated ? (
                <button type="button" onClick={() => { logout(); setOpen(false); navigate('/'); }} className="rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-soft">
                  {t('nav.logout')}
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <NavLink to="/login" onClick={() => setOpen(false)} className="rounded-2xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold dark:border-slate-700">
                    {t('nav.login')}
                  </NavLink>
                  <NavLink to="/signup" onClick={() => setOpen(false)} className="rounded-2xl bg-brand-600 px-4 py-3 text-center text-sm font-semibold text-white shadow-soft">
                    {t('nav.signup')}
                  </NavLink>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </header>

      <main className="page-shell">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
