import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AnnouncementBar } from '@/storefront/components/header/AnnouncementBar';
import { Navbar } from '@/storefront/components/header/Navbar';
import { Footer } from '@/storefront/components/layout/Footer';
import { CartDrawer } from '@/storefront/components/cart/CartDrawer';
import { StorefrontCatalogLoader } from './StorefrontCatalogLoader';

export function StorefrontLayout() {
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-surface-muted">
      <StorefrontCatalogLoader />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to content
      </a>

      <AnnouncementBar />
      <Navbar onOpenCart={() => setCartOpen(true)} />

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <Footer />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
