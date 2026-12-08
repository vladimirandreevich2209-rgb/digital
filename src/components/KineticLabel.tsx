import type { ReactNode } from 'react';

interface KineticLabelProps {
  children: string;
  trailing?: ReactNode;
  className?: string;
}

/**
 * Dual-layer vertical text-swap micro-interaction for buttons and links.
 * Parent element must include Tailwind `group`.
 */
export function KineticLabel({
  children,
  trailing,
  className = '',
}: KineticLabelProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="relative inline-block overflow-hidden align-middle leading-[1.2]">
        <span className="block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[130%]">
          {children}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 block translate-y-[130%] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0"
        >
          {children}
        </span>
      </span>
      {trailing && (
        <span className="inline-flex shrink-0 items-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          {trailing}
        </span>
      )}
    </span>
  );
}
