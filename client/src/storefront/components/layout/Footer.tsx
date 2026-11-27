import { Link } from 'react-router-dom';
import {
  FacebookIcon,
  InstagramIcon,
  TwitterIcon,
  YoutubeIcon,
} from '@/storefront/components/icons';

interface FooterLink {
  label: string;
  to?: string;
}

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Shop',
    links: [
      { label: 'New arrivals' },
      { label: 'Deals of the day' },
      { label: 'Bestsellers' },
      { label: 'Gift cards' },
    ],
  },
  {
    title: 'Sell',
    links: [
      { label: 'Sell on Marketly' },
      { label: 'Vendor Admin', to: '/admin' },
      { label: 'Seller guidelines' },
      { label: 'Pricing & fees' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us' },
      { label: 'Careers' },
      { label: 'Press' },
      { label: 'Sustainability' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Help center' },
      { label: 'Track order' },
      { label: 'Returns & refunds' },
      { label: 'Contact us' },
    ],
  },
];

const paymentMethods = ['VISA', 'MASTERCARD', 'AMEX', 'PAYPAL', 'APPLE PAY'];
const legalLinks = ['Privacy', 'Terms', 'Cookies', 'Accessibility'];
const socials = [
  { label: 'Facebook', icon: FacebookIcon },
  { label: 'Instagram', icon: InstagramIcon },
  { label: 'Twitter', icon: TwitterIcon },
  { label: 'YouTube', icon: YoutubeIcon },
];

export function Footer() {
  return (
    <footer className="mt-12 bg-slate-900 text-slate-300">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div className="max-w-xs">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                  <path
                    d="M4 19V6.5L12 13l8-6.5V19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-lg font-extrabold tracking-tight text-white">Marketly</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              The multi-vendor marketplace connecting independent sellers with millions of shoppers
              worldwide.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {socials.map((social) => (
                <button
                  key={social.label}
                  type="button"
                  aria-label={social.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-slate-300 transition hover:bg-brand-600 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <social.icon className="h-5 w-5" />
                </button>
              ))}
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <p className="text-sm font-bold text-white">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.to ? (
                      <Link
                        to={link.to}
                        className="text-sm text-slate-400 transition hover:text-white focus:outline-none focus-visible:text-white"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="text-sm text-slate-400 transition hover:text-white focus:outline-none focus-visible:text-white"
                      >
                        {link.label}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-6 border-t border-slate-800 pt-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {paymentMethods.map((method) => (
              <span
                key={method}
                className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-slate-300"
              >
                {method}
              </span>
            ))}
          </div>

          <div className="flex flex-col gap-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:gap-4">
            <p>© {new Date().getFullYear()} Marketly. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              {legalLinks.map((label) => (
                <button
                  key={label}
                  type="button"
                  className="transition hover:text-slate-300 focus:outline-none focus-visible:text-slate-300"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
