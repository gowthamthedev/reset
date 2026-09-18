import React from 'react';
import { CheckCircle2, Info, Sparkles, Trophy } from 'lucide-react';

interface ToastProps {
  toast: {
    id: number;
    message: string;
    type: 'info' | 'success' | 'xp' | 'milestone';
  } | null;
}

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  if (!toast) return null;

  const icons = {
    info: <Info className="w-4 h-4 text-cyan-400 shrink-0" />,
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
    xp: <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />,
    milestone: <Trophy className="w-4 h-4 text-indigo-400 shrink-0" />,
  };

  const borderColors = {
    info: 'border-cyan-500/30',
    success: 'border-emerald-500/30',
    xp: 'border-amber-500/30',
    milestone: 'border-indigo-500/40',
  };

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-4 w-full max-w-sm pointer-events-none transition-all duration-300">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-xl bg-[#12141c]/95 backdrop-blur-md border ${borderColors[toast.type]} shadow-xl text-sm text-slate-200 font-medium`}
      >
        {icons[toast.type]}
        <span className="leading-snug">{toast.message}</span>
      </div>
    </div>
  );
};
