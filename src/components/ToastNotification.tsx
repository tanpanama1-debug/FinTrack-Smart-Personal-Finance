import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  variant: 'success' | 'warning' | 'info';
  title: string;
  message: string;
}

interface ToastNotificationProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastNotification({ toasts, onDismiss }: ToastNotificationProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 pointer-events-none"
      aria-live="polite"
      aria-label="Notifikasi aplikasi"
    >
      {toasts.map((toast) => {
        const isWarning = toast.variant === 'warning';
        const isSuccess = toast.variant === 'success';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-4 shadow-lg transition-all duration-200 ${
              isWarning
                ? 'border-amber-300'
                : isSuccess
                ? 'border-[#10B981]/40'
                : 'border-slate-200'
            }`}
          >
            {isWarning ? (
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                aria-hidden="true"
              />
            ) : isSuccess ? (
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]"
                aria-hidden="true"
              />
            ) : (
              <Info
                className="mt-0.5 h-5 w-5 shrink-0 text-[#0B1F3A]"
                aria-hidden="true"
              />
            )}

            <div className="min-w-0 flex-1">
              <p className="font-display text-xs font-bold text-[#0B1F3A]">
                {toast.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-[#0B1F3A] transition-colors shrink-0"
              aria-label="Tutup notifikasi"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
