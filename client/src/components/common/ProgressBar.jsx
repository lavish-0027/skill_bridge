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
    brand: 'bg-gradient-to-r from-brand-600 to-indigo-500',
    emerald: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    amber: 'bg-gradient-to-r from-amber-500 to-orange-500',
    blue: 'bg-gradient-to-r from-blue-500 to-cyan-500',
    purple: 'bg-gradient-to-r from-purple-500 to-indigo-500',
  };

  return (
    <div className={`w-full ${className}`}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
          <span>{label}</span>
          <span>{percentage}%</span>
        </div>
      )}
      <div className={`w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden ${heightClasses[height] || heightClasses.md}`}>
        <div
          className={`${heightClasses[height] || heightClasses.md} rounded-full transition-all duration-500 ease-out ${colorClasses[color] || colorClasses.brand}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
