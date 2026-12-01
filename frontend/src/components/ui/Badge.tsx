// frontend/src/components/ui/Badge.tsx
import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'success' | 'warning' | 'destructive' | 'accent' | 'matched' | 'missing';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  children,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold leading-none transition-colors select-none';

  const variants = {
    default: 'bg-ink text-ink-foreground',
    secondary: 'bg-muted text-muted-foreground border border-border',
    outline: 'border border-border text-muted-foreground bg-card',
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
    destructive: 'bg-danger-soft text-danger',
    accent: 'bg-primary/10 text-emphasis',
    matched: 'bg-success-soft text-success',
    missing: 'bg-muted text-muted-foreground border border-dashed border-border',
  };

  return (
    <div className={twMerge(clsx(baseStyles, variants[variant], className))} {...props}>
      {children}
    </div>
  );
};
