import React from 'react';

export default function Badge({
  children,
  variant = 'brand',
  size = 'md',
  className = '',
  icon: Icon,
}) {
  const sizeStyles = {
    sm: "text-xs px-2 py-0.5 font-medium",
    md: "text-xs px-2.5 py-1 font-semibold",
    lg: "text-sm px-3 py-1.5 font-semibold",
  };

  const variantStyles = {
    brand: "bg-amber-400/10 text-amber-300 border border-amber-400/30",
    emerald: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30",
    blue: "bg-blue-500/10 text-blue-300 border border-blue-500/30",
    purple: "bg-indigo-500/10 text-indigo-300 border border-indigo-500/30",
    amber: "bg-amber-500/10 text-amber-300 border border-amber-500/30",
    teal: "bg-teal-500/10 text-teal-300 border border-teal-500/30",
    cyan: "bg-cyan-500/10 text-cyan-300 border border-cyan-500/30",
    slate: "bg-white/[0.06] text-slate-300 border border-white/10",
    rose: "bg-rose-500/10 text-rose-300 border border-rose-500/30",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${sizeStyles[size] || sizeStyles.md} ${variantStyles[variant] || variantStyles.brand} ${className}`}
    >
      {Icon && <Icon className="w-3 h-3" />}
      {children}
    </span>
  );
}
