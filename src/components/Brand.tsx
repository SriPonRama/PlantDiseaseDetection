import { Sprout } from 'lucide-react';

export const Brand = ({ compact = false }: { compact?: boolean }) => (
  <div className="flex items-center gap-3">
    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-soft">
      <Sprout className="h-6 w-6" aria-hidden="true" />
    </div>
    {!compact ? (
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-brand-700">Plant AI</p>
        <p className="text-base font-semibold text-slate-900 dark:text-white">Plant Disease Detection System</p>
      </div>
    ) : null}
  </div>
);
