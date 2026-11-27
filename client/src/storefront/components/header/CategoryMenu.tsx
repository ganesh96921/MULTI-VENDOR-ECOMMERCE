import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '@/storefront/data';
import { useLiveCatalog } from '@/storefront/lib/liveCatalog';
import { generatedImage } from '@/storefront/lib/images';
import { ChevronDownIcon, MenuIcon } from '@/storefront/components/icons';
import { cn } from '@/lib/cn';

export function CategoryMenu() {
  // Re-read on live catalog updates so API-backed categories appear in the menu.
  useLiveCatalog();
  const categories = getCategories();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-10 items-center gap-2 rounded-lg border border-surface-border bg-white px-3 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
      >
        <MenuIcon className="h-4 w-4" />
        All Categories
        <ChevronDownIcon className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute left-0 top-full z-50 mt-2 w-72 animate-fade-in rounded-xl border border-surface-border bg-white p-2 shadow-lift"
        >
          <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Shop by category
          </p>
          <ul className="max-h-96 overflow-y-auto">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  to={`/category/${category.slug}`}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus-visible:bg-brand-50 focus-visible:text-brand-700"
                >
                  <img
                    src={generatedImage(category.imagePrompt)}
                    alt=""
                    loading="lazy"
                    className="h-8 w-8 rounded-lg object-cover"
                  />
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-1 border-t border-surface-border pt-1">
            <Link
              to="/shop"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 focus:outline-none focus-visible:bg-brand-50"
            >
              Browse all products
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
