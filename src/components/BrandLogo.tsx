import { APP_CONFIG } from '../lib/config';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'w-6 h-6' : 'w-7 h-7';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 36 36"
        fill="none"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="8" fill="#09090B" />
        <path
          d="M8.5 11.5L13.2 24.5L18 14.5L22.8 24.5L27.5 11.5"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="10" r="2.2" fill="#2563EB" />
      </svg>
      <span className={`font-display ${textSize} font-bold tracking-tight text-zinc-950`}>
        {APP_CONFIG.brandName}
      </span>
    </span>
  );
}
