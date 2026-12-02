import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  pulse?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'secondary',
  size = 'md',
  icon,
  pulse = false,
}) => {
  const variantStyles = {
    primary: 'bg-violet-500/15 text-violet-200 border-violet-400/30',
    secondary: 'bg-white/[0.05] text-slate-300 border-white/[0.1]',
    success: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    danger: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
    warning: 'bg-amber-400/15 text-amber-300 border-amber-400/35',
    info: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
  }[variant];

  const sizeStyles = {
    sm: 'text-[10px] px-2 py-0.5 gap-1',
    md: 'text-[11px] px-2.5 py-1 gap-1.5',
  }[size];

  return (
    <span
      className={`inline-flex items-center font-mono font-bold tracking-[0.12em] rounded-full border uppercase ${variantStyles} ${sizeStyles} ${
        pulse ? 'animate-pulse' : ''
      }`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
