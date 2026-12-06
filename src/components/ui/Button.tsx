import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'celeste' | 'danger';
type ButtonSize = 'sm' | 'md' | 'icon';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#111827] text-white hover:bg-[#1f2937] dark:bg-[#91E0FC] dark:text-[#0B1117] dark:hover:bg-[#B4EAFD] shadow-xs',
  secondary:
    'bg-white/90 dark:bg-[#16222D] text-[#111827] dark:text-[#F1F5F9] border border-[#DCEBF2] dark:border-[#1F2F3E] hover:bg-[#EFF8FD] dark:hover:bg-[#1C2A37]',
  ghost:
    'text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#91E0FC]/18 dark:hover:bg-[#91E0FC]/10',
  celeste:
    'bg-[#B4EAFD]/65 dark:bg-[#91E0FC]/20 text-[#111827] dark:text-[#B4EAFD] border border-[#91E0FC]/60 dark:border-[#91E0FC]/30 hover:bg-[#91E0FC]/75 dark:hover:bg-[#91E0FC]/30',
  danger:
    'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/60 hover:bg-red-100 dark:hover:bg-red-950/60',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-9 px-3.5 text-sm rounded-xl gap-2',
  icon: 'h-8 w-8 rounded-lg justify-center',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#91E0FC] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
