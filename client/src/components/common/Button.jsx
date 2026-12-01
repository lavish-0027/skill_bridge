import React from 'react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  icon: Icon,
  iconPosition = 'left',
  ...props
}) {
  const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none rounded-lg cursor-pointer";

  const sizeStyles = {
    sm: "text-xs px-3 py-1.5 gap-1.5",
    md: "text-sm px-4 py-2.5 gap-2",
    lg: "text-base px-6 py-3 gap-2.5 shadow-sm",
  };

  const variantStyles = {
    primary: "bg-white hover:bg-amber-300 text-slate-950 font-bold shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_25px_rgba(245,158,11,0.4)] active:scale-[0.98]",
    secondary: "bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/10 hover:border-white/20 active:scale-[0.98]",
    outline: "border border-white/20 text-white hover:bg-white/[0.08] hover:border-amber-400/40 active:scale-[0.98]",
    ghost: "text-slate-400 hover:text-white hover:bg-white/[0.06] active:scale-[0.98]",
    dark: "bg-[#0E111A] hover:bg-[#151926] text-white border border-white/10 active:scale-[0.98]",
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${variantStyles[variant] || variantStyles.primary} ${className}`}
      {...props}
    >
      {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 flex-shrink-0" />}
      <span>{children}</span>
      {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 flex-shrink-0" />}
    </button>
  );
}
