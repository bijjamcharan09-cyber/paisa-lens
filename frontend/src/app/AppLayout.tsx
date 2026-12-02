import React from 'react';
import { Navigation } from './Navigation';
import { ToastContainer } from 'react-hot-toast';
import { Outlet } from 'react-router-dom';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
      <ToastContainer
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