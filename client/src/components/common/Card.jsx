import React from 'react';

export default function Card({
  children,
  className = '',
  hover = false,
  padding = 'md',
  ...props
}) {
  const paddingStyles = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const hoverStyles = hover
    ? 'hover:border-amber-400/30 hover:shadow-[0_10px_40px_rgba(0,0,0,0.6)] hover:-translate-y-0.5 transition-all duration-200'
    : 'transition-all duration-200';

  return (
    <div
      className={`bg-[#0A0D15]/90 rounded-2xl border border-white/[0.08] shadow-[0_10px_30px_rgba(0,0,0,0.4)] text-slate-100 backdrop-blur-xl ${paddingStyles[padding] || paddingStyles.md} ${hoverStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
