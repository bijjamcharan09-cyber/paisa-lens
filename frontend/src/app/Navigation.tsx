import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  BarChart3,
  Upload,
  Shield,
  Settings as SettingsIcon,
  Menu,
  X,
} from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Transactions', href: '/transactions', icon: Receipt },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Import SMS', href: '/import', icon: Upload },
  { name: 'Privacy', href: '/privacy', icon: Shield },
  { name: 'Settings', href: '/settings', icon: SettingsIcon },
];

export function Navigation() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  return (
    <>
      {isDesktop && (
        <nav className="bg-background/95 backdrop-blur-sm border-b border-border fixed top-0 left-0 right-0 z-40">
          <div className="flex h-16 items-center px-4">
            <div className="flex items-center space-x-2 font-bold text-xl">
              <span className="text-primary">Paisa</span>
              <span>Lens</span>
            </div>
            <div className="flex flex-1 items-center justify-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    className={({ isActive }) =>
                      `flex items-center space-x-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent ${
                        isActive
                          ? 'bg-accent text-primary'
                          : 'text-foreground hover:text-foreground'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </nav>
      )}

      {!isDesktop && (
        <nav className="bg-background/95 backdrop-blur-sm border-b border-border fixed top-0 left-0 right-0 z-40">
          <div className="flex h-16 items-center px-4">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg hover:bg-accent"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            <div className="flex-1 text-center">
              <div className="font-bold text-lg">
                <span className="text-primary">Paisa</span>
                <span>Lens</span>
              </div>
            </div>
          </div>

          {mobileOpen && (
            <div className="border-t border-border pb-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 rounded-lg px-3 py-2 text-base font-medium transition-colors hover:bg-accent ${
                        isActive
                          ? 'bg-accent text-primary'
                          : 'text-foreground hover:text-foreground'
                      }`
                    }
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          )}
        </nav>
      )}
    </>
  );
}