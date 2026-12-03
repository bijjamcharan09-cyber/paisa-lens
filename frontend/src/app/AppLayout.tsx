import type { ReactNode } from 'react';
import { Navigation } from './Navigation';
import { Toaster } from 'react-hot-toast';
import { Outlet } from 'react-router-dom';

export function AppLayout({ children }: { children?: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <main className="flex-1 overflow-y-auto pt-16">
        {children ?? <Outlet />}
      </main>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--toast-bg)',
            color: 'var(--toast-text)',
          },
        }}
      />
    </div>
  );
}