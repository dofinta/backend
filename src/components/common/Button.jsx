import { forwardRef } from 'react';

const VARIANTS = {
  primary: 'bg-accent text-base hover:bg-accent-hover border-transparent',
  secondary: 'bg-elevated text-ink hover:bg-line border-line',
  ghost: 'bg-transparent text-ink-muted hover:text-ink hover:bg-elevated border-transparent',
  danger: 'bg-bad-soft text-bad hover:bg-bad/25 border-bad/30',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-4 text-sm gap-2',
};

const Button = forwardRef(function Button({ variant = 'secondary', size = 'md', icon: Icon, className = '', children, ...props }, ref) {
  return (
    <button
      ref={ref}
      className={`inline-flex select-none items-center justify-center whitespace-nowrap rounded-md border font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {Icon && <Icon size={size === 'sm' ? 14 : 16} strokeWidth={1.8} />}
      {children}
    </button>
  );
});

export default Button;
