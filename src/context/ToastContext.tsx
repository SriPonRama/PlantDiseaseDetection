import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { CheckCircle2, Info, TriangleAlert } from 'lucide-react';

type ToastTone = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const toastContext = createContext<ToastContextValue | undefined>(undefined);

const iconMap = {
  success: CheckCircle2,
  error: TriangleAlert,
  info: Info,
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = (id: string) => setToasts((current) => current.filter((toast) => toast.id !== id));

  const pushToast = (toast: Omit<ToastItem, 'id'>) => {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, ...toast }]);
    window.setTimeout(() => dismissToast(id), 4200);
  };

  const value = useMemo(() => ({ toasts, pushToast, dismissToast }), [toasts]);

  return <toastContext.Provider value={value}>{children}</toastContext.Provider>;
};

export const useToasts = () => {
  const context = useContext(toastContext);
  if (!context) {
    throw new Error('useToasts must be used within ToastProvider');
  }
  return context;
};

export const toastIcons = iconMap;
