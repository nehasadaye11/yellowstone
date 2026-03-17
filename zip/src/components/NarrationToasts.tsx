import { useEffect } from 'react';
import { Info, X } from 'lucide-react';

export interface NarrationToast {
  id: string;
  title: string;
  message: string;
  ttlMs?: number;
}

interface Props {
  toasts: NarrationToast[];
  onDismiss: (id: string) => void;
}

export function NarrationToasts({ toasts, onDismiss }: Props) {
  useEffect(() => {
    if (!toasts.length) return;
    const timers = toasts.map(t => {
      const ttl = t.ttlMs ?? 5200;
      return window.setTimeout(() => onDismiss(t.id), ttl);
    });
    return () => timers.forEach(window.clearTimeout);
  }, [toasts, onDismiss]);

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none w-[min(720px,92vw)] flex flex-col gap-3">
      {toasts.map(t => (
        <div
          key={t.id}
          className="pointer-events-auto bg-black/70 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl px-4 py-3 text-white flex items-start gap-3"
        >
          <div className="mt-0.5 shrink-0 w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
            <Info size={18} className="text-cyan-200" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-semibold tracking-wide text-white/95 leading-tight">
                  {t.title}
                </div>
                <div className="text-sm text-white/75 leading-relaxed mt-0.5">
                  {t.message}
                </div>
              </div>
              <button
                onClick={() => onDismiss(t.id)}
                className="shrink-0 text-white/60 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-full p-2 transition-colors"
                aria-label="Dismiss"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

