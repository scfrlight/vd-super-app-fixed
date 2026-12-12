import React from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { Loader2 } from './Icons';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children?: React.ReactNode;
  isLoading?: boolean;
  loadingText?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'glow';
  icon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  isLoading,
  loadingText,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  icon,
  style,
  ...props
}) => {
  const isInteractive = !isLoading && !disabled;

  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-colors duration-150 disabled:opacity-45 disabled:cursor-not-allowed rounded-[10px] max-w-full text-center leading-snug select-none';

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 min-h-[36px]',
    md: 'text-sm px-4 py-2 min-h-[40px]',
    lg: 'text-sm px-5 py-2.5 min-h-[44px]',
  };

  const variants = {
    primary:
      'studio-cta-sheen text-[#121110] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_6px_20px_-4px_var(--section-tint)] hover:brightness-105',
    glow:
      'studio-cta-sheen text-[#121110] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_8px_24px_-4px_var(--section-tint)] hover:brightness-105',
    secondary:
      'bg-[var(--bg-raised)] hover:brightness-105 text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)]',
    outline:
      'bg-transparent border border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)]',
    danger:
      'bg-[rgba(242,107,91,0.12)] text-[var(--accent-mic)] border border-[rgba(242,107,91,0.28)] hover:bg-[rgba(242,107,91,0.2)]',
    ghost:
      'bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)]',
  };

  const primaryStyle =
    variant === 'primary' || variant === 'glow'
      ? { backgroundColor: 'var(--section-accent-btn, var(--section-accent-solid))', ...style }
      : style;

  return (
    <motion.button
      whileHover={isInteractive ? { y: -1.5 } : undefined}
      whileTap={isInteractive ? { scale: 0.965 } : undefined}
      transition={{ type: 'spring', stiffness: 520, damping: 32 }}
      className={`${baseStyles} ${sizeStyles[size]} ${variants[variant]} ${className}`}
      disabled={isLoading || disabled}
      style={primaryStyle}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin flex-shrink-0" />
          <span className="truncate">{loadingText || children}</span>
        </>
      ) : (
        <>
          {icon && <span className={`${children ? 'mr-2' : ''} flex-shrink-0`}>{icon}</span>}
          <span className="min-w-0 break-words">{children}</span>
        </>
      )}
    </motion.button>
  );
};
