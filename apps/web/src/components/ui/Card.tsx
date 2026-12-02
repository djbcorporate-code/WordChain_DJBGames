import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  glow?: boolean;
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  elevated = false,
  glow = false,
  hoverable = false,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`rounded-2xl transition-all ${
        elevated ? 'obsidian-panel' : 'obsidian-card'
      } ${glow ? 'shadow-glow border-violet-500/35' : ''} ${
        hoverable ? 'hover:border-white/[0.18] hover:-translate-y-0.5' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
