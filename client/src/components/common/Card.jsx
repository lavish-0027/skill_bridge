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
    ? 'hover:border-brand-300 hover:shadow-soft transition-all duration-200'
    : '';

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-xs text-slate-900 ${paddingStyles[padding] || paddingStyles.md} ${hoverStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
