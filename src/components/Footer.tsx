import { Mail, MapPin, PhoneCall } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const footerLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.2fr_0.8fr_0.8fr] lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand-700">Plant AI</p>
          <p className="mt-3 max-w-md text-sm leading-7 text-slate-600 dark:text-slate-300">A responsive frontend for plant disease detection with multilingual support, analytics, and production-ready workflows.</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-900 dark:text-white">Links</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-600 dark:text-slate-300">
            {footerLinks.map((link) => <NavLink key={link.to} to={link.to} className="transition hover:text-brand-700">{link.label}</NavLink>)}
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-900 dark:text-white">Contact</h2>
          <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-brand-600" /> support@plantdisease.ai</p>
            <p className="flex items-center gap-2"><PhoneCall className="h-4 w-4 text-brand-600" /> +91 98765 43210</p>
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-600" /> Remote / India</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
