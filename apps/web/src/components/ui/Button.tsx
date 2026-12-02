import React from 'react';
import { soundManager } from '../../utils/sound.js';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'warning' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  glow?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  glow = false,
  loading = false,
  icon,
  className = '',
  disabled,
  onClick,
  ...props
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && !loading) {
      soundManager.playTimerTick();
      onClick?.(e);
    }
  };

  const baseStyles =
    'inline-flex items-center justify-center font-bold rounded-xl transition-all select-none cursor-pointer active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none';

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-sm sm:text-base px-6 py-3.5 gap-2.5',
  }[size];

  const variantStyles = {
    primary:
      'bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 font-black shadow-glowGold',
    secondary:
      'bg-white/[0.05] hover:bg-white/[0.1] text-slate-100 border border-white/[0.1] hover:border-white/[0.2]',
    accent:
      'bg-gradient-to-r from-violet-600 to-indigo-500 hover:from-violet-500 hover:to-indigo-400 text-white shadow-glow',
    danger: 'bg-rose-600 hover:bg-rose-500 text-white shadow-glowRose',
    warning:
      'bg-amber-400 hover:bg-amber-300 text-slate-950 font-black shadow-glowGold',
    ghost: 'bg-transparent hover:bg-white/[0.06] text-slate-300 hover:text-white',
    outline:
      'bg-transparent border border-white/[0.12] hover:border-amber-400/50 text-slate-200 hover:text-white',
  }[variant];

  const glowStyle = glow ? 'shadow-glowGold ring-1 ring-amber-400/35' : '';

  return (
    <button
      onClick={handleClick}
      disabled={disabled || loading}
      className={`${baseStyles} ${sizeStyles} ${variantStyles} ${glowStyle} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        icon && <span className="shrink-0">{icon}</span>
      )}
      <span>{children}</span>
    </button>
  );
};
