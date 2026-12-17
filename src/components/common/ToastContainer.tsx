import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertOctagon, AlertTriangle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map(toast => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';

        const borderBg = isSuccess
          ? 'bg-[#0B1523]/95 border-emerald-500/50 text-emerald-300'
          : isError
          ? 'bg-[#1D0B0F]/95 border-red-500/50 text-red-300'
          : isWarning
          ? 'bg-[#1D1608]/95 border-amber-500/50 text-amber-300'
          : 'bg-[#0B1523]/95 border-cyan-500/50 text-cyan-300';

        const Icon = isSuccess
          ? CheckCircle2
          : isError
          ? AlertOctagon
          : isWarning
          ? AlertTriangle
          : Info;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3.5 rounded-xl border shadow-2xl backdrop-blur-xl flex items-start gap-3 transition-all duration-300 animate-slide-up ${borderBg}`}
          >
            <Icon className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h5 className="text-xs font-semibold text-white tracking-tight">
                {toast.title}
              </h5>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                {toast.message}
              </p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white p-0.5 rounded transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
