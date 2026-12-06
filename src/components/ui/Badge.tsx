import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'celeste' | 'neutral' | 'dark';
  className?: string;
}

const STYLES = {
  celeste:
    'bg-[#B4EAFD]/55 dark:bg-[#91E0FC]/15 text-[#111827] dark:text-[#91E0FC] border-[#91E0FC]/50 dark:border-[#91E0FC]/25',
  neutral:
    'bg-white/80 dark:bg-[#16222D] text-[#64748B] dark:text-[#94A3B8] border-[#DCEBF2] dark:border-[#1F2F3E]',
  dark: 'bg-[#111827] text-white dark:bg-[#F1F5F9] dark:text-[#0B1117] border-transparent',
};

export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
