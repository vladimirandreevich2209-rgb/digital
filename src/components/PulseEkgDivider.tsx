import { useMemo } from 'react';
import { buildEkgWaveformPoints } from '../utils/pulseRhythm';

interface PulseEkgDividerProps {
  tone?: 'dark' | 'light';
  className?: string;
  label?: string;
}

/**
 * Crisp static EKG pulse signature divider (0% idle CPU/GPU cost).
 */
export function PulseEkgDivider({
  tone = 'dark',
  className = '',
  label,
}: PulseEkgDividerProps) {
  const points = useMemo(() => buildEkgWaveformPoints(0.54, 160, 26, 48), []);

  const strokeColor =
    tone === 'light' ? 'rgba(15, 118, 110, 0.72)' : 'rgba(52, 211, 153, 0.78)';
  const lineColor = tone === 'light' ? 'bg-black/10' : 'bg-white/10';
  const textColor = tone === 'light' ? 'text-[#555861]' : 'text-zinc-400';

  return (
    <div
      className={`flex items-center gap-3 ${className}`}
      aria-hidden={label ? undefined : true}
    >
      {label && (
        <span
          className={`font-mono-tech text-[11px] uppercase tracking-[0.12em] whitespace-nowrap ${textColor}`}
        >
          {label}
        </span>
      )}
      <div className={`h-px flex-1 ${lineColor}`} />
      <svg
        viewBox="0 0 160 26"
        className="h-6 w-24 shrink-0 overflow-visible sm:w-28"
        aria-hidden="true"
      >
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    </div>
  );
}
