import { useId } from 'react';

interface BrandLogoProps {
  size?: number;
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Vector monogram emblem of Digital Studio ПУЛЬС (ООО «iPulse»)
 * Architectural Π-arch + cyan EKG pulse + central focal node (Concept 01)
 */
export function BrandLogo({
  size = 28,
  tone = 'dark',
  className = '',
}: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const primaryFill = tone === 'dark' ? '#F6F7F9' : '#111214';
  const pulseAccent = tone === 'dark' ? '#38BDF8' : '#0284C7';
  const cutStroke = tone === 'dark' ? '#07090E' : '#F4F1EA';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      data-testid="brand-logo-svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="55%" stopColor={pulseAccent} stopOpacity="0.8" />
          <stop offset="100%" stopColor={pulseAccent} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Clean Π arch with inward-angled architectural feet */}
      <path
        d="M11 12H53V19H46.5V53L39.2 46.5V28C39.2 23.6 36 20.2 32 20.2C28 20.2 24.8 23.6 24.8 28V46.5L17.5 53V19H11V12Z"
        fill={primaryFill}
      />
      {/* Knock-out channel so the pulse reads crisply across the left leg */}
      <path
        d="M6 34.5H15L18 25.5L21.5 42L24.5 34.5H32"
        stroke={cutStroke}
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Sharp EKG cyan trace + central focal dot */}
      <path
        d="M6 34.5H15L18 25.5L21.5 42L24.5 34.5H31.5"
        stroke={pulseAccent}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="34.5" r="7.5" fill={`url(#glow-${uid})`} opacity="0.65" />
      <circle cx="32" cy="34.5" r="3" fill={pulseAccent} />
      <circle cx="32" cy="34.5" r="1.4" fill="#E0F2FE" />
    </svg>
  );
}
