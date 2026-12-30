import { RouterProvider } from 'react-router';
import { router } from '@/app/routes';
import { CountryProvider } from '@/app/context/CountryContext';
import { AppErrorBoundary } from '@/app/components/AppErrorBoundary';

export default function App() {
  return (
    <AppErrorBoundary>
      <CountryProvider>
        <RouterProvider router={router} />
      </CountryProvider>
    </AppErrorBoundary>
  );
}
