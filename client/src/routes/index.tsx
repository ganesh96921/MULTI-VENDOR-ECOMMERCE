import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { selectIsAuthenticated } from '@/features/auth/authSlice';
import { Layout } from '@/components/layout/Layout';
import { StorefrontLayout } from '@/storefront/layout/StorefrontLayout';
import { HomePage } from '@/storefront/pages/HomePage';
import { ShopPage } from '@/storefront/pages/ShopPage';
import { CategoryPage } from '@/storefront/pages/CategoryPage';
import { ProductPage } from '@/storefront/pages/ProductPage';
import { VendorPage } from '@/storefront/pages/VendorPage';
import { CartPage } from '@/storefront/pages/CartPage';
import { CheckoutPage } from '@/storefront/pages/CheckoutPage';
import { OrderConfirmationPage } from '@/storefront/pages/OrderConfirmationPage';
import { TrackOrderPage } from '@/storefront/pages/TrackOrderPage';
import { OrdersPage } from '@/storefront/pages/OrdersPage';
import { WishlistPage } from '@/storefront/pages/WishlistPage';
import { LoginPage } from '@/storefront/pages/LoginPage';
import { ReturnsPage } from '@/storefront/pages/ReturnsPage';
import { ProductsListPage } from '@/features/products/ProductsListPage';
import { ProductDetailPage } from '@/features/products/ProductDetailPage';
import { ProductFormPage } from '@/features/products/ProductFormPage';

/**
 * The landing page requires a signed-in customer: visitors are sent to the
 * login page first, and land back here once authenticated.
 */
function HomeEntry() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  return isAuthenticated ? <HomePage /> : <Navigate to="/login" replace />;
}

export const router = createBrowserRouter([
  // Customer-facing marketplace
  {
    path: '/',
    element: <StorefrontLayout />,
    children: [
      { index: true, element: <HomeEntry /> },
      { path: 'shop', element: <ShopPage /> },
      { path: 'category/:slug', element: <CategoryPage /> },
      { path: 'product/:slug', element: <ProductPage /> },
      { path: 'vendor/:slug', element: <VendorPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'order-confirmation/:orderId', element: <OrderConfirmationPage /> },
      { path: 'track-order', element: <TrackOrderPage /> },
      { path: 'track-order/:orderId', element: <TrackOrderPage /> },
      { path: 'orders', element: <OrdersPage /> },
      { path: 'wishlist', element: <WishlistPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'returns', element: <ReturnsPage /> },
      { path: 'returns/:orderId', element: <ReturnsPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
  // Vendor admin console
  {
    path: '/admin',
    element: <Layout />,
    children: [
      { index: true, element: <ProductsListPage /> },
      { path: 'products/new', element: <ProductFormPage mode="create" /> },
      { path: 'products/:productId', element: <ProductDetailPage /> },
      { path: 'products/:productId/edit', element: <ProductFormPage mode="edit" /> },
    ],
  },
]);
