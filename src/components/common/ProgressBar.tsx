import React from 'react';

interface ProgressBarProps {
  current: number;
  total: number;
  color?: string;
  bgColor?: string;
  height?: string;
  showLabel?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  current,
  total,
  color = 'bg-emerald-500',
  bgColor = 'bg-slate-800/80',
  height = 'h-2',
  showLabel = false,
}) => {
  const percent = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;

  return (
    <div className="w-full">
      <div className={`w-full ${bgColor} rounded-full overflow-hidden ${height}`}>
        <div
          className={`${color} ${height} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${percent}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between items-center text-xs text-slate-400 mt-1 tabular-nums">
          <span>{current}</span>
          <span>{total}</span>
        </div>
      )}
    </div>
  );
};
