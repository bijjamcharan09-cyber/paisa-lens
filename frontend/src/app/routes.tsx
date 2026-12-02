import { RouteObject } from 'react-router-dom';
import Dashboard from '../features/dashboard/Dashboard';
import Transactions from '../features/transactions/Transactions';
import Analytics from '../features/analytics/Analytics';
import SmsImport from '../features/sms-import/SmsImport';
import Privacy from '../features/privacy/Privacy';
import Settings from '../features/settings/Settings';

export const Routes: RouteObject[] = [
  {
    path: '/',
    element: <Dashboard />,
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
  },
  {
    path: '/transactions',
    element: <Transactions />,
  },
  {
    path: '/analytics',
    element: <Analytics />,
  },
  {
    path: '/import',
    element: <SmsImport />,
  },
  {
    path: '/privacy',
    element: <Privacy />,
  },
  {
    path: '/settings',
    element: <Settings />,
  },
];