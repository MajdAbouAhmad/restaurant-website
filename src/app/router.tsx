import { createBrowserRouter } from 'react-router';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { HomePage } from '@/features/home/HomePage';
import { GuestOnly, RequireOwner, RequireUser } from './guards';
import { RouteErrorBoundary } from './error-boundary';
import { lazyRoute } from './lazy';

/*
 * The home route is eager: it owns the hero LCP. Everything else is split into
 * its own chunk so first paint stays inside the 250 KB gzip budget.
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <SiteLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'menu',
        element: lazyRoute(() => import('@/features/menu/MenuPage'), 'MenuPage'),
      },
      {
        path: 'order',
        element: lazyRoute(() => import('@/features/checkout/CheckoutPage'), 'CheckoutPage'),
      },
      {
        path: 'order/confirmation/:orderId',
        element: lazyRoute(
          () => import('@/features/checkout/OrderConfirmationPage'),
          'OrderConfirmationPage',
        ),
      },
      {
        path: 'locations',
        element: lazyRoute(() => import('@/features/locations/LocationsPage'), 'LocationsPage'),
      },
      {
        path: 'about',
        element: lazyRoute(() => import('@/features/about/AboutPage'), 'AboutPage'),
      },
      {
        path: 'login',
        element: (
          <GuestOnly>
            {lazyRoute(() => import('@/features/auth/AuthPage'), 'AuthPage', { mode: 'login' })}
          </GuestOnly>
        ),
      },
      {
        path: 'register',
        element: (
          <GuestOnly>
            {lazyRoute(() => import('@/features/auth/AuthPage'), 'AuthPage', { mode: 'register' })}
          </GuestOnly>
        ),
      },
      {
        path: 'account',
        element: (
          <RequireUser>
            {lazyRoute(() => import('@/features/account/AccountLayout'), 'AccountLayout')}
          </RequireUser>
        ),
        children: [
          {
            index: true,
            element: lazyRoute(
              () => import('@/features/account/AccountOverviewPage'),
              'AccountOverviewPage',
            ),
          },
          {
            path: 'orders',
            element: lazyRoute(
              () => import('@/features/account/AccountOrdersPage'),
              'AccountOrdersPage',
            ),
          },
          {
            path: 'orders/:orderId',
            element: lazyRoute(
              () => import('@/features/account/AccountOrderDetailPage'),
              'AccountOrderDetailPage',
            ),
          },
          {
            path: 'addresses',
            element: lazyRoute(
              () => import('@/features/account/AccountAddressesPage'),
              'AccountAddressesPage',
            ),
          },
          {
            path: 'profile',
            element: lazyRoute(
              () => import('@/features/account/AccountProfilePage'),
              'AccountProfilePage',
            ),
          },
        ],
      },
      {
        path: '*',
        element: lazyRoute(() => import('@/features/misc/NotFoundPage'), 'NotFoundPage'),
      },
    ],
  },
  {
    path: '/admin',
    element: (
      <RequireOwner>
        {lazyRoute(() => import('@/features/admin/AdminLayout'), 'AdminLayout')}
      </RequireOwner>
    ),
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        element: lazyRoute(
          () => import('@/features/admin/AdminDashboardPage'),
          'AdminDashboardPage',
        ),
      },
      {
        path: 'menu',
        element: lazyRoute(() => import('@/features/admin/menu/AdminMenuPage'), 'AdminMenuPage'),
      },
      {
        path: 'menu/:itemId',
        element: lazyRoute(
          () => import('@/features/admin/menu/AdminDishEditorPage'),
          'AdminDishEditorPage',
        ),
      },
      {
        path: 'categories',
        element: lazyRoute(
          () => import('@/features/admin/AdminCategoriesPage'),
          'AdminCategoriesPage',
        ),
      },
      {
        path: 'orders',
        element: lazyRoute(() => import('@/features/admin/AdminOrdersPage'), 'AdminOrdersPage'),
      },
      {
        path: 'bite',
        element: lazyRoute(() => import('@/features/admin/AdminBitePage'), 'AdminBitePage'),
      },
      {
        path: 'content',
        element: lazyRoute(
          () => import('@/features/admin/AdminContentPage'),
          'AdminContentPage',
        ),
      },
      {
        path: 'settings',
        element: lazyRoute(
          () => import('@/features/admin/AdminSettingsPage'),
          'AdminSettingsPage',
        ),
      },
    ],
  },
]);
