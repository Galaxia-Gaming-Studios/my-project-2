interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 24,
  md: 30,
  lg: 42,
};

export function Logo({ size = 'md', showText = true, className = '' }: LogoProps) {
  const px = SIZE_MAP[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className="relative flex items-center justify-center rounded-xl bg-[#91E0FC]/25 dark:bg-[#91E0FC]/15 border border-[#91E0FC]/60 dark:border-[#91E0FC]/30 shadow-xs"
        style={{ width: px, height: px }}
      >
        <svg
          width={Math.round(px * 0.62)}
          height={Math.round(px * 0.62)}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L19.5 7V17L12 21.5L4.5 17V7L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            className="text-[#111827] dark:text-[#91E0FC]"
          />
          <path
            d="M12 6.8L13.35 10.65L17.2 12L13.35 13.35L12 17.2L10.65 13.35L6.8 12L10.65 10.65L12 6.8Z"
            fill="#91E0FC"
            stroke="currentColor"
            strokeWidth="1.1"
            className="text-[#111827] dark:text-[#B4EAFD]"
          />
        </svg>
      </div>
      {showText && (
        <div className="flex items-baseline gap-1.5">
          <span className="font-semibold tracking-tight text-[#111827] dark:text-[#F1F5F9] text-[15px]">
            Ciel
          </span>
          <span className="text-[11px] font-medium px-1.5 py-0.5 rounded-md bg-[#B4EAFD]/60 dark:bg-[#91E0FC]/15 text-[#111827] dark:text-[#91E0FC] border border-[#91E0FC]/40 dark:border-[#91E0FC]/25">
            AI
          </span>
        </div>
      )}
    </div>
  );
}
