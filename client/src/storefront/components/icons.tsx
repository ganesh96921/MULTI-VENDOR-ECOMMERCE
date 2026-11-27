import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const strokeProps = {
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export function SearchIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <circle cx="11" cy="11" r="7" {...strokeProps} />
      <path d="m20 20-3.2-3.2" {...strokeProps} />
    </svg>
  );
}

export function CartIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.47 1.2h8.66a1.5 1.5 0 0 0 1.46-1.15L21 8H6" {...strokeProps} />
      <circle cx="9.5" cy="20" r="1.4" {...strokeProps} />
      <circle cx="17.5" cy="20" r="1.4" {...strokeProps} />
    </svg>
  );
}

export function HeartIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M12 20.4 4.6 13a4.8 4.8 0 0 1 6.8-6.8l.6.6.6-.6A4.8 4.8 0 1 1 19.4 13Z"
        {...strokeProps}
      />
    </svg>
  );
}

export function StarIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} aria-hidden="true" {...props}>
      <path
        d="m12 3.6 2.6 5.27 5.82.85-4.21 4.1.99 5.79L12 16.9l-5.2 2.71.99-5.79-4.21-4.1 5.82-.85Z"
        {...strokeProps}
        strokeWidth={filled ? 0 : 1.5}
      />
    </svg>
  );
}

export function TruckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H14v10H3Z" {...strokeProps} />
      <path d="M14 8h3.6a2 2 0 0 1 1.7.95L21 12v3h-7Z" {...strokeProps} />
      <circle cx="7" cy="17.5" r="1.6" {...strokeProps} />
      <circle cx="17.5" cy="17.5" r="1.6" {...strokeProps} />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="m6 9 6 6 6-6" {...strokeProps} />
    </svg>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="m14.5 5-7 7 7 7" {...strokeProps} />
    </svg>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="m9.5 5 7 7-7 7" {...strokeProps} />
    </svg>
  );
}

export function CheckBadgeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="m12 3 1.9 1.5 2.4-.2 1 2.2 2.2 1-.2 2.4L21 12l-1.5 1.9.2 2.4-2.2 1-1 2.2-2.4-.2L12 21l-1.9-1.5-2.4.2-1-2.2-2.2-1 .2-2.4L3 12l1.5-1.9-.2-2.4 2.2-1 1-2.2 2.4.2Z"
        fill="currentColor"
      />
      <path d="m8.8 12 2.1 2.1 4.3-4.3" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" {...strokeProps} />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M6 6l12 12M18 6 6 18" {...strokeProps} />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <circle cx="12" cy="8" r="3.6" {...strokeProps} />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" {...strokeProps} />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" {...strokeProps} />
    </svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M12 3.5 5 6v6c0 4.2 3 7 7 8.5 4-1.5 7-4.3 7-8.5V6Z" {...strokeProps} />
      <path d="m9 12 2 2 4-4" {...strokeProps} />
    </svg>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8" {...strokeProps} />
      <path d="M20 4v4h-4" {...strokeProps} />
      <path d="M20 12a8 8 0 0 1-13.7 5.6L4 16" {...strokeProps} />
      <path d="M4 20v-4h4" {...strokeProps} />
    </svg>
  );
}

export function HeadsetIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M4 13a8 8 0 0 1 16 0" {...strokeProps} />
      <path d="M4 13v3a2 2 0 0 0 2 2h1v-6H6a2 2 0 0 0-2 2Z" {...strokeProps} />
      <path d="M20 13v3a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2Z" {...strokeProps} />
      <path d="M17 18v.5a2 2 0 0 1-2 2h-2" {...strokeProps} />
    </svg>
  );
}

export function GlobeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8" {...strokeProps} />
      <path d="M4 12h16M12 4c2.2 2.4 2.2 13.6 0 16M12 4c-2.2 2.4-2.2 13.6 0 16" {...strokeProps} />
    </svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M12 6v12M6 12h12" {...strokeProps} />
    </svg>
  );
}

export function MinusIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M6 12h12" {...strokeProps} />
    </svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M5 7h14M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" {...strokeProps} />
      <path d="M7 7v11a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V7" {...strokeProps} />
      <path d="M10 11v5M14 11v5" {...strokeProps} />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="m5 12.5 4.5 4.5L19 7" {...strokeProps} />
    </svg>
  );
}

export function FacebookIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M13.5 21v-7.5H16l.5-3h-3V8.6c0-.9.3-1.5 1.6-1.5H16.6V4.4A21 21 0 0 0 14.4 4C12 4 10.4 5.4 10.4 8.2v2.3H8v3h2.4V21Z" />
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <rect x="4" y="4" width="16" height="16" rx="4.5" {...strokeProps} />
      <circle cx="12" cy="12" r="3.4" {...strokeProps} />
      <circle cx="16.6" cy="7.4" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TwitterIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20 6.3a6.6 6.6 0 0 1-1.9.5 3.3 3.3 0 0 0 1.45-1.82 6.6 6.6 0 0 1-2.1.8 3.3 3.3 0 0 0-5.62 3 9.35 9.35 0 0 1-6.8-3.45 3.3 3.3 0 0 0 1.02 4.4 3.3 3.3 0 0 1-1.5-.41v.04a3.3 3.3 0 0 0 2.64 3.23 3.3 3.3 0 0 1-1.49.06 3.3 3.3 0 0 0 3.08 2.29A6.62 6.62 0 0 1 4 18.1a9.33 9.33 0 0 0 5.05 1.48c6.06 0 9.38-5.02 9.38-9.38v-.43A6.7 6.7 0 0 0 20 6.3Z" />
    </svg>
  );
}

export function YoutubeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <rect x="3" y="6" width="18" height="12" rx="3.2" {...strokeProps} />
      <path d="m10.5 9.5 4.5 2.5-4.5 2.5Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function StoreIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9" {...strokeProps} />
      <path
        d="M3.5 6.5 5 4h14l1.5 2.5a2.5 2.5 0 0 1-4.4 2.1 2.5 2.5 0 0 1-4.1 0 2.5 2.5 0 0 1-4.1 0A2.5 2.5 0 0 1 3.5 6.5Z"
        {...strokeProps}
      />
      <path d="M9.5 20v-4.5h5V20" {...strokeProps} />
    </svg>
  );
}

export function SlidersIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M4 7h9M18 7h2M4 12h4M12 12h8M4 17h11M19 17h1" {...strokeProps} />
      <circle cx="15.5" cy="7" r="2" {...strokeProps} />
      <circle cx="10" cy="12" r="2" {...strokeProps} />
      <circle cx="17" cy="17" r="2" {...strokeProps} />
    </svg>
  );
}

export function MapPinIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M12 21s6.5-5.6 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z" {...strokeProps} />
      <circle cx="12" cy="10.5" r="2.4" {...strokeProps} />
    </svg>
  );
}

export function PackageIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M12 3 4 7v10l8 4 8-4V7Z" {...strokeProps} />
      <path d="m4 7 8 4 8-4M12 11v10" {...strokeProps} />
    </svg>
  );
}

export function CreditCardIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.4" {...strokeProps} />
      <path d="M3 10h18M7 14.5h4" {...strokeProps} />
    </svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M19 12H5M11 6l-6 6 6 6" {...strokeProps} />
    </svg>
  );
}

export function TagIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M11.5 3.5H20V12l-8.5 8.5L3 12Z" {...strokeProps} />
      <circle cx="16" cy="8" r="1.4" {...strokeProps} />
    </svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8" {...strokeProps} />
      <path d="M12 8v4.5l3 1.8" {...strokeProps} />
    </svg>
  );
}

export function CheckCircleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8.5" {...strokeProps} />
      <path d="m8.5 12 2.4 2.4 4.6-4.8" {...strokeProps} />
    </svg>
  );
}

export function SearchOffIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <circle cx="11" cy="11" r="7" {...strokeProps} />
      <path d="m20 20-3.2-3.2M4 4l16 16" {...strokeProps} />
    </svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" {...strokeProps} />
      <path d="m4 7.5 8 5.5 8-5.5" {...strokeProps} />
    </svg>
  );
}
