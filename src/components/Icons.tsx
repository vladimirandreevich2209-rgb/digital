import React from 'react';

interface IconProps {
  className?: string;
}

export const ArrowRightIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3.5 8h9" />
    <path d="M9 4.5 12.5 8 9 11.5" />
  </svg>
);

export const ArrowUpRightIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M4.5 11.5 11.5 4.5" />
    <path d="M6 4.5h5.5V10" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 5l10 10" />
    <path d="M15 5 5 15" />
  </svg>
);

export const MenuIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3 6h14" />
    <path d="M3 10h14" />
    <path d="M3 14h14" />
  </svg>
);

export const ShieldLockIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M8 1.75 13 3.5v3.75c0 3.2-2.1 5.85-5 6.95-2.9-1.1-5-3.75-5-6.95V3.5L8 1.75Z" />
    <path d="M6.25 8.25 7.5 9.5l2.5-2.75" />
  </svg>
);

export const PhoneIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3.2 2.5h2.4l1 2.7-1.4 1.1a8.5 8.5 0 0 0 4.5 4.5l1.1-1.4 2.7 1v2.4a1.2 1.2 0 0 1-1.3 1.2A10.7 10.7 0 0 1 2 3.8 1.2 1.2 0 0 1 3.2 2.5Z" />
  </svg>
);

export const MailIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="3.5" width="12" height="9" rx="1.2" />
    <path d="m2.5 4.5 5.5 4 5.5-4" />
  </svg>
);

export const TelegramIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M13.8 2.6 2.2 7.2l3.4 1.3 1.3 3.9 2-2.2 3.1 2.2 1.8-9.8Z" />
    <path d="M5.6 8.5 11.4 4.7" />
  </svg>
);

export const VkIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="12" height="12" rx="2.5" />
    <path d="M4.8 6c.2 2.9 1.6 4.7 4 4.7h.3V9.1c.9.1 1.6.7 1.9 1.6h1.2c-.3-1.2-1.2-2-2.1-2.3.8-.4 1.5-1.2 1.8-2.4h-1.1c-.3.9-.9 1.7-1.7 1.9V6H7.9v3.2C7 9 6.1 7.8 6 6H4.8Z" />
  </svg>
);

export const MaxMessengerIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M8 2a6 6 0 0 1 6 6c0 3.2-2.5 5.8-5.7 6-.9 0-2-.3-2.9-.8L2.5 14l.8-2.6A5.9 5.9 0 0 1 2 8a6 6 0 0 1 6-6Z" />
    <path d="M5.5 9.8V6.2L8 8.6l2.5-2.4v3.6" />
  </svg>
);
