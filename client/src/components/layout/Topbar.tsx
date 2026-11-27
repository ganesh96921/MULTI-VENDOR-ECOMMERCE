import { useLocation } from 'react-router-dom';
import { API_BASE_URL, VENDOR_ID } from '@/lib/env';

function titleForPath(pathname: string): string {
  if (pathname === '/admin') return 'Products';
  if (pathname === '/admin/products/new') return 'New product';
  if (/^\/admin\/products\/[^/]+\/edit$/.test(pathname)) return 'Edit product';
  if (/^\/admin\/products\/[^/]+$/.test(pathname)) return 'Product details';
  return 'Product catalog';
}

export function Topbar() {
  const { pathname } = useLocation();
  const title = titleForPath(pathname);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/80 px-6 backdrop-blur lg:px-8">
      <div className="flex items-center gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white lg:hidden">
          M
        </span>
        <h1 className="text-base font-semibold text-slate-800">{title}</h1>
      </div>

      <div className="flex items-center gap-3 text-sm">
        <span className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500 sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          {API_BASE_URL.replace(/^https?:\/\//, '')}
        </span>
        <span className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
            V{VENDOR_ID}
          </span>
          <span className="hidden text-sm font-medium text-slate-700 md:inline">Vendor #{VENDOR_ID}</span>
        </span>
      </div>
    </header>
  );
}
