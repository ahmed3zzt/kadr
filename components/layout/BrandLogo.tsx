interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 28, className }: BrandLogoProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M7 17V10a3 3 0 0 1 3-3h7M31 7h7a3 3 0 0 1 3 3v7M41 31v7a3 3 0 0 1-3 3h-7M17 41h-7a3 3 0 0 1-3-3v-7"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M20 17.5v13l11-6.5-11-6.5Z" fill="currentColor" />
      <circle cx="35.5" cy="35.5" r="2.2" fill="currentColor" />
    </svg>
  );
}
