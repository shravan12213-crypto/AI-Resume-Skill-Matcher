// frontend/src/components/ui/Button.tsx
import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'glass' | 'primary' | 'dark' | 'lime';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'dark', size = 'md', children, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:opacity-50 disabled:pointer-events-none select-none whitespace-nowrap';

    const variants = {
      default: 'bg-ink text-ink-foreground hover:bg-black',
      dark: 'bg-ink text-ink-foreground hover:bg-black',
      primary: 'bg-primary text-primary-foreground hover:bg-emphasis',
      lime: 'bg-lime text-lime-foreground hover:brightness-95',
      secondary: 'bg-muted text-foreground border border-border hover:bg-[#EAECF2]',
      outline: 'border border-border bg-card text-foreground hover:bg-muted',
      ghost: 'text-muted-foreground hover:text-foreground hover:bg-muted',
      destructive: 'bg-danger-soft text-danger border border-danger/20 hover:bg-danger/10',
      glass: 'border border-border bg-card text-foreground hover:bg-muted',
    };

    const sizes = {
      sm: 'h-9 px-4 text-[13px] rounded-full gap-1.5',
      md: 'h-10 px-5 text-sm rounded-full gap-2',
      lg: 'h-11 px-6 text-[15px] rounded-full gap-2',
      icon: 'h-10 w-10 p-0 rounded-full',
    };

    return (
      <button
        ref={ref}
        className={twMerge(clsx(baseStyles, variants[variant], sizes[size], className))}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
