import { CheckBadgeIcon, HeadsetIcon, RefreshIcon, ShieldIcon } from '@/storefront/components/icons';

const items = [
  { icon: ShieldIcon, title: 'Secure payments', description: '256-bit encrypted checkout' },
  { icon: RefreshIcon, title: 'Easy returns', description: '30-day hassle-free returns' },
  { icon: CheckBadgeIcon, title: 'Verified vendors', description: 'Every seller is vetted' },
  { icon: HeadsetIcon, title: '24/7 support', description: 'Help whenever you need it' },
];

export function TrustStrip() {
  return (
    <section
      aria-label="Why shop with us"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      {items.map((item) => (
        <div
          key={item.title}
          className="flex items-center gap-3 rounded-xl border border-surface-border bg-white px-4 py-3.5 shadow-card transition hover:shadow-lift"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
            <item.icon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">{item.title}</p>
            <p className="truncate text-xs text-slate-500">{item.description}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
