import React from 'react';

export default function ProgressBar({
  value = 0,
  max = 100,
  height = 'md',
  color = 'brand',
  showLabel = false,
  label = '',
  className = '',
}) {
  const percentage = Math.min(Math.max(Math.round((value / max) * 100), 0), 100);

  const heightClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  const colorClasses = {
    brand: 'bg-gradient-to-r from-amber-400 via-rose-400 to-indigo-500 shadow-[0_0_10px_rgba(245,158,11,0.4)]',
    emerald: 'bg-gradient-to-r from-emerald-400 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.4)]',
    amber: 'bg-gradient-to-r from-amber-400 to-orange-500 shadow-[0_0_10px_rgba(245,158,11,0.4)]',
    blue: 'bg-gradient-to-r from-blue-400 to-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.4)]',
    purple: 'bg-gradient-to-r from-indigo-500 to-purple-400 shadow-[0_0_10px_rgba(99,102,241,0.4)]',
  };

  return (
    <div className={`w-full ${className}`}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center text-xs font-semibold text-slate-300 mb-1.5">
          <span>{label}</span>
          <span className="text-amber-400 font-mono font-bold">{percentage}%</span>
        </div>
      )}
      <div className={`w-full bg-white/[0.08] rounded-full overflow-hidden ${heightClasses[height] || heightClasses.md}`}>
        <div
          className={`${heightClasses[height] || heightClasses.md} rounded-full transition-all duration-500 ease-out ${colorClasses[color] || colorClasses.brand}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
