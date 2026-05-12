import { useToasts, toastIcons } from '@/context/ToastContext';
import { X } from 'lucide-react';

export const ToastViewport = () => {
  const { toasts, dismissToast } = useToasts();

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[min(100%-2rem,22rem)] flex-col gap-3">
      {toasts.map((toast) => {
        const Icon = toastIcons[toast.tone];
        const toneClasses =
          toast.tone === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-100'
            : toast.tone === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/80 dark:text-rose-100'
              : 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900 dark:bg-sky-950/80 dark:text-sky-100';

        return (
          <article key={toast.id} className={`pointer-events-auto rounded-3xl border p-4 shadow-xl ${toneClasses}`}>
            <div className="flex items-start gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{toast.title}</p>
                <p className="mt-1 text-sm opacity-90">{toast.message}</p>
              </div>
              <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss notification" className="rounded-full p-1 opacity-75 transition hover:opacity-100">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
};
