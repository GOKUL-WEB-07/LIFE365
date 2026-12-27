import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error';
  text: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-20 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 md:bottom-6 md:left-auto md:right-6 md:translate-x-0">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`animate-fade-in flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm shadow-lg ${
            t.type === 'success'
              ? 'border-[#A7B7A0] bg-[#FFFFFF] text-[#244C3B]'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {t.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#244C3B]" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          )}
          <span className="flex-1 font-medium">{t.text}</span>
          <button
            onClick={() => onDismiss(t.id)}
            className="rounded p-0.5 text-[#858980] hover:text-[#252824]"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
