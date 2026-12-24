import { RouterProvider } from 'react-router';
import { useAppLifecycle } from '@/hooks/useAppLifecycle';
import { router } from './router';

export function App() {
  useAppLifecycle();
  return <RouterProvider router={router} />;
}
